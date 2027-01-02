import {
  columnFacetingFeature,
  columnFilteringFeature,
  constructFilterFn,
  createColumnHelper,
  createFacetedRowModel,
  createFilteredRowModel,
  tableFeatures,
  useTable,
  type Row
} from "@tanstack/react-table";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import type { SeriesSectionItem } from "@/features/user/userSeries/types/userSeries.types";
import type { FacetSelection } from "@/lib/facets/facet.types";

import {
  userSeriesFacets,
  type SeriesFacetKey
} from "@/features/user/userSeries/facets/userSeriesFacets";
import { getFacetOptions, type FacetLimit } from "@/lib/facets/facetMetrics";

const features = tableFeatures({
  columnFilteringFeature,
  columnFacetingFeature,
  filteredRowModel: createFilteredRowModel(),
  facetedRowModel: createFacetedRowModel()
});

const matchesSelection = constructFilterFn({
  resolveFilterValue: (ids: string[]) => new Set(ids),
  filter: (ids: string[], selected: Set<string>) => ids.some((id) => selected.has(id)),
  autoRemove: (value) => value == null
});

const columnHelper = createColumnHelper<typeof features, SeriesSectionItem>();
const columns = columnHelper.columns(
  Object.entries(userSeriesFacets).map(([id, facet]) =>
    columnHelper.accessor(facet.getIds, { id, filterFn: matchesSelection })
  )
);

type SeriesRow = Row<typeof features, SeriesSectionItem>;

function metricRows(rows: SeriesRow[], key: SeriesFacetKey) {
  return rows.map((row) => ({
    ids: row.getValue<string[]>(key),
    watchedMinutes: row.original.watchedMinutes
  }));
}

export function useUserSeriesTable(
  series: SeriesSectionItem[],
  filters?: Partial<Record<SeriesFacetKey, FacetSelection>>
) {
  const { t } = useTranslation();
  const columnFilters = useMemo(
    () =>
      Object.entries(filters ?? {}).flatMap(([id, selection]) =>
        selection?.mode === "include" ? [{ id, value: selection.ids }] : []
      ),
    [filters]
  );
  const table = useTable({ features, columns, data: series, state: { columnFilters } });

  function getOptions(key: SeriesFacetKey, top?: FacetLimit) {
    const items = userSeriesFacets[key].getOptions(series, t);
    const rows = table.getColumn(key)!.getFacetedRowModel().rows;
    const filtered = metricRows(rows, key);
    if (!top || top.limit >= items.length) return getFacetOptions(items, filtered);

    const allRows = table.getPreFilteredRowModel().rows;
    return getFacetOptions(items, filtered, {
      ...top,
      allRows: rows === allRows ? filtered : metricRows(allRows, key),
      otherLabel: t("common:labels.others")
    });
  }

  return { table, getOptions };
}
