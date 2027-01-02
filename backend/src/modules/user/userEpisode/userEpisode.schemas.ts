import z from "zod";

import { episodeRowSchema } from "@/modules/episode/episode.db.schemas.js";
import { seriesRowSchema } from "@/modules/series/series.db.schemas.js";
import { userEpisodeRowSchema } from "@/modules/user/userEpisode/userEpisode.db.schemas.js";
import { userSeriesRowSchema } from "@/modules/user/userSeries/userSeries.db.schemas.js";

// =============================================================================
// API RESPONSE SCHEMAS
// =============================================================================

export const userEpisodePostResponseSchema = userEpisodeRowSchema;

export const userEpisodePatchResponseSchema = userEpisodeRowSchema;

export const userEpisodeDeleteResponseSchema = userEpisodeRowSchema;

export const userEpisodesActivitySchema = z.object({
  activity: z.array(
    z.object({
      date: z.date(),
      watchedEpisodes: z.number().int().min(0),
      watchedMinutes: z.number().int().min(0)
    })
  )
});

export const userEpisodeFeedItemResponseSchema = episodeRowSchema.extend({
  seriesName: seriesRowSchema.shape.name,
  seriesBackdropPath: seriesRowSchema.shape.backdropPath,
  status: userSeriesRowSchema.shape.status
});

export const userEpisodeFeedGetResponseSchema = z.object({
  WATCHING: z.array(userEpisodeFeedItemResponseSchema),
  PAUSED: z.array(userEpisodeFeedItemResponseSchema),
  DROPPED: z.array(userEpisodeFeedItemResponseSchema)
});

export const userEpisodeUpcomingItemResponseSchema = episodeRowSchema.extend({
  seriesName: seriesRowSchema.shape.name,
  seriesBackdropPath: seriesRowSchema.shape.backdropPath
});

export const userEpisodeUpcomingGetResponseSchema = z.object({
  episodes: z.array(userEpisodeUpcomingItemResponseSchema)
});

// =============================================================================
// API PARAMS SCHEMAS
// =============================================================================

export const userEpisodePostParamsSchema = z.object({
  seriesId: z.coerce.number().int().min(1),
  episodeId: z.coerce.number().int().min(1)
});

export type UserEpisodePostParams = z.infer<typeof userEpisodePostParamsSchema>;

export const userEpisodePatchParamsSchema = userEpisodePostParamsSchema;

export type UserEpisodePatchParams = z.infer<typeof userEpisodePatchParamsSchema>;

export const userEpisodeDeleteParamsSchema = userEpisodePostParamsSchema;

export type UserEpisodeDeleteParams = z.infer<typeof userEpisodeDeleteParamsSchema>;

export const userEpisodesActivityGetParamsSchema = z.object({
  seriesIds: z
    .union([z.array(z.coerce.number().int().min(1)), z.coerce.number().int().min(1)])
    .transform((value) => (Array.isArray(value) ? value : [value]))
    .optional(),
  timezone: z.enum(["UTC", ...Intl.supportedValuesOf("timeZone")]).default("UTC")
});

export type UserEpisodesActivityGetParams = z.infer<typeof userEpisodesActivityGetParamsSchema>;

// =============================================================================
// API BODY SCHEMAS
// =============================================================================

export const userEpisodePatchBodySchema = z
  .object({
    watchedAt: z.iso.datetime({ offset: true }).pipe(z.coerce.date())
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0);

export type UserEpisodePatchBody = z.infer<typeof userEpisodePatchBodySchema>;
