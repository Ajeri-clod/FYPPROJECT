import {
  CityIcon,
  GenderIntersexIcon,
  PuzzlePieceIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { BarChart, ChartCard, PieChart, StatCard } from "@/components/charts";
import { PageHeader } from "@/components/oku/PageHeader";
import { RankedBars } from "@/components/oku/RankedBars";
import { SourceNote } from "@/components/oku/SourceNote";
import { YearSelect } from "@/components/oku/YearSelect";
import { okuOverviewQuery } from "@/features/oku-stats/queries";
import { formatNumber, formatPercent, percentOf } from "@/lib/oku-format";

const searchSchema = z.object({
  // 0 = the latest report year.
  year: z.coerce.number().int().optional().default(0),
});

export const Route = createFileRoute("/_app/profiles")({
  validateSearch: searchSchema,
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(okuOverviewQuery()),
  component: ProfilesPage,
});

function ProfilesPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(okuOverviewQuery());
  const { years, policy, meta } = data;

  const row =
    years.find((y) => y.year === search.year) ?? years[years.length - 1];
  const reg = row.registered;
  const categories = [...reg.byCategory].sort((a, b) => b.total - a.total);
  const top = categories[0];
  const gender = [
    { name: "Male", count: reg.male },
    { name: "Female", count: reg.female },
  ];

  const notActiveShare = row.notActive
    ? categories.map((c) => {
        const gone =
          row.notActive?.byCategory.find((n) => n.name === c.name)?.total ?? 0;
        return {
          label: c.name,
          value: percentOf(gone, c.total),
          caption: `${formatNumber(gone)} of ${formatNumber(c.total)}`,
        };
      })
    : null;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="OKU Profiles"
        description={`Who is registered as OKU in Selangor (JKM report ${row.year}): disability category, sex and district.`}
        actions={
          <YearSelect
            years={years.map((y) => y.year)}
            value={row.year}
            onChange={(year) => navigate({ search: { year } })}
          />
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Registered OKU"
          value={formatNumber(reg.total)}
          icon={UsersThreeIcon}
          sub={
            row.active
              ? `${formatNumber(row.active.total)} active (${formatPercent(percentOf(row.active.total, reg.total))})`
              : "Cumulative JKM registrations"
          }
        />
        <StatCard
          label="Most common category"
          value={top.name}
          icon={PuzzlePieceIcon}
          progress={percentOf(top.total, reg.total)}
          sub={`${formatPercent(percentOf(top.total, reg.total))} of registrations`}
        />
        <StatCard
          label="Female"
          value={formatPercent(percentOf(reg.female, reg.total))}
          icon={GenderIntersexIcon}
          progress={percentOf(reg.female, reg.total)}
          sub={`${formatNumber(reg.female)} women and girls`}
        />
        <StatCard
          label="Live in urban areas"
          value={formatPercent(policy.urbanShare, 0)}
          icon={CityIcon}
          progress={policy.urbanShare}
          sub={`${formatPercent(policy.ruralShare, 0)} rural (Selangor OKU Policy)`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard title="Disability category by sex" className="lg:col-span-2">
          <BarChart
            data={categories}
            xKey="name"
            bars={[
              { key: "male", label: "Male" },
              { key: "female", label: "Female" },
            ]}
            forceBars
            showLegend
            height={300}
          />
        </ChartCard>
        <ChartCard title="Sex">
          <PieChart
            data={gender}
            nameKey="name"
            valueKey="count"
            height={300}
          />
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Disability category">
          <RankedBars
            items={categories.map((c) => ({
              label: c.name,
              value: c.total,
              caption: formatPercent(percentOf(c.total, reg.total)),
            }))}
          />
        </ChartCard>
        <ChartCard title="Registrations no longer active, by category">
          {notActiveShare ? (
            <RankedBars
              items={notActiveShare}
              format={(v) => formatPercent(v)}
              max={100}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              The {row.year} JKM report has no active / not-active split. Choose
              2022 or later.
            </p>
          )}
        </ChartCard>
      </div>

      <ChartCard title={`Registered OKU by district (${policy.period})`}>
        <RankedBars
          items={policy.districts.map((d) => ({
            label: d.name,
            value: d.count,
            caption: formatPercent(percentOf(d.count, policy.total)),
          }))}
        />
        <p className="mt-3 text-xs text-muted-foreground">
          The policy gives district totals only, so the category and sex charts
          above are for Selangor as a whole.
        </p>
      </ChartCard>

      <SourceNote>
        {meta.jkmSource}. District and urban/rural figures: {meta.policySource}.
        Counts only — no individual records are stored.
      </SourceNote>
    </div>
  );
}
