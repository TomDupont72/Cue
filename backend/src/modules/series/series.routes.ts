import { seriesController } from "@/modules/series/series.controller.js";
import {
  seriesGetResponseSchema,
  seriesGetParamsSchema,
  seriesImportPostResponseSchema,
  seriesImportPostBodySchema,
  seriesReconcilePostBodySchema,
  seriesReconcilePostResponseSchema
} from "@/modules/series/series.schemas.js";
import { Tags } from "@/shared/enums/tags.js";
import { AppFastifyInstance } from "@/shared/types/fastify.js";

export async function seriesRoutes(app: AppFastifyInstance) {
  app.get("/:id", {
    preHandler: [app.requireAuth],
    schema: {
      tags: [Tags.SERIES],
      params: seriesGetParamsSchema,
      response: {
        200: seriesGetResponseSchema
      }
    },
    handler: seriesController.get
  });

  app.post("/import", {
    preHandler: app.auth([app.requireAuth, app.requireWorker], { relation: "or" }),
    schema: {
      tags: [Tags.SERIES],
      body: seriesImportPostBodySchema,
      response: {
        200: seriesImportPostResponseSchema
      }
    },
    handler: seriesController.postImport
  });

  app.post("/reconcile", {
    preHandler: [app.requireWorker],
    schema: {
      tags: [Tags.SERIES],
      body: seriesReconcilePostBodySchema,
      response: {
        200: seriesReconcilePostResponseSchema
      }
    },
    handler: seriesController.postReconcile
  });
}
