import {
  BuildingsIcon,
  GraduationCapIcon,
  MapPinIcon,
  ShieldCheckIcon,
} from "@phosphor-icons/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import { PageHeader } from "@/components/oku/PageHeader";
import { SourceNote } from "@/components/oku/SourceNote";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { allJobsQuery } from "@/features/jobs/queries";
import { parseSkills } from "@/features/jobs/schema";
import { candidateText } from "@/features/matching/candidates";
import { jobText } from "@/features/matching/evaluation";
import {
  isPeak,
  MatchExplanation,
  RankBadge,
  StrengthBadge,
} from "@/features/matching/JobMatchCard";
import { candidateSkillGap } from "@/features/matching/skill-gap";
import { rankBySimilarity } from "@/features/matching/tfidf";
import { candidatePoolQuery } from "@/features/seekers/queries";
import { educationLevel } from "@/features/seekers/schema";

const CUSTOM = "custom";

const searchSchema = z.object({
  job: z.string().optional(),
  local: z.boolean().optional().default(false),
});

export const Route = createFileRoute("/_app/candidates")({
  validateSearch: searchSchema,
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(allJobsQuery()),
      context.queryClient.ensureQueryData(candidatePoolQuery()),
    ]),
  component: CandidatesPage,
});

const TOP_N = 10;

