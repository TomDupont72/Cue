import { episodeRepository } from "@/modules/episode/episode.repository.js";
import { getEpisodeReleaseCutoff } from "@/modules/episode/episode.utils.js";
import { seriesRepository } from "@/modules/series/series.repository.js";
import { userEpisodeRepository } from "@/modules/user/userEpisode/userEpisode.repository.js";
import {
  UserSeasonDeleteParams,
  UserSeasonPostParams
} from "@/modules/user/userSeason/userSeason.schemas.js";
import { userSeriesRepository } from "@/modules/user/userSeries/userSeries.repository.js";
import { getUserSeriesStatus } from "@/modules/user/userSeries/userSeries.rules.js";
import { prisma } from "@/shared/db/prisma.js";
import { notFound } from "@/shared/errors/errors.helpers.js";

export const userSeasonService = {
  async post(userId: string, params: UserSeasonPostParams, now = new Date()) {
    const { seriesId, seasonId } = params;
    const releaseCutoff = getEpisodeReleaseCutoff(now);

    return prisma.$transaction(async (tx) => {
      const series = await seriesRepository.requireById(seriesId, tx);
      const episodes = await episodeRepository.listNotEmptyReleasedBySeasonId(
        seasonId,
        seriesId,
        releaseCutoff,
        tx
      );
      const episodeIds = episodes.map((episode) => episode.id);

      const createdUserEpisodes = await userEpisodeRepository.createMany(
        episodes.map((episode) => ({ userId, episodeId: episode.id, watchedAt: now })),
        tx
      );

      if (createdUserEpisodes.length === 0) {
        return userEpisodeRepository.listByEpisodeIds(userId, episodeIds, tx);
      }

      const regularEpisodeIds = new Set(
        episodes.filter((episode) => episode.seasonNumber !== 0).map((episode) => episode.id)
      );
      const watchCountIncrement = createdUserEpisodes.filter((episode) =>
        regularEpisodeIds.has(episode.episodeId)
      ).length;

      const userSeries = await userSeriesRepository.upsertProgress(
        userId,
        seriesId,
        now,
        watchCountIncrement,
        createdUserEpisodes.length,
        tx
      );

      const status = getUserSeriesStatus(
        userSeries.watchedEpisodeCount,
        userSeries.watchCount,
        series.numberOfEpisodes,
        series.inProduction
      );

      if (status !== userSeries.status) {
        await userSeriesRepository.update(userId, seriesId, { status }, tx);
      }

      return userEpisodeRepository.listByEpisodeIds(userId, episodeIds, tx);
    });
  },

  async delete(userId: string, params: UserSeasonDeleteParams) {
    const { seriesId, seasonId } = params;

    return prisma.$transaction(async (tx) => {
      const episodes = await episodeRepository.listNotEmptyBySeasonId(seasonId, seriesId, tx);
      const series = await seriesRepository.requireById(seriesId, tx);

      await userSeriesRepository.requireBySeriesId(userId, seriesId, tx);

      const deletedUserEpisodes = await userEpisodeRepository.deleteMany(
        userId,
        episodes.map((episode) => episode.id),
        tx
      );

      if (deletedUserEpisodes.length === 0) {
        throw notFound("USER_EPISODE_NOT_FOUND", "Episode for this user not found");
      }

      const regularEpisodeIds = new Set(
        episodes.filter((episode) => episode.seasonNumber !== 0).map((episode) => episode.id)
      );
      const watchCountDecrement = -deletedUserEpisodes.filter((episode) =>
        regularEpisodeIds.has(episode.episodeId)
      ).length;

      const lastWatchedAt = await userEpisodeRepository.getLastWatchedAtBySeriesId(
        userId,
        seriesId,
        tx
      );

      const updatedUserSeries = await userSeriesRepository.updateProgress(
        userId,
        seriesId,
        lastWatchedAt,
        watchCountDecrement,
        -deletedUserEpisodes.length,
        tx
      );

      const status = getUserSeriesStatus(
        updatedUserSeries.watchedEpisodeCount,
        updatedUserSeries.watchCount,
        series.numberOfEpisodes,
        series.inProduction
      );

      await userSeriesRepository.update(userId, seriesId, { status }, tx);

      return deletedUserEpisodes;
    });
  }
};
