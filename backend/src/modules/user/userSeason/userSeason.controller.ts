import { FastifyReply, FastifyRequest } from "fastify";

import {
  UserSeasonDeleteParams,
  UserSeasonPostParams
} from "@/modules/user/userSeason/userSeason.schemas.js";
import { userSeasonService } from "@/modules/user/userSeason/userSeason.service.js";

export const userSeasonController = {
  async post(request: FastifyRequest<{ Params: UserSeasonPostParams }>, reply: FastifyReply) {
    const result = await userSeasonService.post(request.user.id, request.params);

    return reply.send(result);
  },

  async delete(request: FastifyRequest<{ Params: UserSeasonDeleteParams }>, reply: FastifyReply) {
    const result = await userSeasonService.delete(request.user.id, request.params);

    return reply.send(result);
  }
};
