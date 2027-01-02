import { getUserDashboardSummary } from "@/modules/user/queries/getUserDashboardSummary.query.js";

export const userService = {
  async getDashboardSummary(userId: string) {
    const { episodesSummary, seriesSummary } = await getUserDashboardSummary(userId);

    return {
      totalWatchedMinutes: episodesSummary._sum.runtime ?? 0,
      totalWatchedEpisodes: episodesSummary._count,
      totalWatchedSeries: seriesSummary._count
    };
  }
};
