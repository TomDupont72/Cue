import type {
  UserDashboardSummaryGetResponse,
  UserEpisodeDeleteResponse,
  UserEpisodePatchResponse,
  UserEpisodePostResponse,
  UserEpisodesActivityGetResponse,
  UserEpisodesFeedGetResponse,
  UserEpisodesUpcomingGetResponse,
  UserSeasonDeleteResponse,
  UserSeasonPostResponse,
  UserSeriesDeleteResponse,
  UserSeriesGetResponse,
  UserSeriesPostResponse
} from "@/features/user/types/user.types";

import { ApiClient } from "@/api/client";
import {
  userSeriesGetQuerySchema,
  userEpisodeDeleteParamsSchema,
  userEpisodePostParamsSchema,
  userSeriesPostParamsSchema,
  userSeriesPostBodySchema,
  userSeasonPostParamsSchema,
  userSeasonDeleteParamsSchema,
  userEpisodesActivityGetParamsSchema,
  userSeriesDeleteParamsSchema,
  userEpisodePatchParamsSchema,
  userEpisodePatchBodySchema
} from "@/features/user/schemas/user.schemas";

export function userSeriesGet(seriesId?: number): Promise<UserSeriesGetResponse> {
  return ApiClient("/user/series", {
    query: { seriesId },
    querySchema: userSeriesGetQuerySchema
  });
}

export function userEpisodePost(
  seriesId: number,
  episodeId: number
): Promise<UserEpisodePostResponse> {
  return ApiClient("/user/series/:seriesId/episode/:episodeId", {
    method: "POST",
    params: {
      seriesId,
      episodeId
    },
    paramsSchema: userEpisodePostParamsSchema
  });
}

export function userEpisodePatch(
  seriesId: number,
  episodeId: number,
  watchedAt: string
): Promise<UserEpisodePatchResponse> {
  return ApiClient("/user/series/:seriesId/episode/:episodeId", {
    method: "PATCH",
    params: {
      seriesId,
      episodeId
    },
    body: {
      watchedAt
    },
    paramsSchema: userEpisodePatchParamsSchema,
    bodySchema: userEpisodePatchBodySchema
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

export function userEpisodeDelete(
  seriesId: number,
  episodeId: number
): Promise<UserEpisodeDeleteResponse> {
  return ApiClient("/user/series/:seriesId/episode/:episodeId", {
    method: "DELETE",
    params: {
      seriesId,
      episodeId
    },
    paramsSchema: userEpisodeDeleteParamsSchema
  });
}

export function userDashboardSummaryGet(): Promise<UserDashboardSummaryGetResponse> {
  return ApiClient("/user/dashboard/summary");
}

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

export function userEpisodesFeedGet(): Promise<UserEpisodesFeedGetResponse> {
  return ApiClient("/user/episodes/feed");
}

export function userEpisodesUpcomingGet(): Promise<UserEpisodesUpcomingGetResponse> {
  return ApiClient("/user/episodes/upcoming");
}

export function userEpisodesActivityGet(
  timezone: string,
  seriesIds?: number[]
): Promise<UserEpisodesActivityGetResponse> {
  return ApiClient("/user/episodes/activity", {
    query: {
      seriesIds,
      timezone
    },
    querySchema: userEpisodesActivityGetParamsSchema
  });
}
