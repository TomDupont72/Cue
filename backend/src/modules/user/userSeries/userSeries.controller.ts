import { FastifyReply, FastifyRequest } from "fastify";

import {
  UserSeriesDeleteParams,
  UserSeriesGetParams,
  UserSeriesPatchBody,
  UserSeriesPatchParams,
  UserSeriesPostBody,
  UserSeriesPostParams,
  UserSeriesReconcilePostParams
} from "@/modules/user/userSeries/userSeries.schemas.js";
import { userSeriesService } from "@/modules/user/userSeries/userSeries.service.js";

export const userSeriesController = {
  async get(request: FastifyRequest<{ Querystring: UserSeriesGetParams }>, reply: FastifyReply) {
    const result = await userSeriesService.get(request.user.id, request.query);

    return reply.send(result);
  },

  async post(
    request: FastifyRequest<{ Params: UserSeriesPostParams; Body: UserSeriesPostBody }>,
    reply: FastifyReply
  ) {
    const result = await userSeriesService.post(request.user.id, request.params, request.body);

    return reply.send(result);
  },

  async patch(
    request: FastifyRequest<{ Params: UserSeriesPatchParams; Body: UserSeriesPatchBody }>,
    reply: FastifyReply
  ) {
    const result = await userSeriesService.patch(request.user.id, request.params, request.body);

    return reply.send(result);
  },

  async delete(request: FastifyRequest<{ Params: UserSeriesDeleteParams }>, reply: FastifyReply) {
    const result = await userSeriesService.delete(request.user.id, request.params);

    return reply.send(result);
  },

  async postReconcile(
    request: FastifyRequest<{ Params: UserSeriesReconcilePostParams }>,
    reply: FastifyReply
  ) {
    const result = await userSeriesService.postReconcile(request.params);

    return reply.send(result);
  }
};
