import type { UserEpisodeCreateManyInput } from "@/generated/prisma/models.js";
import type { UserEpisodeUpdate } from "@/modules/user/userEpisode/userEpisode.types.js";
import type { PrismaTx } from "@/shared/db/prisma.types.js";

import { Prisma, type UserEpisode } from "@/generated/prisma/client.js";
import { prisma } from "@/shared/db/prisma.js";
import { notFound } from "@/shared/errors/errors.helpers.js";

export const userEpisodeRepository = {
  async getByEpisodeId(userId: string, episodeId: number, db: PrismaTx = prisma) {
    return db.userEpisode.findUnique({ where: { userId_episodeId: { userId, episodeId } } });
  },

  async requireByEpisodeId(userId: string, episodeId: number, db: PrismaTx = prisma) {
    const userEpisode = await db.userEpisode.findUnique({
      where: { userId_episodeId: { userId, episodeId } }
    });

    if (!userEpisode) {
      throw notFound("USER_EPISODE_NOT_FOUND", "Episode for this user not found");
    }

    return userEpisode;
  },

  async listByEpisodeIds(userId: string, episodeIds: number[], db: PrismaTx = prisma) {
    return db.userEpisode.findMany({ where: { userId, episodeId: { in: episodeIds } } });
  },

  async listBySeriesId(userId: string, seriesId: number, db: PrismaTx = prisma) {
    return db.userEpisode.findMany({ where: { userId, episode: { seriesId } } });
  },

  async getLastWatchedAtBySeriesId(userId: string, seriesId: number, db: PrismaTx = prisma) {
    const userEpisodes = await db.userEpisode.aggregate({
      where: {
        userId,
        episode: {
          seriesId
        }
      },
      _max: {
        watchedAt: true
      }
    });

    return userEpisodes._max.watchedAt;
  },

  async create(userId: string, episodeId: number, watchedAt: Date, db: PrismaTx = prisma) {
    const [userEpisode] = await db.userEpisode.createManyAndReturn({
      data: { userId, episodeId, watchedAt },
      skipDuplicates: true
    });

    return userEpisode;
  },

  async createMany(episodes: UserEpisodeCreateManyInput[], db: PrismaTx = prisma) {
    return db.userEpisode.createManyAndReturn({
      data: episodes,
      skipDuplicates: true
    });
  },

  async update(userId: string, episodeId: number, data: UserEpisodeUpdate, db: PrismaTx = prisma) {
    return db.userEpisode.update({ where: { userId_episodeId: { userId, episodeId } }, data });
  },

  async delete(userId: string, episodeId: number, db: PrismaTx = prisma) {
    return db.userEpisode.delete({ where: { userId_episodeId: { userId, episodeId } } });
  },

  async deleteBySeriesId(userId: string, seriesId: number, db: PrismaTx = prisma) {
    return db.userEpisode.deleteMany({ where: { userId, episode: { seriesId } } });
  },

  async deleteMany(userId: string, episodeIds: number[], db: PrismaTx = prisma) {
    if (episodeIds.length === 0) {
      return [];
    }

    return db.$queryRaw<UserEpisode[]>(Prisma.sql`
      DELETE FROM "UserEpisode"
      WHERE "userId" = ${userId}
        AND "episodeId" IN (${Prisma.join(episodeIds)})
      RETURNING "userId", "episodeId", "watchedAt"
    `);
  }
};
