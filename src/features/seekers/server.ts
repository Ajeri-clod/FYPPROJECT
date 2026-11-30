import { createServerFn } from "@tanstack/react-start";
import {
  candidates,
  usingRealCandidates,
} from "@/features/matching/candidate-pool";
import { memoryRepository } from "@/infra/data/memory-repository";
import type { Repository } from "@/infra/data/repository";
import { requireUser } from "@/lib/require-user";
import {
  type PoolCandidate,
  type SeekerProfile,
  type SeekerProfileInput,
  seekerProfileSchema,
} from "./schema";

/**
 * Job-seeker profiles, one per account (keyed by email). In-memory: they reset
 * when the server restarts, like the zero-config auth store. Bind a
 * `drizzleRepository` here to persist them in Postgres.
 *
 * The demo account starts with a filled-in profile so My Job Matches and
 * Find Candidates have a registered profile to show.
 */
const profilesRepository: Repository<SeekerProfile, SeekerProfile> =
  memoryRepository<SeekerProfile, SeekerProfile>(
    [
      {
        email: "dev@example.com",
        name: "Demo User",
        district: "Petaling Jaya",
        education: "Diploma in Information Technology",
        skills:
          "customer service, Microsoft Excel, data entry, screen reader, communication, Bahasa Malaysia, English",
        experience:
          "One year as a call-centre agent using a screen reader; handled customer enquiries and updated records.",
        disabilityCategory: "Visual",
        openToEmployers: true,
        updatedAt: new Date(),
      },
    ],
    { idField: "email", updatedAtKey: "updatedAt" },
  );

/** The signed-in job-seeker's own profile, or `null` before they fill it in. */
export const getMyProfile = createServerFn({ method: "GET" }).handler(
  async () => {
    const user = await requireUser();
    return profilesRepository.getOne(user.email);
  },
);

/** Create or update the signed-in job-seeker's profile. */
export const saveMyProfile = createServerFn({ method: "POST" })
  .validator((data: SeekerProfileInput) => seekerProfileSchema.parse(data))
  .handler(async ({ data }) => {
    const user = await requireUser();
    const existing = await profilesRepository.getOne(user.email);
    if (existing) {
      return profilesRepository.update(user.email, data);
    }
    return profilesRepository.create({
      ...data,
      email: user.email,
      name: user.name,
      updatedAt: new Date(),
    });
  });

/**
 * Everyone an employer can match against: the synthetic sample profiles plus
 * registered job-seekers who opted in. Private fields are stripped here, on the
 * server, so they never reach the employer's browser.
 */
export const listCandidatePool = createServerFn({ method: "GET" }).handler(
  async (): Promise<PoolCandidate[]> => {
    await requireUser();
    const { rows } = await profilesRepository.list({
      page: 1,
      pageSize: 10_000,
    });
    const registered = rows
      .filter((p) => p.openToEmployers)
      .map((p, i) => ({
        id: `R-${String(i + 1).padStart(4, "0")}`,
        label: p.name,
        source: "registered" as const,
        district: p.district,
        education: p.education,
        skills: p.skills,
        experience: p.experience,
      }));
    const others = candidates.map((c) => ({
      id: c.id,
      label: usingRealCandidates ? `Job-seeker ${c.id}` : `Sample ${c.id}`,
      source: usingRealCandidates ? ("oku-data" as const) : ("sample" as const),
      district: c.district,
      education: c.education,
      skills: c.skills,
      experience: c.experience,
    }));
    return [...registered, ...others];
  },
);
