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

export type MatchStrength = "strong" | "fair" | "weak";

/** Text-match thresholds (cosine similarity, 0–1). */
export const STRONG_MATCH = 0.4;
export const FAIR_MATCH = 0.2;

/**
 * Bucket a text-match score so a low score never reads as a recommendation:
 * strong ≥ 40%, fair 20–39%, weak < 20%. The rank itself is unchanged.
 */
export function matchStrength(score: number): MatchStrength {
  const pct = Math.round(score * 100);
  if (pct >= STRONG_MATCH * 100) return "strong";
  if (pct >= FAIR_MATCH * 100) return "fair";
  return "weak";
}

export const MATCH_STRENGTH_LABEL: Record<MatchStrength, string> = {
  strong: "Strong match",
  fair: "Fair match",
  weak: "Weak match",
};
