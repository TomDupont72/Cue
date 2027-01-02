import type { SeriesFacetKey } from "@/features/user/userSeries/facets/userSeriesFacets";
import type { FacetFilters, FacetMetrics } from "@/lib/facets/facet.types";

export const dashboardConfig = {
  filters: ["status", "genre", "provider"],
  groups: ["status", "recentlyWatched", "timeRemaining"],
  defaultGroup: "status"
} as const satisfies {
  filters: readonly SeriesFacetKey[];
  groups: readonly SeriesFacetKey[];
  defaultGroup: SeriesFacetKey;
};

export const statsConfig = {
  filters: ["genre", "provider"],
  dimensions: ["genre", "provider"],
  metrics: ["count", "watchedMinutes"],
  defaultDimension: "genre",
  defaultMetric: "count"
} as const satisfies {
  filters: readonly SeriesFacetKey[];
  dimensions: readonly SeriesFacetKey[];
  metrics: readonly (keyof FacetMetrics)[];
  defaultDimension: SeriesFacetKey;
  defaultMetric: keyof FacetMetrics;
};

export type DashboardFilterKey = (typeof dashboardConfig.filters)[number];
export type DashboardFilters = FacetFilters<DashboardFilterKey>;
export type DashboardGroupBy = (typeof dashboardConfig.groups)[number];
export type StatsFilters = FacetFilters<(typeof statsConfig.filters)[number]>;
export type StatsGroupBy = (typeof statsConfig.dimensions)[number];
export type SeriesDataMetric = (typeof statsConfig.metrics)[number];
