import type {
  SeriesGetParams,
  SeriesImportPostBody,
  SeriesReconcilePostBody
} from "@/modules/series/series.schemas.js";

import { episodeRepository } from "@/modules/episode/episode.repository.js";
import { getEpisodeReleaseCutoff } from "@/modules/episode/episode.utils.js";
import { listEpisodeCounts } from "@/modules/episode/queries/listEpisodeCounts.query.js";
import { genreRepository } from "@/modules/genre/genre.repository.js";
import { providerRepository } from "@/modules/provider/provider.repository.js";
import { seasonRepository } from "@/modules/season/season.repository.js";
import { seriesRepository } from "@/modules/series/series.repository.js";
import { syncTmdb } from "@/modules/series/series.rules.js";
import { userEpisodeRepository } from "@/modules/user/userEpisode/userEpisode.repository.js";
import { userSeriesRepository } from "@/modules/user/userSeries/userSeries.repository.js";
import { prisma } from "@/shared/db/prisma.js";

export const seriesService = {
  async get(userId: string, params: SeriesGetParams) {
    const series = await seriesRepository.requireById(params.id);
    const seasons = await seasonRepository.listBySeriesId(series.id);
    const episodes = await episodeRepository.listBySeriesId(series.id);
    const userSeries = await userSeriesRepository.getBySeriesId(userId, series.id);
    const userEpisodes = await userEpisodeRepository.listBySeriesId(userId, series.id);
    const seriesProviders = await providerRepository.listBySeriesId(series.id);
    const seriesGenres = await genreRepository.listBySeriesId(series.id);

    return { series, seasons, episodes, userSeries, userEpisodes, seriesProviders, seriesGenres };
  },

  async postImport(userId: string | null, body: SeriesImportPostBody, forceSync = false) {
    const existingSeries = await seriesRepository.getByTmdbId(body.tmdbId);
    const series = existingSeries && !forceSync ? existingSeries : await syncTmdb(body.tmdbId);
    const userSeries = userId ? await userSeriesRepository.getBySeriesId(userId, series.id) : null;

    return { series, userSeries };
  },

  async postReconcile(body: SeriesReconcilePostBody, now = new Date()) {
    const tmdbIds = [...new Set(body.tmdbIds)];
    const releaseCutoff = getEpisodeReleaseCutoff(now);

    if (tmdbIds.length === 0) {
      return { updatedCount: 0 };
    }

    const updatedCount = await prisma.$transaction(async (tx) => {
      const series = await seriesRepository.listByTmdbIds(tmdbIds, tx);
      const seriesIds = series.map((serie) => serie.id);

      const episodeCounts = await listEpisodeCounts(seriesIds, releaseCutoff, tx);
      const episodeCountBySeriesId = new Map(
        episodeCounts.map((item) => [item.seriesId, item._count])
      );
      const updates = series.flatMap((serie) => {
        const numberOfEpisodes = episodeCountBySeriesId.get(serie.id) ?? 0;

        return serie.numberOfEpisodes === numberOfEpisodes
          ? []
          : [seriesRepository.update(serie.id, { numberOfEpisodes }, tx)];
      });

      await Promise.all(updates);

      return updates.length;
    });

    return { updatedCount };
  }
};
