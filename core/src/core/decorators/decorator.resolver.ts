import 'reflect-metadata';
import { Constructor } from '../definitions/types';
import { getInjectable, saveInjectableIfNoExists } from './injectable';
import { getRepository, saveRepositoryIfNotExists } from './repository';
import { getService, saveServiceIfNotExists } from './service';

export function resolve<T>(target: Constructor<T>): T {
  const paramTypes: Constructor[] =
    Reflect.getMetadata('design:paramtypes', target) || [];

  const injectTokens: Map<number, string> =
    Reflect.getOwnMetadata('inject:tokens', target.prototype) || new Map();

  const dependencies = paramTypes.map((param, index) => {
    const token = injectTokens.get(index);
    const name = token || param.name;

    const instance =
      getService(name) || getRepository(name) || getInjectable(name);

    if (instance) return instance;

    const newInstance = resolve(param);

    saveServiceIfNotExists(name, newInstance);
    saveRepositoryIfNotExists(name, newInstance);
    saveInjectableIfNoExists(name, newInstance);

    return newInstance;
  });

  return new target(...dependencies) as T;
}
