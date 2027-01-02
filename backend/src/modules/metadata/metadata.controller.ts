import type { FastifyReply, FastifyRequest } from "fastify";

import type {
  MetadataSeriesChangesGet,
  MetadataSeriesSearchGet
} from "@/modules/metadata/metadata.schemas.js";

import { metadataService } from "@/modules/metadata/metadata.service.js";

export const metadataController = {
  async getSeriesSearch(
    request: FastifyRequest<{ Querystring: MetadataSeriesSearchGet }>,
    reply: FastifyReply
  ) {
    const results = await metadataService.getSeriesSearch(request.query);

    return reply.send(results);
  },

  async getSeriesChanges(
    request: FastifyRequest<{ Querystring: MetadataSeriesChangesGet }>,
    reply: FastifyReply
  ) {
    const results = await metadataService.getSeriesChanges(request.query);

    return reply.send(results);
  }
};