function CandidatesPage() {
  const { job: jobParam, local } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: jobs } = useSuspenseQuery(allJobsQuery());
  const { data: pool } = useSuspenseQuery(candidatePoolQuery());
  const [customSkills, setCustomSkills] = useState(
    "customer service, Microsoft Excel, data entry, communication",
  );

  const openJobs = useMemo(
    () =>
      jobs
        .filter((j) => j.status === "open")
        .sort((a, b) => a.title.localeCompare(b.title)),
    [jobs],
  );
  const isCustom = jobParam === CUSTOM || openJobs.length === 0;
  const job = isCustom
    ? null
    : (openJobs.find((j) => j.id === jobParam) ?? openJobs[0]);

  const requiredSkills = job ? job.skills : customSkills;
  const queryText = job ? jobText(job) : customSkills;
  const district = job?.district ?? null;

  const ranked = useMemo(() => {
    const candidates = pool.filter(
      (c) => !local || !district || c.district === district,
    );
    return rankBySimilarity(
      queryText,
      candidates.map((c) => ({ id: c.id, text: candidateText(c), c })),
    )
      .filter((r) => r.score > 0)
      .slice(0, TOP_N);
  }, [pool, queryText, local, district]);

  const jobItems = [
    ...openJobs.map((j) => ({
      value: j.id,
      label: `${j.title} · ${j.employer} · ${j.district}`,
    })),
    { value: CUSTOM, label: "Type requirements…" },
  ];
  const registeredCount = pool.filter((c) => c.source === "registered").length;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Find Candidates"
        description="OKU job-seekers ranked by how closely their skills, education and experience fit a vacancy (TF-IDF + cosine similarity)."
        actions={
          <Badge variant="secondary">
            {pool.length} profiles · {registeredCount} registered
          </Badge>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="h-fit lg:sticky lg:top-4">
          <CardHeader>
            <CardTitle className="text-base">Vacancy</CardTitle>
            <CardDescription>
              Choose an open posting, or type the skills you need.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Select
              items={jobItems}
              value={isCustom ? CUSTOM : (job?.id ?? CUSTOM)}
              onValueChange={(v) =>
                v && navigate({ search: (s) => ({ ...s, job: String(v) }) })
              }
            >
              <SelectTrigger className="w-full" aria-label="Vacancy">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {jobItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {job ? (
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
                <dt className="text-muted-foreground">Employer</dt>
                <dd>{job.employer}</dd>
                <dt className="text-muted-foreground">District</dt>
                <dd>{job.district}</dd>
                <dt className="text-muted-foreground">Type</dt>
                <dd>{job.employmentType}</dd>
              </dl>
            ) : (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="required-skills">
                  Required skills (comma-separated)
                </Label>
                <Textarea
                  id="required-skills"
                  rows={4}
                  value={customSkills}
                  onChange={(e) => setCustomSkills(e.target.value)}
                />
              </div>
            )}

            <div className="flex flex-wrap gap-1">
              {parseSkills(requiredSkills).map((s) => (
                <Badge key={s} variant="secondary">
                  {s}
                </Badge>
              ))}
            </div>

            {district ? (
              <div className="flex items-center gap-2">
                <Switch
                  id="local"
                  aria-label={`Only candidates in ${district}`}
                  checked={local}
                  onCheckedChange={(checked) =>
                    navigate({ search: (s) => ({ ...s, local: checked }) })
                  }
                />
                <Label htmlFor="local">Only candidates in {district}</Label>
              </div>
            ) : null}

            <p className="flex items-start gap-1.5 border-t pt-3 text-xs text-muted-foreground">
              <ShieldCheckIcon size={14} className="mt-px shrink-0" />
              Fair by design: employers see skills, education, experience and
              district only. Disability category, age and gender are never shown
              or scored.
            </p>
          </CardContent>
        </Card>

        <div
          key={`${job?.id ?? CUSTOM}-${local}`}
          data-stagger
          className="flex flex-col gap-3 lg:col-span-2"
        >
          {ranked.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                No candidates share skills with this vacancy
                {local && district ? ` in ${district}` : ""}.
              </CardContent>
            </Card>
          ) : (
            ranked.map((r, index) => {
              const { c } = r.item;
              const rank = index + 1;
              const score = Math.round(r.score * 100);
              const gap = candidateSkillGap(c.skills, requiredSkills);
              return (
                <Card
                  key={c.id}
                  data-peak={isPeak(rank, r.score) ? "" : undefined}
                  className={
                    isPeak(rank, r.score)
                      ? "shadow-md ring-2 ring-primary/70"
                      : undefined
                  }
                >
                  <CardContent className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="flex items-center gap-2 text-xs text-muted-foreground">
                          #{rank}
                          <RankBadge rank={rank} score={r.score} />
                          {c.source === "registered" ? (
                            <Badge variant="outline">Registered</Badge>
                          ) : null}
                        </p>
                        <h2 className="font-medium">{c.label}</h2>
                        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPinIcon size={12} />
                            {c.district}
                          </span>
                          <span className="flex items-center gap-1">
                            <GraduationCapIcon size={12} />
                            {educationLevel(c.education)} — {c.education}
                          </span>
                        </p>
                      </div>
                      <div className="w-28 shrink-0 text-right">
                        <p className="text-2xl font-semibold tabular-nums">
                          {score}%
                        </p>
                        <p className="text-xs text-muted-foreground">
                          text match
                        </p>
                        <StrengthBadge score={r.score} className="mt-1" />
                        <Progress
                          value={score}
                          aria-label={`Match score for ${c.label}`}
                          className="mt-1"
                        />
                      </div>
                    </div>

                    {c.experience ? (
                      <p className="flex items-start gap-1.5 text-sm">
                        <BuildingsIcon
                          size={14}
                          className="mt-1 shrink-0 text-muted-foreground"
                        />
                        {c.experience}
                      </p>
                    ) : null}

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
                      sharedTerms={r.sharedTerms}
                      score={r.score}
                    />
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>

      <SourceNote>
        Match strength: Strong ≥ 40%, Fair 20–39%, Weak below 20% text match.
        Reverse Content-Based Filtering: the vacancy text (skills, title,
        description) is compared with every candidate profile using TF-IDF and
        cosine similarity. "Registered" candidates are OKU job-seekers who chose
        to be visible to employers; the other profiles are synthetic samples, or
        the real OKU profiles when they have been loaded on this computer.
        Contact registered candidates through JKM or PERKESO job-placement
        officers.
      </SourceNote>
    </div>
  );
}
