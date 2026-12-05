import {
  BriefcaseIcon,
  BuildingsIcon,
  HandHeartIcon,
  StorefrontIcon,
} from "@phosphor-icons/react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { BarChart, ChartCard, LineChart, StatCard } from "@/components/charts";
import { PageHeader } from "@/components/oku/PageHeader";
import { SourceNote } from "@/components/oku/SourceNote";
import { YearSelect } from "@/components/oku/YearSelect";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { districtContext } from "@/features/oku-stats/compare";
import { okuOverviewQuery } from "@/features/oku-stats/queries";
import { formatNumber, formatPercent, percentOf } from "@/lib/oku-format";

const searchSchema = z.object({
  // 0 = the latest report year.
  year: z.coerce.number().int().optional().default(0),
});

export const Route = createFileRoute("/_app/employment")({
  validateSearch: searchSchema,
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(okuOverviewQuery()),
  component: EmploymentPage,
});

function EmploymentPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(okuOverviewQuery());
  const { years, allowanceNames, national, policy, labour, meta } = data;

  const row =
    years.find((y) => y.year === search.year) ?? years[years.length - 1];
  const prev = years.find((y) => y.year === row.year - 1);

  const workers = row.allowances.workerAllowance.recipients;
  const unable = row.allowances.unableToWork.recipients;
  const change = (now: number, before?: number) =>
    before
      ? {
          value: formatPercent(Math.abs(percentOf(now - before, before))),
          up: now >= before,
        }
      : undefined;

  const recipients = years.map((y) => ({
    year: String(y.year),
    workers: y.allowances.workerAllowance.recipients,
    unable: y.allowances.unableToWork.recipients,
    carers: y.allowances.carers.recipients,
  }));
  const paid = years.map((y) => ({
    year: String(y.year),
    workers: Math.round(y.allowances.workerAllowance.rmThousand / 100) / 10,
    unable: Math.round(y.allowances.unableToWork.rmThousand / 100) / 10,
    carers: Math.round(y.allowances.carers.rmThousand / 100) / 10,
  }));

  const [government, privateSector] = national.sectors;
  const context = districtContext(policy.districts, labour);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Employment Statistics"
        description={`How many OKU in Selangor work or cannot work, from JKM allowance data (report ${row.year}), with national job-sector figures and DOSM district labour data.`}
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
          label="OKU workers on allowance"
          value={formatNumber(workers)}
          icon={BriefcaseIcon}
          trend={change(workers, prev?.allowances.workerAllowance.recipients)}
          sub={
            row.active
              ? `${formatNumber(Math.round(percentOf(workers, row.active.total) * 10) / 10)} per 100 active OKU`
              : allowanceNames.workerAllowance
          }
        />
        <StatCard
          label="Unable to work, on aid"
          value={formatNumber(unable)}
          icon={HandHeartIcon}
          trend={change(unable, prev?.allowances.unableToWork.recipients)}
          sub={allowanceNames.unableToWork}
        />
        <StatCard
          label="OKU in government jobs"
          value={formatPercent(government.share, 2)}
          icon={BuildingsIcon}
          sub={`${formatNumber(government.count)} people — Malaysia-wide`}
        />
        <StatCard
          label="OKU in private-sector jobs"
          value={formatPercent(privateSector.share, 2)}
          icon={StorefrontIcon}
          sub={`${formatNumber(privateSector.count)} people — Malaysia-wide`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="JKM allowance recipients per year">
          <LineChart
            data={recipients}
            xKey="year"
            series={[
              { key: "workers", label: allowanceNames.workerAllowance },
              { key: "unable", label: allowanceNames.unableToWork },
              { key: "carers", label: allowanceNames.carers },
            ]}
            showLegend
            height={300}
          />
        </ChartCard>
        <ChartCard title="Amount paid per year (RM million)">
          <BarChart
            data={paid}
            xKey="year"
            bars={[
              { key: "workers", label: allowanceNames.workerAllowance },
              { key: "unable", label: allowanceNames.unableToWork },
              { key: "carers", label: allowanceNames.carers },
            ]}
            forceBars
            showLegend
            height={300}
          />
        </ChartCard>
      </div>

      <ChartCard
        title={`Districts: registered OKU and the local job market (DOSM ${labour.meta.lfsYear})`}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>District</TableHead>
              <TableHead className="text-right">Registered OKU</TableHead>
              <TableHead className="text-right">
                OKU per 1,000 working-age residents
              </TableHead>
              <TableHead className="text-right">Employment rate</TableHead>
              <TableHead className="text-right">Unemployment rate</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {context.map((d) => (
              <TableRow key={d.district}>
                <TableCell className="font-medium">{d.district}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatNumber(d.oku)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {d.okuPer1000.toFixed(1)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatPercent(d.employmentRate)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatPercent(d.unemploymentRate)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="mt-3 text-xs text-muted-foreground">
          Employment rates are for all residents aged 15–64, not OKU only. DOSM
          reports Petaling Jaya, Subang Jaya and Shah Alam together as Petaling.
          OKU counts cover all ages ({policy.period}). Selangor median
          formal-sector wage: RM {formatNumber(labour.selangorMedianWage)} (
          {labour.meta.wagesMonth}).
        </p>
      </ChartCard>

      <SourceNote>
        {meta.jkmSource}. {allowanceNames.workerAllowance} is paid to working
        OKU who apply and qualify, so it counts some — not all — working OKU.
        Government and private-sector shares are national figures quoted in{" "}
        {meta.policySource}; about {national.workingAgeShare}% of registered OKU
        in Malaysia are of working age. Labour data: {labour.meta.source} (
        {labour.meta.license}). No public source gives an OKU employment rate
        for Selangor.
      </SourceNote>
    </div>
  );
}
