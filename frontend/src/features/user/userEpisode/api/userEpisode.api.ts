import type {
  UserEpisodeDeleteResponse,
  UserEpisodePatchResponse,
  UserEpisodePostResponse,
  UserEpisodesActivityGetResponse,
  UserEpisodesFeedGetResponse,
  UserEpisodesUpcomingGetResponse
} from "@/features/user/userEpisode/types/userEpisode.types";

import { ApiClient } from "@/api/client";
import {
  userEpisodeDeleteParamsSchema,
  userEpisodePatchBodySchema,
  userEpisodePatchParamsSchema,
  userEpisodePostParamsSchema,
  userEpisodesActivityGetParamsSchema
} from "@/features/user/userEpisode/schemas/userEpisode.schemas";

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
