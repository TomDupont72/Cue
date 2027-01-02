import type { SeriesGetResponse } from "@/features/series/types/series.types";
import type { UserSeriesDeleteParams } from "@/features/user/userSeries/schemas/userSeries.schemas";
import type { UserSeriesDeleteResponse } from "@/features/user/userSeries/types/userSeries.types";

import { userCachePolicy } from "@/features/user/cache/userCachePolicy";
import { userSeriesDelete } from "@/features/user/userSeries/api/userSeries.api";
import { queryKeys } from "@/lib/queryKeys";
import { useOptimisticMutation } from "@/lib/useOptimisticMutation";

export function useUserSeriesDeleteMutation() {
  return useOptimisticMutation<
    UserSeriesDeleteResponse,
    Error,
    UserSeriesDeleteParams,
    void,
    SeriesGetResponse
  >({
    mutationFn: ({ seriesId }) => userSeriesDelete(seriesId),

    getOptimisticQueryKey: ({ seriesId }) => queryKeys.series.detail(seriesId),

    getInvalidationFilters: ({ seriesId }) => userCachePolicy.seriesRemoved(seriesId),

    updateCache: (currentData) => ({
      ...currentData,
      userSeries: null,
      userEpisodes: []
    })
  });
}
