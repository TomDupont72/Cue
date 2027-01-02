import { useTranslation } from "react-i18next";

import type { UserSeriesGetResponse } from "@/features/user/userSeries/types/userSeries.types";

import { Heading } from "@/components/layout/heading";
import { PageSection } from "@/components/layout/pageSection";
import { UserSeriesSection } from "@/features/user/userSeries/components/userSeriesSection";
import { UserSeriesToolbar } from "@/features/user/userSeries/components/userSeriesToolbar";
import {
  dashboardConfig,
  type DashboardFilters,
  type DashboardGroupBy
} from "@/features/user/userSeries/facets/seriesViews";
import { useSeriesFilters } from "@/features/user/userSeries/hooks/useSeriesFilters";
import { useSeriesGroups } from "@/features/user/userSeries/hooks/useSeriesGroups";

type UserSeriesLibraryProps = {
  series: UserSeriesGetResponse["series"];
  groupBy: DashboardGroupBy;
  filters: DashboardFilters;
  onGroupByChange: (groupBy: DashboardGroupBy) => void;
  onFiltersChange: (filters: DashboardFilters) => void;
};

export function UserSeriesLibrary({
  series,
  groupBy,
  filters,
  onGroupByChange,
  onFiltersChange
}: UserSeriesLibraryProps) {
  const { t } = useTranslation();

  const { filteredSeries, filterOptions } = useSeriesFilters({
    series,
    filters,
    facets: dashboardConfig.filters
  });
  const displayedGroups = useSeriesGroups({ series: filteredSeries, groupBy });

  return (
    <PageSection>
      <div className="flex w-full flex-col items-start gap-4 sm:flex-row sm:items-center">
        <Heading level={1} full={false} className="uppercase">
          {t("user:series.mySeries")}
        </Heading>

        <UserSeriesToolbar
          groupBy={groupBy}
          filters={filters}
          filterOptions={filterOptions}
          onGroupByChange={onGroupByChange}
          onFiltersChange={onFiltersChange}
        />
      </div>

      <div className="flex w-full flex-col gap-4">
        {displayedGroups.map((group) => (
          <div key={`${groupBy}-${group.value}`}>
            <UserSeriesSection series={group.series} category={group.label} />
          </div>
        ))}
      </div>
    </PageSection>
  );
}
