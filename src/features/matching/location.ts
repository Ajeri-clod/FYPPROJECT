/**
 * Location preference for job matching.
 *
 * The job-seeker chooses the districts they can travel to; the system never
 * assumes it. An empty choice means "anywhere in Selangor". Location is a
 * filter only — it does not change the similarity score.
 *
 * Why: transport to the workplace is a reported barrier for OKU in Malaysia
 * (ISM/IIUM study for KPWKM, 2019; Ta & Leng, 2013), and MYFutureJobs, PERKESO's
 * job portal, also matches job opportunities by proximity.
 */

/** The 11 JKM district offices in Selangor (Selangor OKU Policy 2026–2030). */
export const SELANGOR_DISTRICTS = [
  "Gombak",
  "Hulu Langat",
  "Hulu Selangor",
  "Klang",
  "Kuala Langat",
  "Kuala Selangor",
  "Petaling Jaya",
  "Sabak Bernam",
  "Sepang",
  "Shah Alam",
  "Subang Jaya",
] as const;

/** Keep jobs in the chosen districts; no choice keeps every job. */
export function filterByDistricts<T extends { district: string }>(
  jobs: T[],
  districts: readonly string[],
): T[] {
  if (districts.length === 0) return jobs;
  const allowed = new Set(districts);
  return jobs.filter((j) => allowed.has(j.district));
}

/** Add or remove one district from the choice, keeping the standard order. */
export function toggleDistrict(
  districts: readonly string[],
  district: string,
): string[] {
  const next = new Set(districts);
  if (next.has(district)) next.delete(district);
  else next.add(district);
  return SELANGOR_DISTRICTS.filter((d) => next.has(d));
}
