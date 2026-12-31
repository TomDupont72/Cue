import type { SeriesGetResponse } from "@/features/series/types/series.types";
import type { UserSeriesDeleteParams } from "@/features/user/schemas/user.schemas";
import type { UserSeriesDeleteResponse } from "@/features/user/types/user.types";

import { userSeriesDelete } from "@/features/user/api/user.api";
import { userCachePolicy } from "@/features/user/cache/userCachePolicy";
import { queryKeys } from "@/lib/queryKeys";
import { useOptimisticMutation } from "@/lib/useOptimisticMutation";

export function useUserSeriesDelete() {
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
