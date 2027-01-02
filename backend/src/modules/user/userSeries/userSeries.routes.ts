import { userSeriesController } from "@/modules/user/userSeries/userSeries.controller.js";
import {
  userSeriesGetParamsSchema,
  userSeriesGetResponseSchema,
  userSeriesPostBodySchema,
  userSeriesPostParamsSchema,
  userSeriesPostResponseSchema,
  userSeriesPatchBodySchema,
  userSeriesPatchResponseSchema,
  userSeriesPatchParamsSchema,
  userSeriesDeleteResponseSchema,
  userSeriesDeleteParamsSchema,
  userSeriesReconcilePostParamsSchema,
  userSeriesReconcilePostResponseSchema
} from "@/modules/user/userSeries/userSeries.schemas.js";
import { Tags } from "@/shared/enums/tags.js";
import { AppFastifyInstance } from "@/shared/types/fastify.js";

export async function userSeriesRoutes(app: AppFastifyInstance) {
  app.get("/series", {
    preHandler: [app.requireAuth],
    schema: {
      tags: [Tags.USER],
      querystring: userSeriesGetParamsSchema,
      response: {
        200: userSeriesGetResponseSchema
      }
    },
    handler: userSeriesController.get
  });

  app.post("/series/:seriesId", {
    preHandler: [app.requireAuth],
    schema: {
      tags: [Tags.USER],
      params: userSeriesPostParamsSchema,
      body: userSeriesPostBodySchema,
      response: {
        200: userSeriesPostResponseSchema
      }
    },
    handler: userSeriesController.post
  });

  app.patch("/series/:seriesId", {
    preHandler: [app.requireAuth],
    schema: {
      tags: [Tags.USER],
      params: userSeriesPatchParamsSchema,
      body: userSeriesPatchBodySchema,
      response: {
        200: userSeriesPatchResponseSchema
      }
    },
    handler: userSeriesController.patch
  });

  app.delete("/series/:seriesId", {
    preHandler: [app.requireAuth],
    schema: {
      tags: [Tags.USER],
      params: userSeriesDeleteParamsSchema,
      response: {
        200: userSeriesDeleteResponseSchema
      }
    },
    handler: userSeriesController.delete
  });

  app.post("/:userId/series/reconcile", {
    preHandler: [app.requireWorker],
    schema: {
      tags: [Tags.USER],
      params: userSeriesReconcilePostParamsSchema,
      response: {
        200: userSeriesReconcilePostResponseSchema
      }
    },
    handler: userSeriesController.postReconcile
  });
}
