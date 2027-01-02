import type { SeriesGetResponse } from "@/features/series/types/series.types";
import type { UserSeasonDeleteParams } from "@/features/user/userSeason/schemas/userSeason.schemas";
import type { UserSeasonDeleteResponse } from "@/features/user/userSeason/types/userSeason.types";

import { userCachePolicy } from "@/features/user/cache/userCachePolicy";
import { userSeasonDelete } from "@/features/user/userSeason/api/userSeason.api";
import { queryKeys } from "@/lib/queryKeys";
import { useOptimisticMutation } from "@/lib/useOptimisticMutation";

export function useUserSeasonDeleteMutation() {
  return useOptimisticMutation<
    UserSeasonDeleteResponse,
    Error,
    UserSeasonDeleteParams,
    void,
    SeriesGetResponse
  >({
    mutationFn: ({ seriesId, seasonId }) => userSeasonDelete(seriesId, seasonId),

    getOptimisticQueryKey: ({ seriesId }) => queryKeys.series.detail(seriesId),

    getInvalidationFilters: ({ seriesId }) => userCachePolicy.seasonRemoved(seriesId),

    updateCache: (currentData, { seasonId }) => {
      const seasonEpisodeIds = new Set(
        currentData.episodes
          .filter((episode) => episode.seasonId === seasonId)
          .map((episode) => episode.id)
      );

      return {
        ...currentData,
        userEpisodes: currentData.userEpisodes.filter(
          (userEpisode) => !seasonEpisodeIds.has(userEpisode.episodeId)
        )
      };
    }
  });
}
