import { Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { GenreRow } from "@/features/genre/types/genre.types";
import type { ProviderRow } from "@/features/provider/types/provider.types";
import type { SeriesRow } from "@/features/series/types/series.types";
import type { UserSeriesRow } from "@/features/user/userSeries/types/userSeries.types";

import ConfirmDialog from "@/components/layout/confirmDialog";
import { Heading } from "@/components/layout/heading";
import Picture from "@/components/layout/picture";
import { Text } from "@/components/layout/text";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { GENRE_KEY_BY_NAME } from "@/features/genre/constants/genreName";
import { ProviderCard } from "@/features/provider/components/providerCard";
import SeriesProductionBadge from "@/features/series/components/seriesProductionBadge";
import StatusBadge from "@/features/user/userSeries/components/statusBadge";
import StatusProgressBar from "@/features/user/userSeries/components/statusProgressBar";
import { useUserSeriesDeleteMutation } from "@/features/user/userSeries/hooks/useUserSeriesDeleteMutation";
import { useUserSeriesPostMutation } from "@/features/user/userSeries/hooks/useUserSeriesPostMutation";
import { getYear } from "@/lib/utils";

type SeriesOverviewProps = {
  series: SeriesRow;
  userSeries: UserSeriesRow | null;
  seriesProviders: ProviderRow[];
  seriesGenres: GenreRow[];
  isProgress?: boolean;
  watchProgress?: number;
};

export function SeriesOverview({
  series,
  userSeries,
  watchProgress,
  seriesProviders,
  seriesGenres
}: SeriesOverviewProps) {
  const { t } = useTranslation();

  const userSeriesPostMutation = useUserSeriesPostMutation();
  const userSeriesDeleteMutation = useUserSeriesDeleteMutation();

  const startYear = getYear(series.firstAirDate);
  const endYear = getYear(series.lastAirDate);

  const genreNames = seriesGenres.map((seriesGenre) => {
    return t(`genre:${GENRE_KEY_BY_NAME[seriesGenre.name] ?? "UNKNOWN"}`);
  });

  const datesString = startYear
    ? startYear === endYear
      ? startYear
      : [startYear, series.inProduction ? t("series:dates.present") : endYear].join(" - ")
    : t("series:dates.unknownDate");
  const genresString = genreNames.join(", ");
  const informations = [
    datesString,
    t("series:season", { count: series.numberOfSeasons }),
    t("series:episode", { count: series.numberOfEpisodes })
  ];
  const informationsString =
    seriesGenres.length > 0
      ? [...informations, genresString].join(" • ")
      : informations.join(" • ");

  return (
    <Card className="group overflow-hidden p-0">
      <div className="overflow-hidden bg-muted">
        <div className="w-full overflow-hidden aspect-[16/9]">
          <Picture path={series.backdropPath} size="original" />
        </div>
        {watchProgress !== undefined ? (
          <StatusProgressBar value={watchProgress ?? 0} status={userSeries?.status ?? "PLANNED"} />
        ) : null}
      </div>

      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-4">
          <div className="flex justify-between">
            <Heading level={1}>
              {series.name} ({series.originalName})
            </Heading>
            {userSeries || userSeriesDeleteMutation.isPending ? (
              <ConfirmDialog
                title={t("series:delete.series")}
                description={t("common:actions.deleteWarning")}
                confirmLabel={t("common:actions.delete")}
                variant="destructive"
                onConfirm={() => userSeriesDeleteMutation.mutateAsync({ seriesId: series.id })}
              >
                <Button variant="destructive" size="icon">
                  <Trash2 />
                </Button>
              </ConfirmDialog>
            ) : null}
          </div>
          <div className="flex flex-row gap-3">
            <SeriesProductionBadge inProduction={series.inProduction} />
            {userSeries ? <StatusBadge status={userSeries.status} /> : null}
          </div>
          <Text variant="muted">{informationsString}</Text>
        </div>
        <ScrollArea className="w-full min-w-0">
          <div className="flex w-max min-w-full flex-row justify-start gap-6">
            {seriesProviders.map((seriesProvider) => (
              <ProviderCard key={seriesProvider.name} seriesProvider={seriesProvider} />
            ))}
          </div>
        </ScrollArea>
        {series.overview !== "" ? <Text>{series.overview}</Text> : null}
      </CardContent>

      <div>
        {!userSeries && !userSeriesDeleteMutation.isPending ? (
          <Button
            variant="secondary"
            className="h-full w-full p-1 rounded-none text-lg"
            onClick={() => userSeriesPostMutation.mutate({ seriesId: series.id }, {})}
          >
            {t("series:actions.addSeries").toUpperCase()}
          </Button>
        ) : null}
      </div>
    </Card>
  );
}
