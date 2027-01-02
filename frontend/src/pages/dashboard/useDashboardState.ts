import { useSearchParams } from "react-router-dom";

import {
  dashboardConfig,
  type DashboardFilters,
  type DashboardGroupBy
} from "@/features/user/userSeries/facets/seriesViews";
import { setUrlParams } from "@/lib/utils";
import {
  dashboardStateSchema,
  updateUserSeriesFilters
} from "@/pages/dashboard/dashboardState.schemas";

export function useDashboardState() {
  const [searchParams, setSearchParams] = useSearchParams();

  const dashboardState = dashboardStateSchema.safeParse({
    groupBy: searchParams.get("group"),
    filters: searchParams
  });

  const setGroupBy = (groupBy: DashboardGroupBy) => {
    setSearchParams((currentSearchParams) =>
      setUrlParams(currentSearchParams, [
        { name: "group", value: groupBy, defaultValue: dashboardConfig.defaultGroup }
      ])
    );
  };

  const setFilters = (filters: DashboardFilters) => {
    setSearchParams((currentSearchParams) => updateUserSeriesFilters(currentSearchParams, filters));
  };

  return {
    ...dashboardState,
    setGroupBy,
    setFilters
  };
}
