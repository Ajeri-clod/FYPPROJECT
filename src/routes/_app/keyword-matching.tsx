import {
  ArrowSquareOutIcon,
  BuildingsIcon,
  MapPinIcon,
  ScalesIcon,
} from "@phosphor-icons/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { z } from "zod";
import { PageHeader } from "@/components/oku/PageHeader";
import { SampleDataBadge, SourceNote } from "@/components/oku/SourceNote";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import evaluation from "@/data/model-evaluation.json";
import { allJobsQuery } from "@/features/jobs/queries";
import { parseSkills } from "@/features/jobs/schema";
import {
  rankByKeywordOverlap,
  tiedForFirst,
} from "@/features/matching/baseline";
import {
  CandidateSelect,
  CUSTOM_PROFILE,
} from "@/features/matching/CandidateSelect";
import {
  candidateText,
  sampleCandidates,
} from "@/features/matching/candidates";
import { jobText } from "@/features/matching/evaluation";
import { candidateSkillGap } from "@/features/matching/skill-gap";
import { rankBySimilarity } from "@/features/matching/tfidf";
import { formatPercent, formatSalaryRange } from "@/lib/oku-format";

const searchSchema = z.object({
  candidate: z.string().optional().default(sampleCandidates[0].id),
});

export const Route = createFileRoute("/_app/keyword-matching")({
  validateSearch: searchSchema,
  loader: ({ context }) => context.queryClient.ensureQueryData(allJobsQuery()),
  component: KeywordMatchingPage,
});

const TOP_N = 8;
const pct = (v: number) => formatPercent(v * 100, 1);

/**
 * Job recommendations WITHOUT Content-Based Filtering or TF-IDF, so the
 * lecturer/panel can compare them with the Job Recommendations page.
 */
