import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { type MemoryDB, memoryAdapter } from "better-auth/adapters/memory";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { db, schema } from "@/db";
import { hasDatabase } from "@/lib/backend";
import { SELF_REGISTER_ROLES } from "@/lib/roles";

/**
 * better-auth's in-memory adapter needs an array per model and snapshots the
 * whole store with `structuredClone` for its transactions — so the store must be
 * a plain, cloneable object (a Proxy throws `DataCloneError`). Pre-create the
 * core model arrays; if you enable a better-auth plugin that adds its own models,
 * add their arrays here too.
 */
const memoryStore: MemoryDB = {
  user: [],
  session: [],
  account: [],
  verification: [],
};

/**
 * Pick the persistence adapter from the configured backend. With `DATABASE_URL`
 * set, sessions/users live in Postgres via Drizzle (production path). With no
 * database, better-auth's in-memory adapter keeps the login flow fully working
 * for zero-config `bun dev` — accounts reset on server restart, which is fine for
 * local development. Swap to a real backend by setting `DATABASE_URL`.
 */
const database = hasDatabase
  ? drizzleAdapter(db, { provider: "pg", usePlural: true, schema })
  : memoryAdapter(memoryStore);

/**
 * Session-signing secret. Required in production: fail closed rather than fall
 * back to a public, insecure value. The dev fallback only applies outside
 * production so zero-config `bun dev` still works.
 */
const secret =
  process.env.BETTER_AUTH_SECRET ??
  (process.env.NODE_ENV === "production"
    ? (() => {
        throw new Error(
          "BETTER_AUTH_SECRET must be set in production (generate one with `openssl rand -base64 32`).",
        );
      })()
    : "dev-only-insecure-secret-change-me");

/** True only while the demo accounts below are being created. */
let seeding = false;

export const auth = betterAuth({
  // Leave baseURL unset in zero-config dev: better-auth then derives the origin
  // from the request, so login works on whatever port `bun dev` lands on. Set
  // BETTER_AUTH_URL in production (and the secret fails closed there).
  // On Render, RENDER_EXTERNAL_URL (e.g. https://oku-jobs.onrender.com) is set
  // automatically, so the hosted demo needs no extra setting.
  baseURL: process.env.BETTER_AUTH_URL ?? process.env.RENDER_EXTERNAL_URL,
  secret,
  database,
  emailAndPassword: {
    enabled: true,
    // Flip to true once you wire a transactional email provider.
    requireEmailVerification: false,
    minPasswordLength: 8,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
  },
  user: {
    additionalFields: {
      // Which dashboard view the account gets (see `@/lib/roles`).
      role: { type: "string", required: false, defaultValue: "jobseeker" },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Agency accounts are issued (seeded), never self-registered: anything
        // other than an allowed self-register role falls back to job-seeker.
        before: async (user) => {
          if (seeding) return { data: user };
          const requested = (user as { role?: unknown }).role;
          const role = (SELF_REGISTER_ROLES as readonly unknown[]).includes(
            requested,
          )
            ? requested
            : "jobseeker";
          return { data: { ...user, role } };
        },
      },
    },
  },
  plugins: [
    // auth-plugins:anchor — insert better-auth plugins ABOVE this line (e.g.
    // magicLink(), passkey(), admin()). tanstackStartCookies() must stay LAST so
    // it can flush Set-Cookie after the others run.
    tanstackStartCookies(),
  ],
});

/**
 * Demo accounts — one per role — so the login page's quick-login buttons work
 * out of the box in memory mode. Runs in development, and in production only
 * when `DEMO_LOGIN=true` (e.g. a hosted demo for the FYP panel). Never runs with
 * a real database.
 */
export const DEMO_ACCOUNTS = [
  { email: "agency@demo.my", name: "Agency Officer", role: "agency" },
  { email: "employer@demo.my", name: "Demo Employer", role: "employer" },
  {
    email: "jobseeker@demo.my",
    name: "Aina (OKU job-seeker)",
    role: "jobseeker",
  },
  { email: "dev@example.com", name: "Dev User", role: "agency" },
] as const;
export const DEMO_PASSWORD = "password";

const demoLoginEnabled =
  process.env.NODE_ENV !== "production" || process.env.DEMO_LOGIN === "true";

export const demoAccountsReady: Promise<void> =
  !hasDatabase && demoLoginEnabled
    ? (async () => {
        seeding = true;
        try {
          for (const account of DEMO_ACCOUNTS) {
            await auth.api
              .signUpEmail({
                body: {
                  email: account.email,
                  password: DEMO_PASSWORD,
                  name: account.name,
                  role: account.role,
                },
              })
              .catch(() => {
                // Already seeded (e.g. on hot reload) — ignore.
              });
          }
        } finally {
          seeding = false;
        }
      })()
    : Promise.resolve();
