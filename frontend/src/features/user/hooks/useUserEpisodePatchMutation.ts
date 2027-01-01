import type { SeriesGetResponse } from "@/features/series/types/series.types";
import type {
  UserEpisodePatchBody,
  UserEpisodePatchParams
} from "@/features/user/schemas/user.schemas";
import type { UserEpisodePatchResponse } from "@/features/user/types/user.types";

import { userEpisodePatch } from "@/features/user/api/user.api";
import { userCachePolicy } from "@/features/user/cache/userCachePolicy";
import { queryKeys } from "@/lib/queryKeys";
import { useOptimisticMutation } from "@/lib/useOptimisticMutation";

export function useUserEpisodePatchMutation() {
  return useOptimisticMutation<
    UserEpisodePatchResponse,
    Error,
    UserEpisodePatchParams,
    UserEpisodePatchBody,
    SeriesGetResponse
  >({
    mutationFn: ({ seriesId, episodeId }, { watchedAt }) =>
      userEpisodePatch(seriesId, episodeId, watchedAt),

    getOptimisticQueryKey: ({ seriesId }) => queryKeys.series.detail(seriesId),

    getInvalidationFilters: ({ seriesId }) => userCachePolicy.episodeChanged(seriesId),

    updateCache: (currentData, { episodeId }, { watchedAt }) => ({
      ...currentData,
      userEpisodes: currentData.userEpisodes.map((item) =>
        item.episodeId === episodeId ? { ...item, watchedAt } : item
      )
    })
  });
}
