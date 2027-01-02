import type { SeriesSectionItem } from "@/features/user/userSeries/types/userSeries.types";

const DAY = 86_400_000;
const recentPeriods = [
  ["day", DAY],
  ["week", 7 * DAY],
  ["month", 30 * DAY],
  ["months3", 91 * DAY],
  ["months6", 182 * DAY],
  ["year", 365 * DAY]
] as const;

export const recentValues = [...recentPeriods.map(([id]) => id), "other"] as const;

export function getSeriesRecentlyWatched(serie: SeriesSectionItem) {
  const elapsed = Date.now() - new Date(serie.lastWatchedAt ?? serie.addedAt).getTime();
  return recentPeriods.find(([, limit]) => elapsed <= limit)?.[0] ?? "other";
}

const HOUR = 60;
const remainingPeriods = [
  ["under2Hours", 2 * HOUR],
  ["under6Hours", 6 * HOUR],
  ["under12Hours", 12 * HOUR],
  ["underDay", 24 * HOUR]
] as const;

export const remainingValues = [...remainingPeriods.map(([id]) => id), "overDay"] as const;

export function getSeriesTimeRemaining(serie: SeriesSectionItem) {
  const minutes = serie.remainingReleasedMinutes;
  if (minutes <= 0) return null;
  return remainingPeriods.find(([, limit]) => minutes < limit)?.[0] ?? "overDay";
}
