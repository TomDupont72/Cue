import type { UserSeriesUpdate } from "@/modules/user/userSeries/userSeries.types.js";
import type { PrismaTx } from "@/shared/db/prisma.types.js";

import { prisma } from "@/shared/db/prisma.js";
import { notFound } from "@/shared/errors/errors.helpers.js";

export const userSeriesRepository = {
  async getBySeriesId(userId: string, seriesId: number, db: PrismaTx = prisma) {
    return db.userSeries.findUnique({ where: { userId_seriesId: { userId, seriesId } } });
  },

  async requireBySeriesId(userId: string, seriesId: number, db: PrismaTx = prisma) {
    const userSeries = await db.userSeries.findUnique({
      where: { userId_seriesId: { userId, seriesId } }
    });

    if (!userSeries) {
      throw notFound("USER_SERIES_NOT_FOUND", "Series for this user not found");
    }

    return userSeries;
  },

  async update(userId: string, seriesId: number, data: UserSeriesUpdate, db: PrismaTx = prisma) {
    return db.userSeries.update({
      where: { userId_seriesId: { userId, seriesId } },
      data
    });
  },

  async create(
    userId: string,
    seriesId: number,
    data: UserSeriesUpdate,
    addedAt: Date,
    db: PrismaTx = prisma
  ) {
    return db.userSeries.upsert({
      where: { userId_seriesId: { userId, seriesId } },
      create: { userId, seriesId, ...data, addedAt },
      update: {}
    });
  },

  async delete(userId: string, seriesId: number, db: PrismaTx = prisma) {
    return db.userSeries.delete({ where: { userId_seriesId: { userId, seriesId } } });
  },

  async updateProgress(
    userId: string,
    seriesId: number,
    watchedAt: Date | null,
    watchCountDelta: number,
    watchedEpisodeCountDelta: number,
    db: PrismaTx = prisma
  ) {
    return db.userSeries.update({
      where: { userId_seriesId: { userId, seriesId } },
      data: {
        lastWatchedAt: watchedAt,
        watchCount: { increment: watchCountDelta },
        watchedEpisodeCount: { increment: watchedEpisodeCountDelta }
      }
    });
  },

  async upsertProgress(
    userId: string,
    seriesId: number,
    watchedAt: Date | null,
    watchCountDelta: number,
    watchedEpisodeCountDelta: number,
    db: PrismaTx = prisma
  ) {
    return db.userSeries.upsert({
      where: { userId_seriesId: { userId, seriesId } },
      create: {
        userId,
        seriesId,
        addedAt: watchedAt ?? new Date(),
        lastWatchedAt: watchedAt,
        watchCount: watchCountDelta,
        watchedEpisodeCount: watchedEpisodeCountDelta
      },
      update: {
        lastWatchedAt: watchedAt,
        watchCount: { increment: watchCountDelta },
        watchedEpisodeCount: { increment: watchedEpisodeCountDelta }
      }
    });
  }
};
