import type { SeriesGetResponse } from "@/features/series/types/series.types";
import type { UserEpisodeDeleteParams } from "@/features/user/userEpisode/schemas/userEpisode.schemas";
import type { UserEpisodeDeleteResponse } from "@/features/user/userEpisode/types/userEpisode.types";

import { userCachePolicy } from "@/features/user/cache/userCachePolicy";
import { userEpisodeDelete } from "@/features/user/userEpisode/api/userEpisode.api";
import { queryKeys } from "@/lib/queryKeys";
import { useOptimisticMutation } from "@/lib/useOptimisticMutation";

export function useUserEpisodeDeleteMutation() {
  return useOptimisticMutation<
    UserEpisodeDeleteResponse,
    Error,
    UserEpisodeDeleteParams,
    void,
    SeriesGetResponse
  >({
    mutationFn: ({ seriesId, episodeId }) => userEpisodeDelete(seriesId, episodeId),

    getOptimisticQueryKey: ({ seriesId }) => queryKeys.series.detail(seriesId),

    getInvalidationFilters: ({ seriesId }) => userCachePolicy.episodeRemoved(seriesId),

    updateCache: (currentData, { episodeId }) => {
      const alreadyWatched = currentData.userEpisodes.some((item) => item.episodeId === episodeId);

      if (!alreadyWatched) {
        return currentData;
      }

      return {
        ...currentData,
        userEpisodes: currentData.userEpisodes.filter((item) => item.episodeId !== episodeId)
      };
    }
  });
}
