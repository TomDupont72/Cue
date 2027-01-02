import { seriesRepository } from "@/modules/series/series.repository.js";
import { userEpisodeRepository } from "@/modules/user/userEpisode/userEpisode.repository.js";
import { getUserSeriesReconciliation } from "@/modules/user/userSeries/queries/getUserSeriesReconciliation.query.js";
import { listUserSeriesWithDetails } from "@/modules/user/userSeries/queries/listUserSeriesWithDetails.query.js";
import { userSeriesRepository } from "@/modules/user/userSeries/userSeries.repository.js";
import { getUserSeriesStatus } from "@/modules/user/userSeries/userSeries.rules.js";
import {
  UserSeriesPostBody,
  UserSeriesPostParams,
  UserSeriesGetParams,
  UserSeriesPatchParams,
  UserSeriesPatchBody,
  UserSeriesDeleteParams,
  UserSeriesReconcilePostParams
} from "@/modules/user/userSeries/userSeries.schemas.js";
import { prisma } from "@/shared/db/prisma.js";

export const userSeriesService = {
  async get(userId: string, params: UserSeriesGetParams, now = new Date()) {
    const { seriesId } = params;

    const rows = await listUserSeriesWithDetails(userId, now, seriesId);
    const userSeriesDetails = rows.map((row) => {
      const { series, ...userSeries } = row;
      const { providers, genres, ...seriesDetails } = series;

      return {
        ...userSeries,
        seriesDetails,
        seriesProviders: providers.map((provider) => provider.provider),
        seriesGenres: genres.map((genre) => genre.genre)
      };
    });

    return {
      series: userSeriesDetails
    };
  },

  async post(
    userId: string,
    params: UserSeriesPostParams,
    body: UserSeriesPostBody,
    now = new Date()
  ) {
    await seriesRepository.requireById(params.seriesId);

    return userSeriesRepository.create(userId, params.seriesId, body, now);
  },

  async patch(userId: string, params: UserSeriesPatchParams, body: UserSeriesPatchBody) {
    await userSeriesRepository.requireBySeriesId(userId, params.seriesId);

    return userSeriesRepository.update(userId, params.seriesId, body);
  },

  async delete(userId: string, params: UserSeriesDeleteParams) {
    const { seriesId } = params;

    return prisma.$transaction(async (tx) => {
      await userSeriesRepository.requireBySeriesId(userId, seriesId, tx);
      await userEpisodeRepository.deleteBySeriesId(userId, seriesId, tx);

      return userSeriesRepository.delete(userId, seriesId, tx);
    });
  },

  async postReconcile(params: UserSeriesReconcilePostParams, now = new Date()) {
    const inactiveSince = new Date(now);
    inactiveSince.setUTCDate(inactiveSince.getUTCDate() - 60);

    return prisma.$transaction(async (tx) => {
      const { seriesProgress, userSeries } = await getUserSeriesReconciliation(params.userId, tx);
      const progressBySeriesId = new Map(
        seriesProgress.map((progress) => [progress.seriesId, progress])
      );

      const updates = userSeries.flatMap((item) => {
        const progress = progressBySeriesId.get(item.seriesId);
        const watchedEpisodeCount = progress?.watchedEpisodeCount ?? 0;
        const watchCount = progress?.watchCount ?? 0;
        const calculatedStatus = getUserSeriesStatus(
          watchedEpisodeCount,
          watchCount,
          item.series.numberOfEpisodes,
          item.series.inProduction
        );
        const status =
          item.status === "DROPPED" && calculatedStatus !== "PLANNED"
            ? "DROPPED"
            : item.status === "WATCHING" &&
                calculatedStatus === "WATCHING" &&
                item.lastWatchedAt !== null &&
                item.lastWatchedAt <= inactiveSince
              ? "DROPPED"
              : calculatedStatus;
        const lastWatchedAt =
          item.status === "PAUSED" && calculatedStatus === "WATCHING"
            ? new Date(now)
            : item.lastWatchedAt;

        const hasChanged =
          item.watchedEpisodeCount !== watchedEpisodeCount ||
          item.watchCount !== watchCount ||
          (item.lastWatchedAt?.getTime() ?? null) !== (lastWatchedAt?.getTime() ?? null) ||
          item.status !== status;

        return !hasChanged
          ? []
          : [
              userSeriesRepository.update(
                item.userId,
                item.seriesId,
                { watchedEpisodeCount, watchCount, lastWatchedAt, status },
                tx
              )
            ];
      });

      await Promise.all(updates);

      return {
        updatedCount: updates.length
      };
    });
  }
};
