import { tokenize } from "./tfidf";

/**
 * Words the match score picked up OUTSIDE the skills checklist — e.g. from the
 * job's title/description or the candidate's experience. Explains why a
 * candidate with fewer ✓ skills can still rank higher.
 */
export function extraSharedWords(
  sharedTerms: string[],
  matchedSkills: string[],
  limit = 5,
): string[] {
  const covered = new Set(matchedSkills.flatMap((s) => tokenize(s)));
  return sharedTerms
    .filter((t) => !t.includes(" ") && !covered.has(t))
    .slice(0, limit);
}
