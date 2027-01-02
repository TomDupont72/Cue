import { z } from "zod";

import { episodeRowSchema } from "@/modules/episode/episode.db.schemas.js";
import { genreRowSchema } from "@/modules/genre/genre.db.schemas.js";
import { providerRowSchema } from "@/modules/provider/provider.db.schemas.js";
import { seasonRowSchema } from "@/modules/season/season.db.schemas.js";
import { seriesRowSchema } from "@/modules/series/series.db.schemas.js";
import { userEpisodeRowSchema } from "@/modules/user/userEpisode/userEpisode.db.schemas.js";
import { userSeriesRowSchema } from "@/modules/user/userSeries/userSeries.db.schemas.js";

// =============================================================================
// API RESPONSE SCHEMAS
// =============================================================================

export const seriesImportPostResponseSchema = z.object({
  series: seriesRowSchema,
  userSeries: userSeriesRowSchema.nullable()
});

export const seriesGetResponseSchema = z.object({
  series: seriesRowSchema,
  seasons: z.array(seasonRowSchema),
  episodes: z.array(episodeRowSchema),
  userSeries: userSeriesRowSchema.nullable(),
  userEpisodes: z.array(userEpisodeRowSchema),
  seriesProviders: z.array(providerRowSchema),
  seriesGenres: z.array(genreRowSchema)
});

export const seriesImportPostBodySchema = z.object({
  tmdbId: z.number().int().min(1)
});

export const seriesReconcilePostResponseSchema = z.object({
  updatedCount: z.number().int().nonnegative()
});

// =============================================================================
// API PARAMS SCHEMAS
// =============================================================================

export type SeriesGetParams = z.infer<typeof seriesGetParamsSchema>;

// =============================================================================
// API BODY SCHEMAS
// =============================================================================

export type SeriesImportPostBody = z.infer<typeof seriesImportPostBodySchema>;

export const seriesReconcilePostBodySchema = z.object({
  tmdbIds: z.array(z.number().int().min(1))
});

export type SeriesReconcilePostBody = z.infer<typeof seriesReconcilePostBodySchema>;

export const seriesGetParamsSchema = z.object({
  id: z.coerce.number().int().min(1)
});
