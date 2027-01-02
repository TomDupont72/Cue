import { z } from "zod";

import { statsConfig } from "@/features/user/userSeries/facets/seriesViews";
import { userSeriesFacets } from "@/features/user/userSeries/facets/userSeriesFacets";
import { createFacetSearchParams } from "@/lib/facets/facet.schemas";

export const statsStateSchema = z.object({
  groupBy: z
    .enum(statsConfig.dimensions)
    .nullable()
    .transform((value) => value ?? statsConfig.defaultDimension),
  filters: createFacetSearchParams(userSeriesFacets, statsConfig.filters).schema,
  pieMetric: z
    .enum(statsConfig.metrics)
    .nullable()
    .transform((value) => value ?? statsConfig.defaultMetric),
  areaMetric: z
    .enum(["watchedEpisodes", "watchedMinutes"])
    .nullable()
    .transform((value) => value ?? "watchedEpisodes"),
  areaPeriod: z
    .enum(["all", "month", "months3", "months6", "year", "years2", "years5"])
    .nullable()
    .transform((value) => value ?? "all"),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .nullable()
    .transform((value) => value ?? 5),
  seriesIds: z
    .array(z.coerce.number().int().min(1))
    .transform((seriesIds) => [...new Set(seriesIds)])
});
