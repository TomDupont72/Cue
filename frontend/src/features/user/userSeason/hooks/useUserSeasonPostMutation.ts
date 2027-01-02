import type { SeriesGetResponse } from "@/features/series/types/series.types";
import type { UserSeasonPostParams } from "@/features/user/userSeason/schemas/userSeason.schemas";
import type { UserSeasonPostResponse } from "@/features/user/userSeason/types/userSeason.types";

import { isEpisodeReleased } from "@/features/episode/utils/episodeRelease";
import { userCachePolicy } from "@/features/user/cache/userCachePolicy";
import { userSeasonPost } from "@/features/user/userSeason/api/userSeason.api";
import { queryKeys } from "@/lib/queryKeys";
import { useOptimisticMutation } from "@/lib/useOptimisticMutation";

export function useUserSeasonPostMutation() {
  return useOptimisticMutation<
    UserSeasonPostResponse,
    Error,
    UserSeasonPostParams,
    void,
    SeriesGetResponse
  >({
    mutationFn: ({ seriesId, seasonId }) => userSeasonPost(seriesId, seasonId),

    getOptimisticQueryKey: ({ seriesId }) => queryKeys.series.detail(seriesId),

    getInvalidationFilters: ({ seriesId }) => userCachePolicy.seasonAdded(seriesId),

    updateCache: (currentData, { seasonId }) => {
      const watchedEpisodeIds = new Set(
        currentData.userEpisodes.map((userEpisode) => userEpisode.episodeId)
      );
      const now = new Date();
      const watchedAt = now.toISOString();
      const newUserEpisodes = currentData.episodes
        .filter(
          (episode) =>
            episode.seasonId === seasonId &&
            isEpisodeReleased(episode.airDate, now) &&
            !watchedEpisodeIds.has(episode.id)
        )
        .map((episode) => ({
          userId: "optimistic",
          episodeId: episode.id,
          watchedAt
        }));

      if (newUserEpisodes.length === 0) {
        return currentData;
      }

      return {
        ...currentData,
        userEpisodes: [...currentData.userEpisodes, ...newUserEpisodes]
      };
    }
  });
}
