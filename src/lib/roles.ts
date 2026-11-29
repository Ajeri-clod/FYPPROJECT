/**
 * Role-based views (client-safe — no server imports).
 *
 * The dashboard serves three stakeholder groups named in the proposal (§1.6):
 * - agency     — JKM / PERKESO / policymakers: every analytics module.
 * - employer   — find OKU candidates that fit a vacancy; manage postings.
 * - jobseeker  — an OKU job-seeker: own profile, job matches, skills to learn.
 */
export const ROLES = ["agency", "employer", "jobseeker"] as const;
export type Role = (typeof ROLES)[number];

/** Roles a visitor may pick when self-registering (agency accounts are issued). */
export const SELF_REGISTER_ROLES = ["employer", "jobseeker"] as const;

export const ROLE_LABEL: Record<Role, string> = {
  agency: "Agency / Policymaker",
  employer: "Employer",
  jobseeker: "OKU Job-seeker",
};

export const ROLE_DESCRIPTION: Record<Role, string> = {
  agency: "Population, employment and labour-market analytics for planning.",
  employer: "Find OKU candidates whose skills fit your vacancies.",
  jobseeker: "See jobs that match your skills and what to learn next.",
};

/** Where each role lands after login (and when it opens a page it can't see). */
export const ROLE_HOME: Record<Role, string> = {
  agency: "/",
  employer: "/candidates",
  jobseeker: "/my-matches",
};

/** Pages each role may open. `/settings` is shared by everyone. */
export const ROLE_PAGES: Record<Role, readonly string[]> = {
  agency: [
    "/",
    "/profiles",
    "/employment",
    "/placements",
    "/labour-market",
    "/jobs",
    "/recommendations",
    "/skill-gap",
    "/candidates",
    "/settings",
  ],
  employer: ["/candidates", "/jobs", "/labour-market", "/settings"],
  jobseeker: ["/my-matches", "/settings"],
};

export function toRole(value: unknown): Role {
  return ROLES.includes(value as Role) ? (value as Role) : "jobseeker";
}

/** Whether `role` may open `pathname` (exact page or one of its sub-pages). */
export function canAccess(role: Role, pathname: string): boolean {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return ROLE_PAGES[role].some((page) =>
    page === "/" ? path === "/" : path === page || path.startsWith(`${page}/`),
  );
}
