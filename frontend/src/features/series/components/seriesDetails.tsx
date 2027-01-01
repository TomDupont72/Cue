import { useEffect } from "react";

import type { SeasonCardEpisode } from "@/features/season/types/season.types";
import type {
  SeriesDetailsEpisode,
  SeriesDetailsSeason,
  SeriesDetailsUserEpisode
} from "@/features/series/types/series.types";

import ContentColumn from "@/components/layout/contentColumn";
import { Accordion } from "@/components/ui/accordion";
import SeasonCard from "@/features/season/components/seasonCard";

type SeriesDetailsProps = {
  id: number;
  episodes: SeriesDetailsEpisode[];
  userEpisodes: SeriesDetailsUserEpisode[];
  seasons: SeriesDetailsSeason[];
  backdropPath: string | null;
  defaultEpisodeNumber: number | null;
  defaultSeasonNumber: number | null;
};

export default function SeriesDetails({
  id,
  episodes,
  userEpisodes,
  seasons,
  backdropPath,
  defaultEpisodeNumber,
  defaultSeasonNumber
}: SeriesDetailsProps) {
  const enrichedEpisodes = episodes.map((episode) => ({
    ...episode,
    watchedAt:
      userEpisodes.find((userEpisode) => userEpisode.episodeId === episode.id)?.watchedAt ?? null
  }));
  const sortedEpisodes = [...enrichedEpisodes].sort((a, b) => a.episodeNumber - b.episodeNumber);

  const episodesBySeason = sortedEpisodes.reduce<Record<number, SeasonCardEpisode[]>>(
    (acc, episode) => {
      acc[episode.seasonNumber] ??= [];
      acc[episode.seasonNumber].push(episode);

      return acc;
    },
    {}
  );

  const sortedSeasons = [...seasons].sort((a, b) => {
    if (a.seasonNumber === 0) return 1;
    if (b.seasonNumber === 0) return -1;

    return a.seasonNumber - b.seasonNumber;
  });

  useEffect(() => {
    if (defaultSeasonNumber === null || defaultEpisodeNumber === null) return;

    requestAnimationFrame(() => {
      document
        .getElementById(`${defaultSeasonNumber}-${defaultEpisodeNumber}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [defaultSeasonNumber, defaultEpisodeNumber]);

  return (
    <ContentColumn>
      <Accordion multiple defaultValue={defaultSeasonNumber ? [defaultSeasonNumber] : undefined}>
        {sortedSeasons.map((season) => (
          <SeasonCard
            key={season.id}
            seriesId={id}
            season={season}
            backdropPath={backdropPath}
            episodes={episodesBySeason[season.seasonNumber] ?? []}
          />
        ))}
      </Accordion>
    </ContentColumn>
  );
}
