import { BuildingsIcon, MapPinIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { Job } from "@/db/schema";
import { formatSalaryRange } from "@/lib/oku-format";
import { extraSharedWords } from "./explain";
import type { CandidateGap } from "./skill-gap";

/**
 * One recommended job: rank, match score, and which required skills the
 * job-seeker already has (✓) or still needs. Rank 1 is emphasised as the
 * "Best match". Shared by Job Recommendations and My Job Matches.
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
      data-peak={rank === 1 ? "" : undefined}
      className={rank === 1 ? "shadow-md ring-2 ring-primary/70" : undefined}
    >
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              #{rank}
              {rank === 1 ? (
                <Badge className="bg-primary text-primary-foreground">
                  Best match
                </Badge>
              ) : null}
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
          <div className="w-28 shrink-0 text-right">
            <p className="text-2xl font-semibold tabular-nums">{score}%</p>
            <p className="text-xs text-muted-foreground">text match</p>
            <Progress
              value={score}
              aria-label={`Match score for ${job.title}`}
              className="mt-1"
            />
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
        <MatchExplanation gap={gap} sharedTerms={sharedTerms} />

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
}: {
  gap: CandidateGap;
  sharedTerms: string[];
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
    </p>
  );
}