function KeywordMatchingPage() {
  const { candidate: candidateId } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: jobs } = useSuspenseQuery(allJobsQuery());
  const [customSkills, setCustomSkills] = useState(
    "customer service, Microsoft Excel, Bahasa Malaysia",
  );

  const isCustom = candidateId === CUSTOM_PROFILE;
  const candidate =
    sampleCandidates.find((c) => c.id === candidateId) ?? sampleCandidates[0];
  const profileSkills = isCustom ? customSkills : candidate.skills;
  const profileText = isCustom ? customSkills : candidateText(candidate);

  const result = useMemo(() => {
    const open = jobs.filter((j) => j.status === "open");
    const keyword = rankByKeywordOverlap(profileSkills, open).filter(
      (r) => r.score > 0,
    );
    const cbf = rankBySimilarity(
      profileText,
      open.map((job) => ({ id: job.id, text: jobText(job), job })),
    ).filter((r) => r.score > 0);
    return {
      keyword,
      keywordTies: tiedForFirst(keyword.map((r) => r.score)),
      cbfTies: tiedForFirst(cbf.map((r) => Math.round(r.score * 1000))),
      cbfTop: cbf.slice(0, 5).map((r) => r.item.job),
    };
  }, [jobs, profileSkills, profileText]);

  const shown = result.keyword.slice(0, TOP_N);
  const topScore = shown[0]?.score ?? 0;
  const b = evaluation.baseline;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Keyword Matching (Baseline)"
        description="Job recommendations without Content-Based Filtering or TF-IDF: jobs are ranked only by how many of their listed skills the job-seeker has, word for word."
        actions={<SampleDataBadge label="Sample job-seekers" />}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex h-fit flex-col gap-4 lg:sticky lg:top-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Job-seeker</CardTitle>
              <CardDescription>
                Same profiles as Job Recommendations, so the two methods can be
                compared.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <CandidateSelect
                value={isCustom ? CUSTOM_PROFILE : candidate.id}
                allowCustom
                onChange={(id) =>
                  navigate({ search: (s) => ({ ...s, candidate: id }) })
                }
              />
              {isCustom ? (
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="custom-skills">
                    Skills (comma-separated)
                  </Label>
                  <Textarea
                    id="custom-skills"
                    rows={4}
                    value={customSkills}
                    onChange={(e) => setCustomSkills(e.target.value)}
                  />
                </div>
              ) : null}
              <div className="flex flex-wrap gap-1">
                {parseSkills(profileSkills).map((s) => (
                  <Badge key={s} variant="secondary">
                    {s}
                  </Badge>
                ))}
              </div>
              {!isCustom ? (
                <Button
                  variant="outline"
                  nativeButton={false}
                  render={
                    <Link
                      to="/recommendations"
                      search={{ candidate: candidate.id, districts: [] }}
                    />
                  }
                >
                  <ArrowSquareOutIcon />
                  Same job-seeker with CBF (TF-IDF)
                </Button>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ScalesIcon size={18} />
                <h2>CBF (TF-IDF) vs keyword matching</h2>
              </CardTitle>
              <CardDescription>{evaluation.benchmark}.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table className="text-xs">
                <TableHeader>
                  <TableRow>
                    <TableHead>Measure</TableHead>
                    <TableHead className="text-right">CBF</TableHead>
                    <TableHead className="text-right">Keyword</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="tabular-nums">
                  <TableRow>
                    <TableCell className="whitespace-normal">
                      Precision@{evaluation.k}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {pct(evaluation.precisionAtK)}
                    </TableCell>
                    <TableCell className="text-right">
                      {pct(b.precisionAtK)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="whitespace-normal">
                      R-Precision@{evaluation.k}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {pct(evaluation.rPrecisionAtK)}
                    </TableCell>
                    <TableCell className="text-right">
                      {pct(b.rPrecisionAtK)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="whitespace-normal">
                      Top job suitable
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {pct(evaluation.hitRateAt1)}
                    </TableCell>
                    <TableCell className="text-right">
                      {pct(b.hitRateAt1)}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="whitespace-normal">
                      Tied for #1, average over{" "}
                      {evaluation.tiesOnRealPostings.postings} real postings
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {evaluation.tiesOnRealPostings.tfidf}
                    </TableCell>
                    <TableCell className="text-right">
                      {evaluation.tiesOnRealPostings.keyword}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="whitespace-normal">
                      Tied for #1, this job-seeker
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {result.cbfTies}
                    </TableCell>
                    <TableCell className="text-right">
                      {result.keywordTies}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              <p className="mt-3 text-xs text-muted-foreground">
                Random picks reach a Precision@{evaluation.k} of{" "}
                {pct(evaluation.randomPrecisionAtK)}.
              </p>
            </CardContent>
          </Card>
        </div>

        <div
          key={isCustom ? "custom" : candidate.id}
          data-stagger
          className="flex flex-col gap-3 lg:col-span-2"
        >
          {result.keywordTies > 1 ? (
            <p className="border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-900 dark:text-amber-200">
              {result.keywordTies} jobs share first place with {topScore}{" "}
              matching skill{topScore === 1 ? "" : "s"}. Keyword matching cannot
              tell which of them fits best, so they appear in listing order.
              With CBF (TF-IDF),{" "}
              {result.cbfTies <= 1
                ? "one job is a clear best match."
                : `${result.cbfTies} jobs share first place.`}
            </p>
          ) : null}

          {shown.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                No open postings list any of these skills word for word.
              </CardContent>
            </Card>
          ) : (
            shown.map((r, index) => {
              const job = r.item;
              const gap = candidateSkillGap(profileSkills, job.skills);
              const tied = r.score === topScore && result.keywordTies > 1;
              return (
                <Card key={job.id}>
                  <CardContent className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="flex items-center gap-2 text-xs text-muted-foreground">
                          #{index + 1}
                          {tied ? (
                            <Badge variant="outline">Tied for #1</Badge>
                          ) : null}
                        </p>
                        <h2 className="font-medium">{job.title}</h2>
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
                          <span>
                            RM {formatSalaryRange(job.salaryMin, job.salaryMax)}
                          </span>
                        </p>
                      </div>
                      <div className="w-28 shrink-0 text-right">
                        <p className="text-2xl font-semibold tabular-nums">
                          {r.score} / {r.required}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          skills matched
                        </p>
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
                  </CardContent>
                </Card>
              );
            })
          )}

          {result.cbfTop.length ? (
            <Card size="sm">
              <CardHeader>
                <CardTitle className="text-base">
                  <h2>Top 5 with CBF (TF-IDF), for comparison</h2>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="list-decimal pl-5 text-sm">
                  {result.cbfTop.map((job) => (
                    <li key={job.id}>
                      {job.title}{" "}
                      <span className="text-muted-foreground">
                        · {job.employer} · {job.district}
                      </span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>

      <SourceNote>
        Baseline without Content-Based Filtering or TF-IDF: a job’s score is the
        number of its listed skills that appear word for word in the
        job-seeker’s skills. Every skill counts the same, and the job title,
        description, education and experience are ignored, so different wording
        (e.g. “MS Excel” and “Microsoft Excel”) never matches and many jobs end
        up with the same score. Job Recommendations uses TF-IDF weights and
        cosine similarity over skills, education and job titles instead.
      </SourceNote>
    </div>
  );
}
