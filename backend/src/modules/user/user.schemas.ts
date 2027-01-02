import z from "zod";

// =============================================================================
// API RESPONSE SCHEMAS
// =============================================================================

export const userDashboardSummaryGetResponseSchema = z.object({
  totalWatchedMinutes: z.number().int().nonnegative(),
  totalWatchedEpisodes: z.number().int().nonnegative(),
  totalWatchedSeries: z.number().int().nonnegative()
});
