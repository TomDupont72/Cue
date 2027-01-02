import type { TFunction } from "i18next";

import type { SeriesSectionItem } from "@/features/user/userSeries/types/userSeries.types";

import { GENRE_KEY_BY_NAME } from "@/features/genre/constants/genreName";
import { USER_SERIES_STATUS } from "@/features/user/userSeries/constants/userSeriesStatus";
import {
  getSeriesRecentlyWatched,
  getSeriesTimeRemaining,
  recentValues,
  remainingValues
} from "@/features/user/userSeries/facets/seriesPeriods";
import { createFacetHelpers, mapKeys } from "@/lib/facets/defineFacet";

const { single, multiple } = createFacetHelpers<SeriesSectionItem>();

export const userSeriesFacets = {
  status: single({
    label: "series:dashboard.categories.status",
    searchParam: "statuses",
    values: Object.values(USER_SERIES_STATUS),
    getValue: (serie) => serie.status,
    getLabel: (status, t) => t(`user:series.status.${status}.section`)
  }),

  genre: multiple({
    label: "series:dashboard.categories.genre",
    searchParam: "genres",
    getValues: (serie) => serie.seriesGenres,
    getLabel: (genre, t) => t(`genre:${GENRE_KEY_BY_NAME[genre.name] ?? "UNKNOWN"}`)
  }),

  provider: multiple({
    label: "series:dashboard.categories.provider",
    searchParam: "providers",
    getValues: (serie) => serie.seriesProviders,
    getLabel: (provider) => provider.name
  }),

  recentlyWatched: single({
    label: "series:dashboard.categories.recentlyWatched",
    searchParam: "recentlyWatched",
    values: recentValues,
    getValue: getSeriesRecentlyWatched,
    getLabel: (period, t) => t(`series:dashboard.period.${period}`)
  }),

  timeRemaining: single({
    label: "series:dashboard.categories.timeRemaining",
    searchParam: "timeRemaining",
    values: remainingValues,
    getValue: getSeriesTimeRemaining,
    getLabel: (period, t) => t(`series:dashboard.timeRemaining.${period}`)
  })
};

export type SeriesFacetKey = keyof typeof userSeriesFacets;

export function getSeriesFacetLabels<Key extends SeriesFacetKey>(
  keys: readonly Key[],
  t: TFunction
) {
  return mapKeys(keys, (key) => t(userSeriesFacets[key].label));
}
