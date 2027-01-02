import { FastifyReply, FastifyRequest } from "fastify";

import { userService } from "@/modules/user/user.service.js";

export const userController = {
  async getDashboardSummary(request: FastifyRequest, reply: FastifyReply) {
    const result = await userService.getDashboardSummary(request.user.id);

    return reply.send(result);
  }
};
