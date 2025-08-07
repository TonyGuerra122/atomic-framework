import 'reflect-metadata';
import { RouteShorthandOptions } from 'fastify';

import { resolve } from './decorator.resolver';
import { Constructor } from '../definitions/types';

const CONTROLLERS: object[] = [];

export interface RouteDefinition {
  method: 'get' | 'post' | 'put' | 'delete' | 'patch';
  path: string;
  handlerName: string | symbol;
  options?: RouteShorthandOptions;
}

export function Controller(basePath?: string): ClassDecorator {
  return (target) => {
    console.log(
      `[atomic] Controller registrado: ${target.name} com basePath = "${basePath}"`,
    );
    Reflect.defineMetadata('basePath', basePath ?? '', target);
    const instance = resolve(target as unknown as Constructor<object>);
    CONTROLLERS.push(instance);
  };
}

function createRouteDecorator(method: RouteDefinition['method']) {
  return (path: string, options?: RouteShorthandOptions): MethodDecorator => {
    return (target: Object, propertyKey: string | symbol) => {
      const routes: RouteDefinition[] =
        Reflect.getMetadata('routes', target.constructor) || [];

      routes.push({
        method,
        path,
        handlerName: propertyKey,
        options,
      });

      Reflect.defineMetadata('routes', routes, target.constructor);
    };
  };
}

export const Get = createRouteDecorator('get');
export const Post = createRouteDecorator('post');
export const Put = createRouteDecorator('put');
export const Delete = createRouteDecorator('delete');
export const Patch = createRouteDecorator('patch');

export function getControllers<T = object>(): T[] {
  return CONTROLLERS as T[];
}
