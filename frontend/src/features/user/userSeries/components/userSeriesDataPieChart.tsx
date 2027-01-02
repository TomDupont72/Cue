import { useTranslation } from "react-i18next";
import { Pie, PieChart } from "recharts";

import type { UserSeriesGetResponse } from "@/features/user/userSeries/types/userSeries.types";

import GroupDropdownMenu from "@/components/layout/groupDropdownMenu";
import { Heading } from "@/components/layout/heading";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig
} from "@/components/ui/chart";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText
} from "@/components/ui/input-group";
import {
  statsConfig,
  type SeriesDataMetric,
  type StatsGroupBy,
  type StatsFilters
} from "@/features/user/userSeries/facets/seriesViews";
import { getSeriesFacetLabels } from "@/features/user/userSeries/facets/userSeriesFacets";
import { useSeriesDistribution } from "@/features/user/userSeries/hooks/useSeriesDistribution";
import { durationToString } from "@/features/user/utils/dates";
import { mapKeys } from "@/lib/facets/defineFacet";

const metricLabels = {
  count: "common:labels.total",
  watchedMinutes: "user:stats.watchTime"
};

type UserSeriesDataPieChartProps = {
  series: UserSeriesGetResponse["series"];
  groupBy: StatsGroupBy;
  filters: StatsFilters;
  metric: SeriesDataMetric;
  limit: number;
  onGroupByChange: (groupBy: StatsGroupBy) => void;
  onMetricChange: (metric: SeriesDataMetric) => void;
  onLimitChange: (limit: number) => void;
};

export default function UserSeriesDataPieChart({
  series,
  groupBy,
  filters,
  metric,
  limit,
  onGroupByChange,
  onMetricChange,
  onLimitChange
}: UserSeriesDataPieChartProps) {
  const { t } = useTranslation();

  const categoryNames = getSeriesFacetLabels(statsConfig.dimensions, t);
  const metricNames = mapKeys(statsConfig.metrics, (key) => t(metricLabels[key]));
  const distribution = useSeriesDistribution({
    series,
    dimension: groupBy,
    filters,
    metric,
    limit
  });

  const chartData = distribution.map((data) => ({
    ...data,
    fill: `var(--color-${data.id})`
  }));

  const chartConfig = Object.fromEntries(
    chartData.map((data, index) => [
      data.id,
      {
        label: data.label,
        color: `oklch(${0.25 + 0.75 * (index / (chartData.length - 1))} 0 0)`
      }
    ])
  ) as ChartConfig;

  return (
    <Card className="h-full">
      <CardHeader className="flex w-full flex-col gap-4">
        <Heading full={false} className="uppercase">
          {t("user:stats.group_distribution")}
        </Heading>
        <div className="flex w-full min-w-0 flex-wrap items-center justify-start gap-2">
          <GroupDropdownMenu
            categories={categoryNames}
            category={categoryNames[groupBy]}
            onCategoryChange={onGroupByChange}
          />
          <GroupDropdownMenu
            categories={metricNames}
            category={metricNames[metric]}
            onCategoryChange={onMetricChange}
          />
          <InputGroup className="h-9 w-22 p-2 bg-muted/70">
            <InputGroupAddon>
              <InputGroupText>{t("common:labels.top")}</InputGroupText>
            </InputGroupAddon>

            <InputGroupInput
              type="number"
              min={1}
              step={1}
              value={limit}
              className="w-12 flex-none text-center"
              onChange={(event) =>
                onLimitChange(
                  Number.isInteger(event.target.valueAsNumber) && event.target.valueAsNumber >= 1
                    ? event.target.valueAsNumber
                    : limit
                )
              }
            />
          </InputGroup>
        </div>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-2 min-h-100"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  hideLabel
                  valueFormatter={
                    metric === "watchedMinutes"
                      ? (value) => durationToString(Number(value), t)
                      : undefined
                  }
                />
              }
            />
            <Pie data={chartData} dataKey={metric} nameKey="id" />
            <ChartLegend content={<ChartLegendContent nameKey="id" className="flex flex-wrap" />} />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
