import type { EpisodeRow } from "@/features/episode/types/episode.types";
import type { GenreRow } from "@/features/genre/types/genre.types";
import type { ProviderRow } from "@/features/provider/types/provider.types";
import type { SeasonRow } from "@/features/season/types/season.types";
import type { UserEpisodeRow } from "@/features/user/userEpisode/types/userEpisode.types";
import type { UserSeriesRow } from "@/features/user/userSeries/types/userSeries.types";
import type { Optional } from "@/lib/types";

// =============================================================================
// DATABASE ROW TYPES
// =============================================================================

export type SeriesRow = {
  id: number;
  adult: boolean;
  backdropPath: string | null;
  firstAirDate: string | null;
  tmdbId: number;
  inProduction: boolean;
  lastAirDate: string | null;
  name: string;
  numberOfEpisodes: number;
  numberOfSeasons: number;
  originalLanguage: string;
  originalName: string;
  overview: string | null;
  popularity: number;
  posterPath: string | null;
  createdAt: string;
  updatedAt: string;
};

// =============================================================================
// API RESPONSE TYPES
// =============================================================================

export type SeriesGetResponse = {
  series: SeriesRow;
  seasons: SeasonRow[];
  episodes: EpisodeRow[];
  userSeries: UserSeriesRow | null;
  userEpisodes: UserEpisodeRow[];
  seriesProviders: ProviderRow[];
  seriesGenres: GenreRow[];
};

export type SeriesImportPostResponse = {
  series: SeriesRow;
  userSeries: UserSeriesRow | null;
};

// =============================================================================
// COMPONENT TYPES
// =============================================================================

export type SeriesCardSeries = Pick<SeriesRow, "tmdbId" | "name" | "posterPath" | "firstAirDate">;

export type SeriesDisplaySeries = Optional<
  Pick<SeriesRow, "tmdbId" | "name" | "posterPath" | "firstAirDate" | "numberOfEpisodes">,
  "numberOfEpisodes"
>;

export type SeriesDetailsEpisode = EpisodeRow;

export type SeriesDetailsUserEpisode = Pick<UserEpisodeRow, "episodeId" | "watchedAt">;

export type SeriesDetailsSeason = Pick<SeasonRow, "id" | "seasonNumber">;
