import { auth, demoAccountsReady } from "@/lib/auth";
import { type Role, toRole } from "@/lib/roles";

/**
 * The server-side auth seam.
 *
 * The app reaches authentication ONLY through this interface — `getSession` for
 * guards/handlers and `handler` for the `/api/auth/*` routes. That makes the auth
 * backend a swappable preset (better-auth + Postgres today; Supabase or an
 * external-API JWT tomorrow): implement `AuthProvider` and point `authProvider`
 * at it, and nothing else in the app changes. This mirrors how the data layer
 * swaps behind the `Repository` interface.
 *
 * Server-only: this module statically imports `@/lib/auth` (and therefore the DB
 * client), so it must only be reached from server-only modules — directly from
 * `require-user`/the api route, and via dynamic `import()` from the
 * client-reachable `auth-server`.
 *
 * The browser half of the seam is `@/lib/auth-client` (sign-in/up/out + session
 * hook); swapping the preset reimplements that file too.
 */
export interface AuthUser {
  id: string;
  email: string;
  name: string;
  image?: string | null;
  role: Role;
}

export interface AuthSession {
  user: AuthUser;
}

export interface AuthProvider {
  /** Resolve the current session from request headers, or `null` if anonymous. */
  getSession(headers: Headers): Promise<AuthSession | null>;
  /** Serve the auth HTTP endpoints mounted at `/api/auth/*`. */
  handler(request: Request): Promise<Response>;
}

/** better-auth implementation (email + password, sessions via the configured adapter). */
export const betterAuthProvider: AuthProvider = {
  async getSession(headers) {
    const session = await auth.api.getSession({ headers });
    if (!session) return null;
    const { id, email, name, image } = session.user;
    const role = toRole((session.user as { role?: unknown }).role);
    return { user: { id, email, name, image, role } };
  },
  async handler(request) {
    // On a cold start the demo accounts are still being created; wait so the
    // first demo login doesn't fail with "user not found".
    await demoAccountsReady;
    return auth.handler(request);
  },
};

/**
 * The active auth backend. Swap this single binding (and `@/lib/auth-client`) to
 * change the auth preset — see the `add-backend` skill. Ready-to-activate
 * implementations for the other backend presets live, typechecked, under
 * `@/lib/auth-providers/` (`externalJwtAuthProvider`, `remoteBetterAuthProvider`,
 * `remoteAuthjsProvider`).
 */
export const authProvider: AuthProvider = betterAuthProvider;
