import { parseSkills } from "@/features/jobs/schema";

/**
 * Baseline recommender WITHOUT Content-Based Filtering or TF-IDF: plain
 * keyword matching. A job's score is how many of its listed skills appear,
 * word for word (ignoring case), in the job-seeker's skills. Every skill counts
 * the same, and the job title, description, education and experience are not
 * used. Jobs with the same count keep their listing order, so ties are not
 * broken in any meaningful way.
 *
 * Used on the "Keyword Matching (Baseline)" page and in the model evaluation
 * to show what CBF with TF-IDF adds.
 */
export interface KeywordMatch<T> {
  item: T;
  /** Number of the job's listed skills the job-seeker has. */
  score: number;
  /** Number of skills the job lists. */
  required: number;
}

const key = (s: string) => s.trim().toLowerCase();

export function rankByKeywordOverlap<T extends { skills: string }>(
  profileSkills: string,
  items: T[],
): KeywordMatch<T>[] {
  const have = new Set(parseSkills(profileSkills).map(key));
  return items
    .map((item) => {
      const required = parseSkills(item.skills);
      return {
        item,
        score: required.filter((s) => have.has(key(s))).length,
        required: required.length,
      };
    })
    .sort((a, b) => b.score - a.score); // stable: ties keep listing order
}

/** How many results share the top score (1 = a clear best match). */
export function tiedForFirst(scores: number[]): number {
  const positive = scores.filter((s) => s > 0);
  if (!positive.length) return 0;
  const top = Math.max(...positive);
  return positive.filter((s) => s === top).length;
}
