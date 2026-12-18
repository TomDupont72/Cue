import type { SeriesFacetKey } from "@/features/user/facets/userSeriesFacets";
import type { SeriesSectionItem } from "@/features/user/types/user.types";

import {
  statsConfig,
  type SeriesDataMetric,
  type StatsFilters
} from "@/features/user/facets/seriesViews";
import { useUserSeriesTable } from "@/features/user/hooks/useUserSeriesTable";

type SeriesDistributionParams = {
  series: SeriesSectionItem[];
  dimension: SeriesFacetKey;
  filters?: StatsFilters;
  metric?: SeriesDataMetric;
  limit?: number;
};

export function useSeriesDistribution({
  series,
  dimension,
  filters,
  metric = statsConfig.defaultMetric,
  limit
}: SeriesDistributionParams) {
  const { getOptions } = useUserSeriesTable(series, filters);
  return getOptions(dimension, limit === undefined ? undefined : { limit, metric });
}
