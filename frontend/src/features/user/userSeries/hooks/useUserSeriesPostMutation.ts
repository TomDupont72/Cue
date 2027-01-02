import type { SeriesGetResponse } from "@/features/series/types/series.types";
import type {
  UserSeriesPostBody,
  UserSeriesPostParams
} from "@/features/user/userSeries/schemas/userSeries.schemas";
import type { UserSeriesPostResponse } from "@/features/user/userSeries/types/userSeries.types";

import { userCachePolicy } from "@/features/user/cache/userCachePolicy";
import { userSeriesPost } from "@/features/user/userSeries/api/userSeries.api";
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
