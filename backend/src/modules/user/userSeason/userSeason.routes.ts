import { userSeasonController } from "@/modules/user/userSeason/userSeason.controller.js";
import {
  userSeasonDeleteParamsSchema,
  userSeasonDeleteResponseSchema,
  userSeasonPostParamsSchema,
  userSeasonPostResponseSchema
} from "@/modules/user/userSeason/userSeason.schemas.js";
import { Tags } from "@/shared/enums/tags.js";
import { AppFastifyInstance } from "@/shared/types/fastify.js";

export async function userSeasonRoutes(app: AppFastifyInstance) {
  app.post("/series/:seriesId/season/:seasonId", {
    preHandler: [app.requireAuth],
    schema: {
      tags: [Tags.USER],
      params: userSeasonPostParamsSchema,
      response: {
        200: userSeasonPostResponseSchema
      }
    },
    handler: userSeasonController.post
  });

  app.delete("/series/:seriesId/season/:seasonId", {
    preHandler: [app.requireAuth],
    schema: {
      tags: [Tags.USER],
      params: userSeasonDeleteParamsSchema,
      response: {
        200: userSeasonDeleteResponseSchema
      }
    },
    handler: userSeasonController.delete
  });
}
