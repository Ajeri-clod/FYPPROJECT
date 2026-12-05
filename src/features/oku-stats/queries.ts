import { queryOptions } from "@tanstack/react-query";
import { getOkuOverview } from "./server";

export const okuStatsKeys = {
  all: ["oku-stats"] as const,
  overview: () => [...okuStatsKeys.all, "overview"] as const,
};

export function okuOverviewQuery() {
  return queryOptions({
    queryKey: okuStatsKeys.overview(),
    queryFn: () => getOkuOverview(),
    staleTime: Number.POSITIVE_INFINITY,
  });
}
