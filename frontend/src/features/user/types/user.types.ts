import type { EpisodeRow } from "@/features/episode/types/episode.types";
import type { GenreRow } from "@/features/genre/types/genre.types";
import type { ProviderRow } from "@/features/provider/types/provider.types";
import type { SeriesRow } from "@/features/series/types/series.types";

import {
  USER_SERIES_STATUS,
  type UserSeriesStatus
} from "@/features/user/constants/userSeriesStatus";

// =============================================================================
// DATABASE ROW TYPES
// =============================================================================

export type UserEpisodeRow = {
  userId: string;
  episodeId: number;
  watchedAt: string;
};

export type UserSeriesRow = {
  userId: string;
  seriesId: number;
  status: UserSeriesStatus;
  isFavorite: boolean;
  watchCount: number;
  watchedEpisodeCount: number;
  addedAt: string;
  lastWatchedAt: string | null;
};

// =============================================================================
// API RESPONSE TYPES
// =============================================================================

export type UserEpisodePostResponse = UserEpisodeRow;

export type UserEpisodePatchResponse = UserEpisodeRow;

export type UserEpisodeDeleteResponse = UserEpisodeRow;

export type UserSeasonPostResponse = UserEpisodeRow[];

export type UserSeasonDeleteResponse = UserEpisodeRow[];

export type UserSeriesGetResponse = {
  series: (UserSeriesRow & {
    seriesDetails: SeriesRow;
    seriesProviders: ProviderRow[];
    seriesGenres: GenreRow[];
    watchedMinutes: number;
    remainingReleasedMinutes: number;
  })[];
};

export type UserSeriesPostResponse = UserSeriesRow;

export type UserSeriesDeleteResponse = UserSeriesRow;

export type UserDashboardSummaryGetResponse = {
  totalWatchedMinutes: number;
  totalWatchedEpisodes: number;
  totalWatchedSeries: number;
};

export type UserEpisodesFeed<T> = {
  [USER_SERIES_STATUS.WATCHING]: T[];
  [USER_SERIES_STATUS.PAUSED]: T[];
  [USER_SERIES_STATUS.DROPPED]: T[];
};

export type UserEpisodesFeedGetResponse = UserEpisodesFeed<
  EpisodeRow & {
    seriesName: SeriesRow["name"];
    seriesBackdropPath: SeriesRow["backdropPath"];
    status: UserSeriesRow["status"];
  }
>;

export type UserEpisodesUpcomingGetResponse = {
  episodes: (EpisodeRow & {
    seriesName: string;
    seriesBackdropPath: string | null;
  })[];
};

export type UserEpisodesActivityGetResponse = {
  activity: {
    date: string;
    watchedEpisodes: number;
    watchedMinutes: number;
  }[];
};

// =============================================================================
// COMPONENT TYPES
// =============================================================================

export type WatchSectionStatus = Extract<UserSeriesStatus, "WATCHING" | "PAUSED" | "DROPPED">;

export type WatchSectionItem = Omit<
  EpisodeRow,
  "seasonId" | "tmdbId" | "voteAverage" | "createdAt" | "updatedAt"
> & {
  seriesName: string;
  seriesBackdropPath: string | null;
};

export type SeriesSectionItem = UserSeriesGetResponse["series"][number];
