import { z } from "zod";

export const userSeriesGetQuerySchema = z.object({
  seriesId: z.number().int().min(1).optional()
});

export const userSeriesPostParamsSchema = z.object({
  seriesId: z.number().int().min(1)
});

export const userSeriesPostBodySchema = z.object({
  isFavorite: z.boolean().optional()
});

export const userSeriesDeleteParamsSchema = userSeriesPostParamsSchema;

export type UserSeriesPostParams = z.infer<typeof userSeriesPostParamsSchema>;

export type UserSeriesPostBody = z.infer<typeof userSeriesPostBodySchema>;

export type UserSeriesDeleteParams = z.infer<typeof userSeriesDeleteParamsSchema>;
