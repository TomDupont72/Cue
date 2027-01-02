import { useMemo } from "react";

import type { SeriesFacetKey } from "@/features/user/userSeries/facets/userSeriesFacets";
import type { SeriesSectionItem } from "@/features/user/userSeries/types/userSeries.types";
import type { FacetFilters } from "@/lib/facets/facet.types";

import { useUserSeriesTable } from "@/features/user/userSeries/hooks/useUserSeriesTable";
import { mapKeys } from "@/lib/facets/defineFacet";

type SeriesFiltersParams<Key extends SeriesFacetKey> = {
  series: SeriesSectionItem[];
  filters: FacetFilters<Key>;
  facets: readonly Key[];
};

export function useSeriesFilters<Key extends SeriesFacetKey>({
  series,
  filters,
  facets
}: SeriesFiltersParams<Key>) {
  const { table, getOptions } = useUserSeriesTable(series, filters);
  const rows = table.getFilteredRowModel().rows;
  const filteredSeries = useMemo(() => rows.map((row) => row.original), [rows]);
  const filterOptions = mapKeys(facets, (key) => getOptions(key));

  return { filteredSeries, filterOptions };
}
