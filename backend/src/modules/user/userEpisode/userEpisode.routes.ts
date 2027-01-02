import { userEpisodeController } from "@/modules/user/userEpisode/userEpisode.controller.js";
import {
  userEpisodeDeleteParamsSchema,
  userEpisodeDeleteResponseSchema,
  userEpisodeFeedGetResponseSchema,
  userEpisodePostParamsSchema,
  userEpisodePostResponseSchema,
  userEpisodeUpcomingGetResponseSchema,
  userEpisodesActivitySchema,
  userEpisodesActivityGetParamsSchema,
  userEpisodePatchParamsSchema,
  userEpisodePatchResponseSchema,
  userEpisodePatchBodySchema
} from "@/modules/user/userEpisode/userEpisode.schemas.js";
import { Tags } from "@/shared/enums/tags.js";
import { AppFastifyInstance } from "@/shared/types/fastify.js";

export async function userEpisodeRoutes(app: AppFastifyInstance) {
  app.post("/series/:seriesId/episode/:episodeId", {
    preHandler: [app.requireAuth],
    schema: {
      tags: [Tags.USER],
      params: userEpisodePostParamsSchema,
      response: {
        200: userEpisodePostResponseSchema
      }
    },
    handler: userEpisodeController.post
  });

  app.patch("/series/:seriesId/episode/:episodeId", {
    preHandler: [app.requireAuth],
    schema: {
      tags: [Tags.USER],
      params: userEpisodePatchParamsSchema,
      body: userEpisodePatchBodySchema,
      response: {
        200: userEpisodePatchResponseSchema
      }
    },
    handler: userEpisodeController.patch
  });

  app.delete("/series/:seriesId/episode/:episodeId", {
    preHandler: [app.requireAuth],
    schema: {
      tags: [Tags.USER],
      params: userEpisodeDeleteParamsSchema,
      response: {
        200: userEpisodeDeleteResponseSchema
      }
    },
    handler: userEpisodeController.delete
  });

  app.get("/episodes/activity", {
    preHandler: [app.requireAuth],
    schema: {
      tags: [Tags.USER],
      response: {
        200: userEpisodesActivitySchema
      },
      querystring: userEpisodesActivityGetParamsSchema
    },
    handler: userEpisodeController.getActivity
  });

  app.get("/episodes/feed", {
    preHandler: [app.requireAuth],
    schema: {
      tags: [Tags.USER],
      response: {
        200: userEpisodeFeedGetResponseSchema
      }
    },
    handler: userEpisodeController.getFeed
  });

  app.get("/episodes/upcoming", {
    preHandler: [app.requireAuth],
    schema: {
      tags: [Tags.USER],
      response: {
        200: userEpisodeUpcomingGetResponseSchema
      }
    },
    handler: userEpisodeController.getUpcoming
  });
}
