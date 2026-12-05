import { BuildingsIcon, MapPinIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Job } from "@/db/schema";
import { TrainingSuggestions } from "@/features/training/TrainingSuggestions";
import { formatSalaryRange } from "@/lib/oku-format";
import {
  extraSharedWords,
  MATCH_STRENGTH_LABEL,
  type MatchStrength,
  matchStrength,
} from "./explain";
import type { CandidateGap } from "./skill-gap";

/**
 * One recommended job: rank, match score, and which required skills the
 * job-seeker already has (✓) or still needs. Rank 1 is emphasised as the
 * "Best match" — unless its score is weak, when it is only the "Top result".
 * Used by Job Recommendations.
 */
export function JobMatchCard({
  job,
  rank,
  score: rawScore,
  gap,
  sharedTerms = [],
}: {
  job: Job;
  rank: number;
  /** Cosine similarity, 0–1. */
  score: number;
  gap: CandidateGap;
  /** Terms the profile and job share (from `rankBySimilarity`). */
  sharedTerms?: string[];
}) {
  const score = Math.round(rawScore * 100);
  return (
    <Card
      data-peak={isPeak(rank, rawScore) ? "" : undefined}
      className={
        isPeak(rank, rawScore) ? "shadow-md ring-2 ring-primary/70" : undefined
      }
    >
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              #{rank}
              <RankBadge rank={rank} score={rawScore} />
            </p>
            <h2 className="font-medium">
              {job.url ? (
                <a
                  href={job.url}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline"
                >
                  {job.title} ↗
                </a>
              ) : (
                job.title
              )}
            </h2>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <BuildingsIcon size={12} />
                {job.employer}
              </span>
              <span className="flex items-center gap-1">
                <MapPinIcon size={12} />
                {job.district}
              </span>
              <span>{job.employmentType}</span>
              <span>RM {formatSalaryRange(job.salaryMin, job.salaryMax)}</span>
            </p>
          </div>
          <div className="w-32 shrink-0 text-right">
            <p className="text-2xl font-semibold tabular-nums">
              {gap.matched.length}/{gap.matched.length + gap.missing.length}
            </p>
            <p className="text-xs text-muted-foreground">
              required skills ({Math.round(gap.coverage)}%)
            </p>
            <Progress
              value={gap.coverage}
              aria-label={`Required skills covered for ${job.title}`}
              className="mt-1"
            />
            <p className="mt-2 text-xs text-muted-foreground tabular-nums">
              Similarity {score}%
            </p>
            <StrengthBadge score={rawScore} className="mt-1" />
          </div>
        </div>

        <div className="flex flex-wrap gap-1">
          {gap.matched.map((s) => (
            <Badge
              key={s}
              variant="outline"
              className="border-green-500/40 bg-green-500/10 text-green-800 dark:text-green-400"
            >
              ✓ {s}
            </Badge>
          ))}
          {gap.missing.map((s) => (
            <Badge key={s} variant="outline">
              {s}
            </Badge>
          ))}
        </div>
        <MatchExplanation
          gap={gap}
          sharedTerms={sharedTerms}
          score={rawScore}
        />
        <TrainingSuggestions missing={gap.missing} />

        {job.accommodations ? (
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Accommodations:</span>{" "}
            {job.accommodations}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}

/**
 * Two different numbers, explained: the big % is the TF-IDF text match (which
 * decides the rank); the checklist counts only the listed required skills.
 */
export function MatchExplanation({
  gap,
  sharedTerms,
  score,
}: {
  gap: CandidateGap;
  sharedTerms: string[];
  /** Text-match score, 0–1 — adds a caution when the match is weak. */
  score: number;
}) {
  const total = gap.matched.length + gap.missing.length;
  const extra = extraSharedWords(sharedTerms, gap.matched);
  return (
    <p className="text-xs text-muted-foreground">
      Skills checklist: {gap.matched.length} of {total} required skills.
      {extra.length > 0 ? (
        <>
          {" "}
          Text match also found:{" "}
          <span className="font-medium text-foreground">
            {extra.join(", ")}
          </span>
          .
        </>
      ) : null}
      {matchStrength(score) === "weak" ? (
        <>
          {" "}
          <span className="font-medium text-foreground">
            Weak match — missing key skills; treat as a lead, not a
            recommendation.
          </span>
        </>
      ) : null}
    </p>
  );
}

/** Rank 1 gets the highlighted card only when it is at least a fair match. */
export function isPeak(rank: number, score: number): boolean {
  return rank === 1 && matchStrength(score) !== "weak";
}

/** "Best match" for a fair/strong rank 1; a plain "Top result" when weak. */
export function RankBadge({ rank, score }: { rank: number; score: number }) {
  if (rank !== 1) return null;
  return isPeak(rank, score) ? (
    <Badge className="bg-primary text-primary-foreground">Best match</Badge>
  ) : (
    <Badge variant="outline">Top result</Badge>
  );
}

const STRENGTH_CLASS: Record<MatchStrength, string> = {
  strong:
    "border-green-500/40 bg-green-500/10 text-green-800 dark:text-green-400",
  fair: "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-400",
  weak: "text-muted-foreground",
};

/** Strong (≥ 40%) / Fair (20–39%) / Weak (< 20%) label under the score. */
export function StrengthBadge({
  score,
  className,
}: {
  score: number;
  className?: string;
}) {
  const strength = matchStrength(score);
  return (
    <Badge
      variant="outline"
      className={`${STRENGTH_CLASS[strength]} ${className ?? ""}`}
    >
      {MATCH_STRENGTH_LABEL[strength]}
    </Badge>
  );
}
