import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

import { ErrorState } from "@/components/feedback/errorState";
import { LoadingState } from "@/components/feedback/loadingState";
import { PageContainer } from "@/components/layout/pageContainer";
import { ScrollToTop } from "@/components/layout/scrollToTop";
import { Button } from "@/components/ui/button";
import SeriesDetails from "@/features/series/components/seriesDetails";
import { SeriesOverview } from "@/features/series/components/seriesOverview";
import { useSeries } from "@/features/series/hooks/useSeries";
import { useSeriesImportPostMutation } from "@/features/series/hooks/useSeriesImportPostMutation";
import { getWatchProgress } from "@/features/user/userSeries/utils/watchProgress";
import { useSeriesState } from "@/pages/series/useSeriesState";

export default function SeriesContent() {
  const { t } = useTranslation();

  const seriesState = useSeriesState();

  const seriesQuery = useSeries(seriesState.data?.id ?? 0, seriesState.data?.id !== undefined);
  const {
    mutate: importSeries,
    error: importError,
    variables: importId
  } = useSeriesImportPostMutation();
  const tmdbId = seriesQuery.isEnabled ? undefined : seriesState.data?.tmdbId;
  const lastImportId = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (lastImportId.current === tmdbId) return;

    lastImportId.current = tmdbId;
    if (tmdbId !== undefined) {
      importSeries(tmdbId);
    }
  }, [tmdbId, importSeries]);

  if (!seriesState.success || (!seriesState.data?.tmdbId && !seriesState.data?.id)) {
    return <ErrorState error={t("errors:invalidRequest")} />;
  }

  if (tmdbId !== undefined && importId === tmdbId && importError) {
    return <ErrorState error={importError} onRetry={() => importSeries(tmdbId)} />;
  }

  if (tmdbId !== undefined || seriesQuery.isPending) {
    return <LoadingState />;
  }

  if (seriesQuery.isError) {
    return <ErrorState error={seriesQuery.error} onRetry={() => seriesQuery.refetch()} />;
  }

  const { episodes, userEpisodes, seasons, series, userSeries, seriesProviders, seriesGenres } =
    seriesQuery.data;

  const watchProgress = userSeries
    ? getWatchProgress(userSeries?.watchCount, series.numberOfEpisodes)
    : undefined;

  return (
    <>
      <ScrollToTop />
      <PageContainer className="gap-4 max-w-4xl">
        <div className="grid w-full grid-cols-2 gap-2">
          <Button
            variant={seriesState.data.view === "overview" ? "secondary" : "ghost"}
            onClick={() => seriesState.setView("overview")}
            className="text-lg font-bold"
          >
            {t("series:tabs.about").toUpperCase()}
          </Button>

          <Button
            variant={seriesState.data.view === "details" ? "secondary" : "ghost"}
            onClick={() => seriesState.setView("details")}
            className="text-lg font-bold"
          >
            {t("series:tabs.episodes").toUpperCase()}
          </Button>
        </div>

        <div className="flex flex-1 flex-col gap-8">
          {seriesState.data.view === "overview" ? (
            <SeriesOverview
              series={series}
              userSeries={userSeries}
              seriesProviders={seriesProviders}
              seriesGenres={seriesGenres}
              watchProgress={watchProgress}
            />
          ) : (
            <SeriesDetails
              id={series.id}
              episodes={episodes}
              userEpisodes={userEpisodes}
              seasons={seasons}
              backdropPath={series.backdropPath}
              defaultSeasonNumber={seriesState.data.seasonNumber}
              defaultEpisodeNumber={seriesState.data.episodeNumber}
            />
          )}
        </div>
      </PageContainer>
    </>
  );
}
