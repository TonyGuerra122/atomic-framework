import { FastifyInstance, preHandlerHookHandler } from 'fastify';

import { IMiddleware } from '../../interfaces/middleware.interface';
import { getControllers, RouteDefinition } from '../decorators/controller';
import { getGlobalMiddlewares } from '../decorators/middleware';
import { Constructor } from '../definitions/types';
import { resolve } from '../decorators/decorator.resolver';

type HttpMethod = 'get' | 'post' | 'put' | 'delete' | 'patch';

export async function buildRoutes(app: FastifyInstance): Promise<void> {
  const globalMiddlewares = getGlobalMiddlewares();

  for (const controllerInstance of getControllers()) {
    const controllerClass = controllerInstance.constructor as Constructor;
    const basePath: string =
      Reflect.getMetadata('basePath', controllerClass) ?? '';

    const routes: RouteDefinition[] =
      Reflect.getMetadata('routes', controllerClass) || [];

    for (const route of routes) {
      const fullPath = basePath + route.path;
      const method = route.method;

      const handler = (
        controllerInstance[
          route.handlerName as keyof typeof controllerInstance
        ] as (...args: unknown[]) => unknown
      ).bind(controllerInstance);

      const preHandlers: preHandlerHookHandler[] = [];

      for (const { condition, middleware } of globalMiddlewares) {
        const instance = resolve(middleware) as IMiddleware;

        const wrapped: preHandlerHookHandler = async (req, res) => {
          await instance.handle(req, res);
        };

        if (condition.type === 'pattern') {
          const pattern = condition.value;
          let includeMatch = false;
          let excludeMatch = false;

          if (typeof pattern === 'string' || Array.isArray(pattern)) {
            includeMatch = Array.isArray(pattern)
              ? pattern.includes(fullPath)
              : new RegExp('^' + pattern.replace(/\*/g, '.*') + '$').test(
                  fullPath,
                );
          } else {
            const { include, exclude } = pattern;

            includeMatch = Array.isArray(include)
              ? include.some((p) =>
                  new RegExp('^' + p.replace(/\*/g, '.*') + '$').test(fullPath),
                )
              : new RegExp('^' + include.replace(/\*/g, '.*') + '$').test(
                  fullPath,
                );

            excludeMatch = Array.isArray(exclude)
              ? exclude.some((p) =>
                  new RegExp('^' + p.replace(/\*/g, '.*') + '$').test(fullPath),
                )
              : new RegExp(
                  '^' + (exclude || '').replace(/\*/g, '.*') + '$',
                ).test(fullPath);
          }

          if (includeMatch && !excludeMatch) {
            preHandlers.push(wrapped);
          }
        } else if (condition.type === 'watcher') {
          const { path, method: watcherMethod } = condition.value;

          if (
            fullPath === path &&
            method.toLowerCase() === watcherMethod.toLowerCase()
          ) {
            preHandlers.push(wrapped);
          }
        }
      }

      // Middlewares específicos da rota (se vierem via route.options.preHandler)
      if (route.options?.preHandler) {
        if (Array.isArray(route.options.preHandler)) {
          preHandlers.push(...route.options.preHandler);
        } else {
          preHandlers.push(route.options.preHandler);
        }
      }

      // Registra a rota no Fastify
      app.route({
        method: method.toUpperCase() as HttpMethod,
        url: fullPath,
        handler,
        ...(route.options ?? {}),
        preHandler: preHandlers.length > 0 ? preHandlers : undefined,
      });
    }
  }
}
