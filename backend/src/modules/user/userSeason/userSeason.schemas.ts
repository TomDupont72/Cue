import z from "zod";

import { userEpisodeRowSchema } from "@/modules/user/userEpisode/userEpisode.db.schemas.js";

// =============================================================================
// API RESPONSE SCHEMAS
// =============================================================================

export const userSeasonPostResponseSchema = z.array(userEpisodeRowSchema);

export const userSeasonDeleteResponseSchema = z.array(userEpisodeRowSchema);

// =============================================================================
// API PARAMS SCHEMAS
// =============================================================================

export const userSeasonPostParamsSchema = z.object({
  seriesId: z.coerce.number().int().min(1),
  seasonId: z.coerce.number().int().min(1)
});

export type UserSeasonPostParams = z.infer<typeof userSeasonPostParamsSchema>;

export const userSeasonDeleteParamsSchema = userSeasonPostParamsSchema;

export type UserSeasonDeleteParams = z.infer<typeof userSeasonDeleteParamsSchema>;
