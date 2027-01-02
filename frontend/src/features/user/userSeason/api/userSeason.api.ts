import type {
  UserSeasonDeleteResponse,
  UserSeasonPostResponse
} from "@/features/user/userSeason/types/userSeason.types";

import { ApiClient } from "@/api/client";
import {
  userSeasonDeleteParamsSchema,
  userSeasonPostParamsSchema
} from "@/features/user/userSeason/schemas/userSeason.schemas";

export function userSeasonPost(
  seriesId: number,
  seasonId: number
): Promise<UserSeasonPostResponse> {
  return ApiClient("/user/series/:seriesId/season/:seasonId", {
    method: "POST",
    params: {
      seriesId,
      seasonId
    },
    paramsSchema: userSeasonPostParamsSchema
  });
}

export function userSeasonDelete(
  seriesId: number,
  seasonId: number
): Promise<UserSeasonDeleteResponse> {
  return ApiClient("/user/series/:seriesId/season/:seasonId", {
    method: "DELETE",
    params: {
      seriesId,
      seasonId
    },
    paramsSchema: userSeasonDeleteParamsSchema
  });
}
