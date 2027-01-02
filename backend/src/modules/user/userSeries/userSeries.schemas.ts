import z from "zod";

import { genreRowSchema } from "@/modules/genre/genre.db.schemas.js";
import { providerRowSchema } from "@/modules/provider/provider.db.schemas.js";
import { seriesRowSchema } from "@/modules/series/series.db.schemas.js";
import { userSeriesRowSchema } from "@/modules/user/userSeries/userSeries.db.schemas.js";

// =============================================================================
// API RESPONSE SCHEMAS
// =============================================================================

export const userSeriesGetResponseSchema = z.object({
  series: z.array(
    userSeriesRowSchema.extend({
      seriesDetails: seriesRowSchema,
      seriesProviders: z.array(providerRowSchema),
      seriesGenres: z.array(genreRowSchema),
      watchedMinutes: z.number().int().min(0),
      remainingReleasedMinutes: z.number().int().min(0)
    })
  )
});

export const userSeriesPostResponseSchema = userSeriesRowSchema;

export const userSeriesPatchResponseSchema = userSeriesPostResponseSchema;

export const userSeriesDeleteResponseSchema = userSeriesPostResponseSchema;

export const userSeriesReconcilePostResponseSchema = z.object({
  updatedCount: z.number().int().nonnegative()
});

// =============================================================================
// API PARAMS SCHEMAS
// =============================================================================

export const userSeriesGetParamsSchema = z.object({
  seriesId: z.coerce.number().int().min(1).optional()
});

export type UserSeriesGetParams = z.infer<typeof userSeriesGetParamsSchema>;

export const userSeriesPostParamsSchema = z.object({
  seriesId: z.coerce.number().int().min(1)
});

export type UserSeriesPostParams = z.infer<typeof userSeriesPostParamsSchema>;

export const userSeriesPatchParamsSchema = userSeriesPostParamsSchema;

export type UserSeriesPatchParams = z.infer<typeof userSeriesPatchParamsSchema>;

export const userSeriesDeleteParamsSchema = userSeriesPostParamsSchema;

export type UserSeriesDeleteParams = z.infer<typeof userSeriesDeleteParamsSchema>;

export const userSeriesReconcilePostParamsSchema = z.object({
  userId: z.string().min(1)
});

export type UserSeriesReconcilePostParams = z.infer<typeof userSeriesReconcilePostParamsSchema>;

// =============================================================================
// API BODY SCHEMAS
// =============================================================================

export const userSeriesPostBodySchema = z.preprocess(
  (value) => (value === null || value === undefined ? {} : value),
  z.object({
    isFavorite: z.boolean().optional()
  })
);

export type UserSeriesPostBody = z.infer<typeof userSeriesPostBodySchema>;

export const userSeriesPatchBodySchema = z
  .object({
    isFavorite: z.boolean()
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0);

export type UserSeriesPatchBody = z.infer<typeof userSeriesPatchBodySchema>;
