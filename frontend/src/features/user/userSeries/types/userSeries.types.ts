import type { GenreRow } from "@/features/genre/types/genre.types";
import type { ProviderRow } from "@/features/provider/types/provider.types";
import type { SeriesRow } from "@/features/series/types/series.types";
import type { UserSeriesStatus } from "@/features/user/userSeries/constants/userSeriesStatus";

// =============================================================================
// DATABASE ROW TYPES
// =============================================================================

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

// =============================================================================
// COMPONENT TYPES
// =============================================================================

export type SeriesSectionItem = UserSeriesGetResponse["series"][number];
