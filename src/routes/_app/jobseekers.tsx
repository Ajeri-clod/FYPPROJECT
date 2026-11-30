import {
  HandHeartIcon,
  MegaphoneIcon,
  UsersThreeIcon,
  WheelchairIcon,
} from "@phosphor-icons/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { ChartCard, StatCard } from "@/components/charts";
import { PageHeader } from "@/components/oku/PageHeader";
import { RankedBars } from "@/components/oku/RankedBars";
import { SourceNote } from "@/components/oku/SourceNote";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { allJobsQuery } from "@/features/jobs/queries";
import { okuOverviewQuery } from "@/features/oku-stats/queries";
import { formatNumber } from "@/lib/oku-format";

export const Route = createFileRoute("/_app/jobseekers")({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(okuOverviewQuery()),
      context.queryClient.ensureQueryData(allJobsQuery()),
    ]),
  component: JobSeekersPage,
});

/**
 * Real OKU job-seekers (JKM: working-age registrations whose employment status
 * is "Not working") set against the open job postings in each district. The
 * JKM registry has no skills, so this compares numbers, not individual fit.
 */
function JobSeekersPage() {
  const { data: overview } = useSuspenseQuery(okuOverviewQuery());
  const { data: jobs } = useSuspenseQuery(allJobsQuery());

  const view = useMemo(() => {
    const open = jobs.filter((j) => j.status === "open");
    const withSupport = (j: (typeof open)[number]) =>
      Boolean(j.accommodations?.trim());
    const rows = overview.districtSummary
      .map((d) => {
        const here = open.filter((j) => j.district === d.name);
        return {
          district: d.name,
          seekers: d.notWorking,
          postings: here.length,
          support: here.filter(withSupport).length,
        };
      })
      .sort((a, b) => b.seekers - a.seekers);
    const seekers = rows.reduce((n, r) => n + r.seekers, 0);
    const inDistricts = rows.reduce((n, r) => n + r.postings, 0);
    return {
      rows,
      seekers,
      open: open.length,
      support: open.filter(withSupport).length,
      otherPostings: open.length - inDistricts,
      noPostings: rows.filter((r) => r.postings === 0).map((r) => r.district),
    };
  }, [overview, jobs]);

  const perPosting = (seekers: number, postings: number) =>
    postings ? formatNumber(Math.round(seekers / postings)) : "No postings";

  const byCategory = [...overview.all.employmentByCategory]
    .sort((a, b) => b.notWorking - a.notWorking)
    .map((c) => ({
      label: c.name,
      value: c.notWorking,
      caption: `of ${formatNumber(c.workingAge)} working-age`,
    }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="OKU Job-Seekers vs Jobs"
        description="Real JKM registrations: working-age OKU who are not working, set against the open job postings in each district."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="OKU job-seekers"
          value={formatNumber(view.seekers)}
          icon={UsersThreeIcon}
          sub="Working-age (15–64), not working"
        />
        <StatCard
          label="Open postings"
          value={formatNumber(view.open)}
          icon={MegaphoneIcon}
          sub="Scraped from Selangor job portals"
        />
        <StatCard
          label="With disability support"
          value={formatNumber(view.support)}
          icon={HandHeartIcon}
          sub="Postings listing accommodations"
        />
        <StatCard
          label="Job-seekers per posting"
          value={perPosting(view.seekers, view.open)}
          icon={WheelchairIcon}
          sub="Across Selangor"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          title="Job-seekers and jobs by district"
          className="lg:col-span-2"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>District</TableHead>
                <TableHead className="text-right">OKU job-seekers</TableHead>
                <TableHead className="text-right">Open postings</TableHead>
                <TableHead className="text-right">With support</TableHead>
                <TableHead className="text-right">
                  Job-seekers per posting
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {view.rows.map((r) => (
                <TableRow key={r.district}>
                  <TableCell className="font-medium">{r.district}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatNumber(r.seekers)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatNumber(r.postings)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatNumber(r.support)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {perPosting(r.seekers, r.postings)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {view.otherPostings > 0 ? (
            <p className="mt-3 text-xs text-muted-foreground">
              {formatNumber(view.otherPostings)} posting
              {view.otherPostings === 1 ? "" : "s"} did not state a district and{" "}
              {view.otherPostings === 1 ? "is" : "are"} counted only in the
              Selangor total.
            </p>
          ) : null}
        </ChartCard>

        <ChartCard title="Job-seekers by disability category">
          <RankedBars items={byCategory} />
        </ChartCard>
      </div>

      <SourceNote>
        OKU job-seekers are JKM registrations approved 2021–2025, aged 15–64,
        with employment status “Not working” (retirees excluded); counts only,
        no personal data. Job postings are a one-day snapshot from three
        portals, so job-seekers per posting shows where demand is relatively
        low, not the total number of vacancies.
        {view.noPostings.length
          ? ` No postings were found in ${view.noPostings.join(", ")}.`
          : ""}
      </SourceNote>
    </div>
  );
}
