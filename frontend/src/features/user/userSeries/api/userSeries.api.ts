import type {
  UserSeriesDeleteResponse,
  UserSeriesGetResponse,
  UserSeriesPostResponse
} from "@/features/user/userSeries/types/userSeries.types";

import { ApiClient } from "@/api/client";
import {
  userSeriesDeleteParamsSchema,
  userSeriesGetQuerySchema,
  userSeriesPostBodySchema,
  userSeriesPostParamsSchema
} from "@/features/user/userSeries/schemas/userSeries.schemas";

export function userSeriesGet(seriesId?: number): Promise<UserSeriesGetResponse> {
  return ApiClient("/user/series", {
    query: { seriesId },
    querySchema: userSeriesGetQuerySchema
  });
}

export function userSeriesPost(
  seriesId: number,
  isFavorite?: boolean
): Promise<UserSeriesPostResponse> {
  return ApiClient("/user/series/:seriesId", {
    method: "POST",
    params: {
      seriesId
    },
    body: {
      isFavorite
    },
    paramsSchema: userSeriesPostParamsSchema,
    bodySchema: userSeriesPostBodySchema
  });
}

export function userSeriesDelete(seriesId: number): Promise<UserSeriesDeleteResponse> {
  return ApiClient("/user/series/:seriesId", {
    method: "DELETE",
    params: {
      seriesId
    },
    paramsSchema: userSeriesDeleteParamsSchema
  });
}
