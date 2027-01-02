import { useSearchParams } from "react-router-dom";

import type { UserEpisodesActivityPeriod } from "@/features/user/userEpisode/constants/userEpisodesActivity";

import {
  statsConfig,
  type StatsGroupBy,
  type SeriesDataMetric
} from "@/features/user/userSeries/facets/seriesViews";
import { setUrlListParam, setUrlParams } from "@/lib/utils";
import { statsStateSchema } from "@/pages/stats/statsState.schemas";

type AreaMetric = "watchedEpisodes" | "watchedMinutes";

export function useStatsState() {
  const [searchParams, setSearchParams] = useSearchParams();

  const statsState = statsStateSchema.safeParse({
    groupBy: searchParams.get("group"),
    filters: searchParams,
    pieMetric: searchParams.get("pieMetric"),
    areaMetric: searchParams.get("areaMetric"),
    areaPeriod: searchParams.get("areaPeriod"),
    limit: searchParams.get("limit"),
    seriesIds: searchParams.getAll("seriesId")
  });

  const setGroupBy = (groupBy: StatsGroupBy) => {
    setSearchParams((currentSearchParams) =>
      setUrlParams(currentSearchParams, [
        { name: "group", value: groupBy, defaultValue: statsConfig.defaultDimension }
      ])
    );
  };

  const setPieMetric = (metric: SeriesDataMetric) => {
    setSearchParams((currentSearchParams) =>
      setUrlParams(currentSearchParams, [
        { name: "pieMetric", value: metric, defaultValue: statsConfig.defaultMetric }
      ])
    );
  };

  const setAreaMetric = (metric: AreaMetric) => {
    setSearchParams((currentSearchParams) =>
      setUrlParams(currentSearchParams, [
        { name: "areaMetric", value: metric, defaultValue: "watchedEpisodes" }
      ])
    );
  };

  const setAreaPeriod = (period: UserEpisodesActivityPeriod) => {
    setSearchParams((currentSearchParams) =>
      setUrlParams(currentSearchParams, [
        { name: "areaPeriod", value: period, defaultValue: "all" }
      ])
    );
  };

  const setLimit = (limit: number) => {
    setSearchParams((currentSearchParams) =>
      setUrlParams(currentSearchParams, [{ name: "limit", value: limit, defaultValue: 5 }])
    );
  };

  const setSeriesIds = (seriesIds: readonly number[]) => {
    setSearchParams((currentSearchParams) => {
      const nextSearchParams = new URLSearchParams(currentSearchParams);

      setUrlListParam(nextSearchParams, "seriesId", seriesIds);

      return nextSearchParams;
    });
  };

  return {
    ...statsState,
    setGroupBy,
    setPieMetric,
    setAreaMetric,
    setAreaPeriod,
    setLimit,
    setSeriesIds
  };
}
