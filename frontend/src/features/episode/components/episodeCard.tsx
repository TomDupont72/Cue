import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { EpisodeCardEpisode, EpisodeCardSeries } from "@/features/episode/types/episode.types";

import ConfirmDialog from "@/components/layout/confirmDialog";
import { Heading } from "@/components/layout/heading";
import Picture from "@/components/layout/picture";
import { RoundedCheckbox } from "@/components/layout/roundedCheckbox";
import { Text } from "@/components/layout/text";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import EpisodeCardDetails from "@/features/episode/components/episodeCardDetails";
import { getEpisodeReleaseDayDifference } from "@/features/episode/utils/episodeRelease";
import { SeriesLinkBadge } from "@/features/series/components/seriesLinkBadge";
import { useUserEpisodeDeleteMutation } from "@/features/user/userEpisode/hooks/useUserEpisodeDeleteMutation";
import { useUserEpisodePostMutation } from "@/features/user/userEpisode/hooks/useUserEpisodePostMutation";
import { cn } from "@/lib/utils";

type EpisodeCardProps = {
  series: EpisodeCardSeries;
  episode: EpisodeCardEpisode;
  isWatched: boolean;
  watchedAt?: string | null;
  displayName?: boolean;
  displayEpisodeRedirection?: boolean;
};

export default function EpisodeCard({
  series,
  episode,
  isWatched,
  watchedAt,
  displayName = false,
  displayEpisodeRedirection = false
}: EpisodeCardProps) {
  const { t } = useTranslation();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const userEpisodePostMutation = useUserEpisodePostMutation();
  const userEpisodeDeleteMutation = useUserEpisodeDeleteMutation();
  const params = { seriesId: series.id, episodeId: episode.id };

  const remainingDays = getEpisodeReleaseDayDifference(episode.airDate);
  const path = episode.stillPath ?? series.backdropPath;

  function handleCheckedChange(checked: boolean) {
    if (checked) {
      userEpisodePostMutation.mutate(params);
    } else {
      setConfirmOpen(true);
    }
  }

  return (
    <Dialog>
      <div
        id={`${episode.seasonNumber}-${episode.episodeNumber}`}
        className="group relative rounded-xl transition-transform hover:-translate-y-1 hover:shadow-md scroll-mt-10"
      >
        <Card className="flex h-24 flex-row overflow-hidden p-0">
          <div className="w-24 shrink-0 overflow-hidden rounded-xl bg-muted">
            <Picture path={path} hover />
          </div>

          <CardContent
            className={cn(
              "flex min-w-0 flex-1 flex-col justify-center",
              remainingDays === null || remainingDays > 0 ? "mr-28" : "mr-16"
            )}
          >
            {displayName && series.name ? (
              <SeriesLinkBadge
                seriesId={series.id}
                name={series.name}
                className="relative z-20 mb-1"
              />
            ) : null}
            {episode.seasonNumber !== 0 ? (
              <>
                <Heading level={2} className="truncate">
                  {t("episode:shortNumber", {
                    season: episode.seasonNumber,
                    episode: episode.episodeNumber
                  })}
                </Heading>

                <Text variant="small" className="truncate">
                  {episode.name}
                </Text>
              </>
            ) : (
              <>
                <Text className="truncate">{episode.name}</Text>
                <Badge>{t("episode:special")}</Badge>
              </>
            )}
          </CardContent>
        </Card>

        <DialogTrigger
          type="button"
          aria-label={t("episode:openDetails", { name: episode.name })}
          className={cn(
            "absolute inset-0 z-10 cursor-pointer rounded-xl border-0 bg-transparent p-0",
            "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          )}
        />

        {remainingDays === null ? (
          <Heading
            level={2}
            absolute="right-center"
            full={false}
            className="pointer-events-none z-20"
          >
            {t("episode:incoming")}
          </Heading>
        ) : remainingDays > 0 ? (
          <Heading
            level={2}
            absolute="right-center"
            full={false}
            className="pointer-events-none z-20"
          >
            {t("episode:day", { count: remainingDays })}
          </Heading>
        ) : (
          <RoundedCheckbox
            checked={isWatched}
            onChange={handleCheckedChange}
            disabled={userEpisodePostMutation.isPending || userEpisodeDeleteMutation.isPending}
            absolute="right-center"
            className="z-20"
          />
        )}
      </div>

      <DialogContent className="max-w-2xl overflow-hidden p-0">
        <EpisodeCardDetails
          episode={episode}
          series={series}
          isWatched={isWatched}
          onCheckedChange={handleCheckedChange}
          isPending={userEpisodePostMutation.isPending || userEpisodeDeleteMutation.isPending}
          remainingDays={remainingDays}
          watchedAt={watchedAt}
          displayName={displayName}
          displayEpisodeRedirection={displayEpisodeRedirection}
        />
      </DialogContent>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t("episode:delete.episode")}
        description={t("common:actions.deleteWarning")}
        confirmLabel={t("common:actions.delete")}
        variant="destructive"
        onConfirm={() => userEpisodeDeleteMutation.mutateAsync(params)}
      />
    </Dialog>
  );
}
