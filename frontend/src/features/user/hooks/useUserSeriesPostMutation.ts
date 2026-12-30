import type { SeriesGetResponse } from "@/features/series/types/series.types";
import type {
  UserSeriesPostBody,
  UserSeriesPostParams
} from "@/features/user/schemas/user.schemas";
import type { UserSeriesPostResponse } from "@/features/user/types/user.types";

import { userSeriesPost } from "@/features/user/api/user.api";
import { userCachePolicy } from "@/features/user/cache/userCachePolicy";
import { queryKeys } from "@/lib/queryKeys";
import { useOptimisticMutation } from "@/lib/useOptimisticMutation";

export function useUserSeriesPostMutation() {
  return useOptimisticMutation<
    UserSeriesPostResponse,
    Error,
    UserSeriesPostParams,
    UserSeriesPostBody,
    SeriesGetResponse
  >({
    mutationFn: ({ seriesId }, { isFavorite }) => userSeriesPost(seriesId, isFavorite),

    getOptimisticQueryKey: ({ seriesId }) => queryKeys.series.detail(seriesId),

    getInvalidationFilters: ({ seriesId }) => userCachePolicy.seriesChanged(seriesId),

    updateCache: (currentData, { seriesId }, body) => ({
      ...currentData,
      userSeries: currentData.userSeries
        ? {
            ...currentData.userSeries,
            ...body
          }
        : {
            userId: "optimistic",
            seriesId,
            status: "PLANNED",
            isFavorite: body.isFavorite ?? false,
            watchCount: 0,
            watchedEpisodeCount: 0,
            addedAt: new Date().toISOString(),
            lastWatchedAt: null
          }
    })
  });
}
