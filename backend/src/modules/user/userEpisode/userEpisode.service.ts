import { episodeRepository } from "@/modules/episode/episode.repository.js";
import { getEpisodeReleaseCutoff } from "@/modules/episode/episode.utils.js";
import { seriesRepository } from "@/modules/series/series.repository.js";
import { listGroupedEpisodesBySeries } from "@/modules/user/userEpisode/queries/listGroupedEpisodesBySeries.query.js";
import { listUserEpisodesActivity } from "@/modules/user/userEpisode/queries/listUserEpisodesActivity.query.js";
import { listUserUpcomingEpisodes } from "@/modules/user/userEpisode/queries/listUserUpcomingEpisodes.query.js";
import { userEpisodeRepository } from "@/modules/user/userEpisode/userEpisode.repository.js";
import {
  UserEpisodePostParams,
  UserEpisodeDeleteParams,
  UserEpisodesActivityGetParams,
  UserEpisodePatchParams,
  UserEpisodePatchBody
} from "@/modules/user/userEpisode/userEpisode.schemas.js";
import { userSeriesRepository } from "@/modules/user/userSeries/userSeries.repository.js";
import { getUserSeriesStatus } from "@/modules/user/userSeries/userSeries.rules.js";
import { prisma } from "@/shared/db/prisma.js";
import { notFound } from "@/shared/errors/errors.helpers.js";

export const userEpisodeService = {
  async post(userId: string, params: UserEpisodePostParams, now = new Date()) {
    const { seriesId, episodeId } = params;
    const releaseCutoff = getEpisodeReleaseCutoff(now);

    return prisma.$transaction(async (tx) => {
      const series = await seriesRepository.requireById(seriesId, tx);

      const episode = await episodeRepository.requireReleasedById(
        episodeId,
        seriesId,
        releaseCutoff,
        tx
      );

      const createdUserEpisode = await userEpisodeRepository.create(userId, episodeId, now, tx);

      if (createdUserEpisode) {
        const watchCountIncrement = episode.seasonNumber === 0 ? 0 : 1;

        const userSeries = await userSeriesRepository.upsertProgress(
          userId,
          seriesId,
          now,
          watchCountIncrement,
          1,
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

        return createdUserEpisode;
      }

      return userEpisodeRepository.requireByEpisodeId(userId, episodeId, tx);
    });
  },

  async patch(userId: string, params: UserEpisodePatchParams, body: UserEpisodePatchBody) {
    const { seriesId, episodeId } = params;
    const { watchedAt } = body;

    return prisma.$transaction(async (tx) => {
      await userSeriesRepository.requireBySeriesId(userId, seriesId, tx);
      await userEpisodeRepository.requireByEpisodeId(userId, episodeId, tx);
      await episodeRepository.requireById(episodeId, seriesId, tx);

      const updatedEpisode = await userEpisodeRepository.update(
        userId,
        episodeId,
        { watchedAt },
        tx
      );
      const updatedLastWatchedAt = await userEpisodeRepository.getLastWatchedAtBySeriesId(
        userId,
        seriesId,
        tx
      );

      await userSeriesRepository.update(
        userId,
        seriesId,
        { lastWatchedAt: updatedLastWatchedAt },
        tx
      );

      return updatedEpisode;
    });
  },

  async delete(userId: string, params: UserEpisodeDeleteParams) {
    const { seriesId, episodeId } = params;

    return prisma.$transaction(async (tx) => {
      const episode = await episodeRepository.requireById(episodeId, seriesId, tx);
      const series = await seriesRepository.requireById(seriesId, tx);

      await userSeriesRepository.requireBySeriesId(userId, seriesId, tx);
      await userEpisodeRepository.requireByEpisodeId(userId, episodeId, tx);

      const deletedUserEpisode = await userEpisodeRepository.delete(userId, episodeId, tx);

      if (deletedUserEpisode) {
        const watchCountDecrement = episode.seasonNumber === 0 ? 0 : -1;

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
          -1,
          tx
        );

        const status = getUserSeriesStatus(
          updatedUserSeries.watchedEpisodeCount,
          updatedUserSeries.watchCount,
          series.numberOfEpisodes,
          series.inProduction
        );

        await userSeriesRepository.update(userId, seriesId, { status, lastWatchedAt }, tx);

        return deletedUserEpisode;
      }

      throw notFound("USER_EPISODE_NOT_FOUND", "Episode for this user not found");
    });
  },
  async getActivity(userId: string, params: UserEpisodesActivityGetParams) {
    const activity = await listUserEpisodesActivity(userId, params.timezone, params.seriesIds);

    return { activity };
  },

  async getFeed(userId: string, now = new Date()) {
    const episodesBySeries = await listGroupedEpisodesBySeries(
      userId,
      getEpisodeReleaseCutoff(now)
    );

    const upcommingEpisodes = [];

    for (const episodesBySerie of episodesBySeries) {
      const indexByWatchedAt: Map<number, Date> = new Map();
      const episodes = episodesBySerie.episodes;

      for (let i = 0; i < episodesBySerie.episodes.length; i++) {
        const episode = episodes[i];
        if (episode.users.length !== 0) {
          indexByWatchedAt.set(i, episode.users[0].watchedAt);
        }
      }
      const indexByWatchedAtSorted = new Map(
        [...indexByWatchedAt.entries()].sort(([, a], [, b]) => b.getTime() - a.getTime())
      );
      let maxIndex = episodesBySerie.episodes.length;

      for (const index of [...indexByWatchedAtSorted.keys(), -1]) {
        const notSeenEpisodes = episodes
          .slice(index + 1, maxIndex)
          .filter((episode) => episode.users.length === 0);
        if (notSeenEpisodes.length !== 0) {
          const { users, ...upcommingEpisode } = notSeenEpisodes[0];
          upcommingEpisodes.push({
            seriesName: episodesBySerie.name,
            seriesBackdropPath: episodesBySerie.backdropPath,
            status: episodesBySerie.users[0].status,
            ...upcommingEpisode
          });
          break;
        }
        maxIndex = index;
      }
    }

    return {
      WATCHING: upcommingEpisodes.filter(({ status }) => status === "WATCHING"),
      PAUSED: upcommingEpisodes.filter(({ status }) => status === "PAUSED"), // TODO #263: unused in frontend
      DROPPED: upcommingEpisodes.filter(({ status }) => status === "DROPPED")
    };
  },

  async getUpcoming(userId: string, now = new Date()) {
    const episodes = await listUserUpcomingEpisodes(userId, now);

    return {
      episodes
    };
  }
};
