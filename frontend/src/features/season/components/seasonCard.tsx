import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { SeasonCardEpisode, SeasonCardSeason } from "@/features/season/types/season.types";

import ConfirmDialog from "@/components/layout/confirmDialog";
import { Heading } from "@/components/layout/heading";
import { RoundedCheckbox } from "@/components/layout/roundedCheckbox";
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import EpisodeCard from "@/features/episode/components/episodeCard";
import { isEpisodeReleased } from "@/features/episode/utils/episodeRelease";
import { useUserSeasonDeleteMutation } from "@/features/user/userSeason/hooks/useUserSeasonDeleteMutation";
import { useUserSeasonPostMutation } from "@/features/user/userSeason/hooks/useUserSeasonPostMutation";

type SeasonCardProps = {
  seriesId: number;
  season: SeasonCardSeason;
  backdropPath: string | null;
  episodes: SeasonCardEpisode[];
};

export default function SeasonCard({ seriesId, season, backdropPath, episodes }: SeasonCardProps) {
  const { t } = useTranslation();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const now = new Date();
  const releasedEpisodes = episodes.filter((episode) => isEpisodeReleased(episode.airDate, now));
  const watchedCount = releasedEpisodes.filter((episode) => episode.watchedAt).length;

  const userSeasonPostMutation = useUserSeasonPostMutation();
  const userSeasonDeleteMutation = useUserSeasonDeleteMutation();
  const params = { seriesId, seasonId: season.id };

  function handleCheckedChange(checked: boolean) {
    if (checked) {
      userSeasonPostMutation.mutate(params);
    } else {
      setConfirmOpen(true);
    }
  }

  if (episodes.length === 0) {
    return null;
  }

  return (
    <AccordionItem value={season.seasonNumber} className="border-none">
      <div className="relative my-3">
        <AccordionTrigger
          variant="card"
          left={
            <Heading level={2}>
              {season.seasonNumber !== 0
                ? t("series:seasonNumber", { number: season.seasonNumber })
                : t("series:specialEpisodes")}
            </Heading>
          }
          right={
            <div className="flex items-center ml-auto gap-4">
              <p>
                {watchedCount}/{releasedEpisodes.length}
              </p>
            </div>
          }
        />
        <RoundedCheckbox
          checked={releasedEpisodes.length > 0 && watchedCount === releasedEpisodes.length}
          onChange={handleCheckedChange}
          disabled={
            releasedEpisodes.length === 0 ||
            userSeasonPostMutation.isPending ||
            userSeasonDeleteMutation.isPending
          }
          absolute="right-center"
        />
      </div>

      <AccordionContent className="flex flex-col gap-4">
        {episodes.map((episode) => (
          <EpisodeCard
            key={episode.id}
            series={{ id: seriesId, backdropPath }}
            episode={episode}
            isWatched={episode.watchedAt !== null}
            watchedAt={episode.watchedAt}
          />
        ))}
      </AccordionContent>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={
          season.seasonNumber === 0
            ? t("episode:delete.specials")
            : t("episode:delete.season", { number: season.seasonNumber })
        }
        description={t("common:actions.deleteWarning")}
        confirmLabel={t("common:actions.delete")}
        variant="destructive"
        onConfirm={() => userSeasonDeleteMutation.mutateAsync(params)}
      />
    </AccordionItem>
  );
}
