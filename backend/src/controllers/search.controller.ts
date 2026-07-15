import type { FastifyRequest, FastifyReply } from 'fastify';
import { SearchNearbySchema } from '../schemas/search.schema.js';
import { MatchService } from '../services/match.service.js';
import { z } from 'zod';

const matchService = new MatchService();

export async function getNearbyMatchesHandler(
  request: FastifyRequest<{ Params: { matchId: string }; Querystring: unknown }>,
  reply: FastifyReply
) {
  try {
    // 1. Validación estricta con Zod
    const query = SearchNearbySchema.parse(request.query);
    const { matchId } = request.params;
    
    // 2. [Capa Cache Redis]: Placeholder
    
    // 3. Ejecución
    const results = await matchService.getNearbyBarsForMatch(
      matchId, query.lat, query.lng, query.radius, query.limit, query.userLat, query.userLng
    );

    return reply.code(200).send({
      success: true,
      data: results,
      meta: { limit: query.limit, radius_applied: query.radius }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return reply.code(400).send({
        success: false,
        message: 'Invalid parameters',
        details: error.issues
      });
    }
    request.log.error(error);
    return reply.code(500).send({ 
      success: false, 
      message: 'Internal server error while processing spatial query.'
    });
  }
}

export async function getUpcomingMatchesHandler(
  request: FastifyRequest,
  reply: FastifyReply
) {
  try {
    const upcoming = await matchService.getUpcomingMatches();
    return reply.code(200).send({
      success: true,
      data: upcoming
    });
  } catch (error) {
    request.log.error(error);
    return reply.code(500).send({ 
      success: false, 
      message: 'Internal server error fetching upcoming matches.'
    });
  }
}
