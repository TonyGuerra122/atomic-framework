import 'reflect-metadata';
import { resolve } from './decorator.resolver';
import { Constructor } from '../definitions/types';

const REPOSITORIES = new Map<string, object>();

export function Repository<T extends object>(name?: string): ClassDecorator {
  return (target) => {
    const key = name || target.name;

    if (!REPOSITORIES.has(key)) {
      const instance = resolve(target as unknown as Constructor<T>);

      REPOSITORIES.set(key, instance);
    }
  };
}

export function getRepository<T extends object>(key: string): T | null {
  const instance = REPOSITORIES.get(key);

  return (instance as T) || null;
}

export function saveRepositoryIfNotExists(
  name: string,
  instance: object,
): void {
  if (!REPOSITORIES.has(name)) {
    REPOSITORIES.set(name, instance);
  }
}
