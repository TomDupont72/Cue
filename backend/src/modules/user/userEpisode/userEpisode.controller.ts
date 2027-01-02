import { FastifyReply, FastifyRequest } from "fastify";

import {
  UserEpisodeDeleteParams,
  UserEpisodePatchBody,
  UserEpisodePatchParams,
  UserEpisodePostParams,
  UserEpisodesActivityGetParams
} from "@/modules/user/userEpisode/userEpisode.schemas.js";
import { userEpisodeService } from "@/modules/user/userEpisode/userEpisode.service.js";

export const userEpisodeController = {
  async post(request: FastifyRequest<{ Params: UserEpisodePostParams }>, reply: FastifyReply) {
    const result = await userEpisodeService.post(request.user.id, request.params);

    return reply.send(result);
  },

  async patch(
    request: FastifyRequest<{ Params: UserEpisodePatchParams; Body: UserEpisodePatchBody }>,
    reply: FastifyReply
  ) {
    const result = await userEpisodeService.patch(request.user.id, request.params, request.body);

    return reply.send(result);
  },

  async delete(request: FastifyRequest<{ Params: UserEpisodeDeleteParams }>, reply: FastifyReply) {
    const result = await userEpisodeService.delete(request.user.id, request.params);

    return reply.send(result);
  },

  async getActivity(
    request: FastifyRequest<{ Querystring: UserEpisodesActivityGetParams }>,
    reply: FastifyReply
  ) {
    const result = await userEpisodeService.getActivity(request.user.id, request.query);

    return reply.send(result);
  },

  async getFeed(request: FastifyRequest, reply: FastifyReply) {
    const result = await userEpisodeService.getFeed(request.user.id);

    return reply.send(result);
  },

  async getUpcoming(request: FastifyRequest, reply: FastifyReply) {
    const result = await userEpisodeService.getUpcoming(request.user.id);

    return reply.send(result);
  }
};
