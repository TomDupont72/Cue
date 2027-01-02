import { z } from "zod";

export const userEpisodeRowSchema = z.object({
  userId: z.string(),
  episodeId: z.number().int(),
  watchedAt: z.date()
});
