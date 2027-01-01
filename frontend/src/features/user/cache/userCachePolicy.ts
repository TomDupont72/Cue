import type { InvalidateQueryFilters } from "@tanstack/react-query";

import { queryKeys } from "@/lib/queryKeys";

type UserCacheInvalidationPolicy = (seriesId: number) => readonly InvalidateQueryFilters[];
type UserCacheCommand =
  | "episodeAdded"
  | "episodeChanged"
  | "episodeRemoved"
  | "seasonAdded"
  | "seasonRemoved"
  | "seriesChanged"
  | "seriesRemoved";

type UserCacheInvalidationOptions = {
  refetchEpisodesFeed?: boolean;
};

function invalidateUserProjections(
  seriesId: number,
  { refetchEpisodesFeed = true }: UserCacheInvalidationOptions = {}
): readonly InvalidateQueryFilters[] {
  return [
    {
      queryKey: queryKeys.series.detail(seriesId),
      exact: true
    },
    {
      queryKey: queryKeys.userSeries.all
    },
    {
      queryKey: queryKeys.userDashboard.all
    },
    {
      queryKey: queryKeys.userEpisodes.all,
      ...(!refetchEpisodesFeed && { refetchType: "none" as const })
    }
  ];
}

export const userCachePolicy = {
  episodeAdded: invalidateUserProjections,
  episodeChanged: invalidateUserProjections,
  episodeRemoved: invalidateUserProjections,
  seasonAdded: invalidateUserProjections,
  seasonRemoved: invalidateUserProjections,
  seriesChanged: invalidateUserProjections,
  seriesRemoved: invalidateUserProjections
} satisfies Record<UserCacheCommand, UserCacheInvalidationPolicy>;
