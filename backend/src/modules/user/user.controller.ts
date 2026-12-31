import { FastifyReply, FastifyRequest } from "fastify";

import {
  UserEpisodeDeleteParams,
  UserEpisodePatchBody,
  UserEpisodePatchParams,
  UserEpisodePostParams,
  UserEpisodesActivityGetParams,
  UserSeasonDeleteParams,
  UserSeasonPostParams,
  UserSeriesDeleteParams,
  UserSeriesGetParams,
  UserSeriesPatchBody,
  UserSeriesPatchParams,
  UserSeriesPostBody,
  UserSeriesPostParams,
  UserSeriesReconcilePostParams
} from "@/modules/user/user.schemas.js";
import { userService } from "@/modules/user/user.service.js";

export const userSeriesController = {
  async get(request: FastifyRequest<{ Querystring: UserSeriesGetParams }>, reply: FastifyReply) {
    const result = await userService.seriesGet(request.user.id, request.query);

    return reply.send(result);
  },

  async post(
    request: FastifyRequest<{ Params: UserSeriesPostParams; Body: UserSeriesPostBody }>,
    reply: FastifyReply
  ) {
    const result = await userService.seriesPost(request.user.id, request.params, request.body);

    return reply.send(result);
  },

  async patch(
    request: FastifyRequest<{ Params: UserSeriesPatchParams; Body: UserSeriesPatchBody }>,
    reply: FastifyReply
  ) {
    const result = await userService.seriesPatch(request.user.id, request.params, request.body);

    return reply.send(result);
  },

  async delete(request: FastifyRequest<{ Params: UserSeriesDeleteParams }>, reply: FastifyReply) {
    const result = await userService.seriesDelete(request.user.id, request.params);

    return reply.send(result);
  }
};

export const userEpisodeController = {
  async post(request: FastifyRequest<{ Params: UserEpisodePostParams }>, reply: FastifyReply) {
    const result = await userService.episodePost(request.user.id, request.params);

    return reply.send(result);
  },

  async patch(
    request: FastifyRequest<{ Params: UserEpisodePatchParams; Body: UserEpisodePatchBody }>,
    reply: FastifyReply
  ) {
    const result = await userService.episodePatch(request.user.id, request.params, request.body);

    return reply.send(result);
  },

  async delete(request: FastifyRequest<{ Params: UserEpisodeDeleteParams }>, reply: FastifyReply) {
    const result = await userService.episodeDelete(request.user.id, request.params);

    return reply.send(result);
  }
};

export const userSeasonController = {
  async post(request: FastifyRequest<{ Params: UserSeasonPostParams }>, reply: FastifyReply) {
    const result = await userService.seasonPost(request.user.id, request.params);

    return reply.send(result);
  },

  async delete(request: FastifyRequest<{ Params: UserSeasonDeleteParams }>, reply: FastifyReply) {
    const result = await userService.seasonDelete(request.user.id, request.params);

    return reply.send(result);
  }
};

export const userDashboardSummaryController = {
  async get(request: FastifyRequest, reply: FastifyReply) {
    const result = await userService.dashboardSummaryGet(request.user.id);

    return reply.send(result);
  }
};

export const userSeriesReconcileController = {
  async post(
    request: FastifyRequest<{ Params: UserSeriesReconcilePostParams }>,
    reply: FastifyReply
  ) {
    const result = await userService.seriesReconcilePost(request.params);

    return reply.send(result);
  }
};

export const userEpisodesActivityController = {
  async get(
    request: FastifyRequest<{ Querystring: UserEpisodesActivityGetParams }>,
    reply: FastifyReply
  ) {
    const result = await userService.episodesActivityGet(request.user.id, request.query);

    return reply.send(result);
  }
};

export const userEpisodeFeedController = {
  async get(request: FastifyRequest, reply: FastifyReply) {
    const result = await userService.episodeFeedGet(request.user.id);

    return reply.send(result);
  }
};

export const userEpisodeUpcomingController = {
  async get(request: FastifyRequest, reply: FastifyReply) {
    const result = await userService.episodeUpcomingGet(request.user.id);

    return reply.send(result);
  }
};
