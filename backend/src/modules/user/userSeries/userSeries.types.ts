import { UserSeriesStatus } from "@/generated/prisma/enums.js";

export type UserSeriesUpdate = {
  isFavorite?: boolean;
  status?: UserSeriesStatus;
  watchCount?: number;
  watchedEpisodeCount?: number;
  lastWatchedAt?: Date | null;
};
