import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import type { DashboardGroupBy } from "@/features/user/userSeries/facets/seriesViews";
import type { SeriesSectionItem } from "@/features/user/userSeries/types/userSeries.types";

import { userSeriesFacets } from "@/features/user/userSeries/facets/userSeriesFacets";

type SeriesGroupsParams = {
  series: SeriesSectionItem[];
  groupBy: DashboardGroupBy;
};

export function useSeriesGroups({ series, groupBy }: SeriesGroupsParams) {
  const { t } = useTranslation();

  return useMemo(() => {
    const facet = userSeriesFacets[groupBy];
    const groups = new Map<string, SeriesSectionItem[]>();

    for (const serie of series) {
      for (const id of facet.getIds(serie)) {
        const group = groups.get(id);
        if (group) group.push(serie);
        else groups.set(id, [serie]);
      }
    }

    return facet.getOptions(series, t).flatMap(({ id, label }) => {
      const items = groups.get(id);
      return items ? [{ value: id, label, series: items }] : [];
    });
  }, [series, groupBy, t]);
}
