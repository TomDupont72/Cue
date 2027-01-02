import { useTranslation } from "react-i18next";

import type { FacetOptions } from "@/lib/facets/facet.types";

import FilterDrawer from "@/components/layout/filterDrawer";
import GroupDropdownMenu from "@/components/layout/groupDropdownMenu";
import {
  dashboardConfig,
  type DashboardFilterKey,
  type DashboardFilters,
  type DashboardGroupBy
} from "@/features/user/userSeries/facets/seriesViews";
import { getSeriesFacetLabels } from "@/features/user/userSeries/facets/userSeriesFacets";

type UserSeriesToolbarProps = {
  groupBy: DashboardGroupBy;
  filters: DashboardFilters;
  filterOptions: FacetOptions<DashboardFilterKey>;
  onGroupByChange: (groupBy: DashboardGroupBy) => void;
  onFiltersChange: (filters: DashboardFilters) => void;
};

export function UserSeriesToolbar({
  groupBy,
  filters,
  filterOptions,
  onGroupByChange,
  onFiltersChange
}: UserSeriesToolbarProps) {
  const { t } = useTranslation();
  const groupCategoryNames = getSeriesFacetLabels(dashboardConfig.groups, t);
  const filterCategoryNames = getSeriesFacetLabels(dashboardConfig.filters, t);

  return (
    <div className="flex flex-row gap-4">
      <GroupDropdownMenu
        categories={groupCategoryNames}
        category={groupCategoryNames[groupBy]}
        onCategoryChange={onGroupByChange}
      />

      <FilterDrawer
        labels={filterCategoryNames}
        options={filterOptions}
        value={filters}
        onApply={onFiltersChange}
        title={t("common:actions.filterMySeries")}
      />
    </div>
  );
}
