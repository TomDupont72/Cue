import type { EpisodeRow } from "@/features/episode/types/episode.types";
import type { SeriesRow } from "@/features/series/types/series.types";
import type {
  USER_SERIES_STATUS,
  UserSeriesStatus
} from "@/features/user/userSeries/constants/userSeriesStatus";

// =============================================================================
// DATABASE ROW TYPES
// =============================================================================

export type UserEpisodeRow = {
  userId: string;
  episodeId: number;
  watchedAt: string;
};

// =============================================================================
// API RESPONSE TYPES
// =============================================================================

export type UserEpisodePostResponse = UserEpisodeRow;

export type UserEpisodePatchResponse = UserEpisodeRow;

export type UserEpisodeDeleteResponse = UserEpisodeRow;

export type UserEpisodesFeed<T> = {
  [USER_SERIES_STATUS.WATCHING]: T[];
  [USER_SERIES_STATUS.PAUSED]: T[];
  [USER_SERIES_STATUS.DROPPED]: T[];
};

export type UserEpisodesFeedGetResponse = UserEpisodesFeed<
  EpisodeRow & {
    seriesName: SeriesRow["name"];
    seriesBackdropPath: SeriesRow["backdropPath"];
    status: UserSeriesStatus;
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
