import type { SeriesFacetKey } from "@/features/user/userSeries/facets/userSeriesFacets";
import type { SeriesSectionItem } from "@/features/user/userSeries/types/userSeries.types";

import {
  statsConfig,
  type SeriesDataMetric,
  type StatsFilters
} from "@/features/user/userSeries/facets/seriesViews";
import { useUserSeriesTable } from "@/features/user/userSeries/hooks/useUserSeriesTable";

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
