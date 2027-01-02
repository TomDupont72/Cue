import { userController } from "@/modules/user/user.controller.js";
import { userDashboardSummaryGetResponseSchema } from "@/modules/user/user.schemas.js";
import { Tags } from "@/shared/enums/tags.js";
import { AppFastifyInstance } from "@/shared/types/fastify.js";

export async function userRoutes(app: AppFastifyInstance) {
  app.get("/dashboard/summary", {
    preHandler: [app.requireAuth],
    schema: {
      tags: [Tags.USER],
      response: {
        200: userDashboardSummaryGetResponseSchema
      }
    },
    handler: userController.getDashboardSummary
  });
}
