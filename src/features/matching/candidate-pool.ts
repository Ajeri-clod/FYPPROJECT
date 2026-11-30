import { type Candidate, sampleCandidates } from "./candidates";

/**
 * Real OKU job-seeker profiles written by `bun run import-jobseekers <csv>`.
 *
 * The file holds personal data, so it is git-ignored: it exists only on the
 * researcher's own computer and is never uploaded to GitHub or the hosted
 * site. It is loaded with a glob (not an import) so the app still builds
 * without it — the hosted dashboard then falls back to the sample profiles.
 */
const localFiles = import.meta.glob<Candidate[]>(
  "/src/data/jobseekers-local.json",
  { eager: true, import: "default" },
);
const localCandidates: Candidate[] = Object.values(localFiles)[0] ?? [];

/** True when the dashboard is using the real (local-only) OKU profiles. */
export const usingRealCandidates = localCandidates.length > 0;

/** Job-seekers shown on the matching pages: real profiles if imported, else samples. */
export const candidates: Candidate[] = usingRealCandidates
  ? localCandidates
  : sampleCandidates;
