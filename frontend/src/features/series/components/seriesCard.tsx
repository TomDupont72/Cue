import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import type { SeriesCardSeries } from "@/features/series/types/series.types";
import type { UserSeriesStatus } from "@/features/user/userSeries/constants/userSeriesStatus";

import Picture from "@/components/layout/picture";
import { Text } from "@/components/layout/text";
import { Card, CardContent } from "@/components/ui/card";
import StatusProgressBar from "@/features/user/userSeries/components/statusProgressBar";
import { getYear } from "@/lib/utils";

type SeriesCardProps = {
  series: SeriesCardSeries;
  seriesId?: number;
  progress?: {
    status: UserSeriesStatus;
    value: number;
  };
};

export function SeriesCard({ series, seriesId, progress }: SeriesCardProps) {
  const { t } = useTranslation();

  const year = getYear(series.firstAirDate);
  const isImported = seriesId !== undefined;
  const destination = isImported ? `/series?id=${seriesId}` : "/series";
  const navigationState = isImported ? undefined : { tmdbId: series.tmdbId };

  return (
    <Link
      to={destination}
      state={navigationState}
      className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="group overflow-hidden p-0 transition-transform hover:-translate-y-1 hover:shadow-md">
        <div className="overflow-hidden rounded-xl bg-muted">
          <div className="aspect-[2/3]">
            <Picture path={series.posterPath} hover />
          </div>

          {progress ? (
            <StatusProgressBar value={progress.value ?? 0} status={progress.status ?? "PLANNED"} />
          ) : null}
        </div>

        <CardContent className="flex flex-col gap-1 p-3">
          <Text className="truncate">{series.name}</Text>

          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            {year ? <span>{year}</span> : <span>{t("common:date.unknown")}</span>}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
