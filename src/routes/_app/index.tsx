import {
  BriefcaseIcon,
  HandHeartIcon,
  UserCheckIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChartCard, LineChart, StatCard } from "@/components/charts";
import { PageHeader } from "@/components/oku/PageHeader";
import { RankedBars } from "@/components/oku/RankedBars";
import { SourceNote } from "@/components/oku/SourceNote";
import { okuOverviewQuery } from "@/features/oku-stats/queries";
import { formatNumber, formatPercent, percentOf } from "@/lib/oku-format";

export const Route = createFileRoute("/_app/")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(okuOverviewQuery()),
  component: OverviewPage,
});

function trend(current: number, previous: number) {
  const change = percentOf(current - previous, previous);
  return { value: formatPercent(Math.abs(change)), up: change >= 0 };
}

function OverviewPage() {
  const { data } = useSuspenseQuery(okuOverviewQuery());
  const { years, policy, meta, allowanceNames } = data;

  const latest = years[years.length - 1];
  const previous = years[years.length - 2];
  const active = latest.active?.total ?? 0;
  const workers = latest.allowances.workerAllowance.recipients;
  const unable = latest.allowances.unableToWork.recipients;

  const growth = years.map((y) => ({
    year: String(y.year),
    registered: y.registered.total,
    active: y.active?.total ?? null,
  }));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Overview"
        description={`OKU registered with JKM in Selangor, ${years[0].year}–${latest.year}, from public JKM reports and the Selangor OKU Policy 2026–2030.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={`Registered OKU (${latest.year})`}
          value={formatNumber(latest.registered.total)}
          icon={UsersThreeIcon}
          trend={trend(latest.registered.total, previous.registered.total)}
          sub={`Cumulative JKM registrations, vs ${formatNumber(previous.registered.total)} in ${previous.year}`}
        />
        <StatCard
          label="Active registrations"
          value={formatNumber(active)}
          icon={UserCheckIcon}
          progress={percentOf(active, latest.registered.total)}
          sub={`${formatPercent(percentOf(active, latest.registered.total))} of all registered OKU`}
        />
        <StatCard
          label="OKU workers on allowance"
          value={formatNumber(workers)}
          icon={BriefcaseIcon}
          trend={trend(workers, previous.allowances.workerAllowance.recipients)}
          sub={`${allowanceNames.workerAllowance} recipients, ${latest.year}`}
        />
        <StatCard
          label="Unable to work, on aid"
          value={formatNumber(unable)}
          icon={HandHeartIcon}
          trend={trend(unable, previous.allowances.unableToWork.recipients)}
          sub={`${allowanceNames.unableToWork} recipients, ${latest.year}`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          title="Registered and active OKU per year"
          className="lg:col-span-2"
        >
          <LineChart
            data={growth}
            xKey="year"
            series={[
              { key: "registered", label: "Registered (cumulative)" },
              { key: "active", label: "Active" },
            ]}
            showLegend
            height={360}
          />
          <p className="mt-3 text-xs text-muted-foreground">
            The {years[0].year} report has no active / not-active split.
          </p>
        </ChartCard>
        <ChartCard title={`Disability category (${latest.year})`}>
          <RankedBars
            items={[...latest.registered.byCategory]
              .sort((a, b) => b.total - a.total)
              .map((c) => ({
                label: c.name,
                value: c.total,
                caption: formatPercent(
                  percentOf(c.total, latest.registered.total),
                ),
              }))}
          />
        </ChartCard>
      </div>

      <ChartCard
        title={`Registered OKU by district (${policy.period})`}
        action={
          <Link
            to="/profiles"
            className="text-xs text-primary underline-offset-4 hover:underline"
          >
            Profile detail →
          </Link>
        }
      >
        <RankedBars
          items={policy.districts.map((d) => ({
            label: d.name,
            value: d.count,
            caption: formatPercent(percentOf(d.count, policy.total)),
          }))}
        />
        <p className="mt-3 text-xs text-muted-foreground">
          District totals come from the Selangor OKU Policy (
          {formatNumber(policy.total)} OKU registered {policy.period}). It
          counts a different period from the JKM annual report, so its total
          differs from the {formatNumber(latest.registered.total)} above.
        </p>
      </ChartCard>

      <SourceNote>
        {meta.jkmSource}. District figures: {meta.policySource}. Published
        aggregate counts only — no individual records are stored.
      </SourceNote>
    </div>
  );
}
