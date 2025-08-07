import { FastifyReply, FastifyRequest } from 'fastify';

export interface IMiddleware {
  handle(request: FastifyRequest, reply: FastifyReply): Promise<void> | void;
}
