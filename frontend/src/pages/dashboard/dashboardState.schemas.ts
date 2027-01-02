import { z } from "zod";

import {
  dashboardConfig,
  type DashboardFilters
} from "@/features/user/userSeries/facets/seriesViews";
import { userSeriesFacets } from "@/features/user/userSeries/facets/userSeriesFacets";
import { createFacetSearchParams } from "@/lib/facets/facet.schemas";

const dashboardFilters = createFacetSearchParams(userSeriesFacets, dashboardConfig.filters);

export const dashboardStateSchema = z.object({
  groupBy: z
    .enum(dashboardConfig.groups)
    .nullable()
    .transform((value) => value ?? dashboardConfig.defaultGroup),
  filters: dashboardFilters.schema
});

export function updateUserSeriesFilters(params: URLSearchParams, filters: DashboardFilters) {
  const next = new URLSearchParams(params);
  next.delete("recentlyWatched");
  next.delete("timeRemaining");
  dashboardFilters.set(next, filters);
  return next;
}
