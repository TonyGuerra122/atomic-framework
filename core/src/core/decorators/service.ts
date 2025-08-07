import 'reflect-metadata';
import { resolve } from './decorator.resolver';
import { Constructor } from '../definitions/types';

const SERVICES = new Map<string, object>();

export function Service<T extends object>(name?: string): ClassDecorator {
  return (target) => {
    const key = name || target.name;

    if (!SERVICES.has(key)) {
      const instance = resolve(target as unknown as Constructor<T>);
      SERVICES.set(key, instance);
    }
  };
}

export function getService<T>(key: string): T | null {
  const instance = SERVICES.get(key);

  return (instance as T) || null;
}

export function saveServiceIfNotExists(name: string, instance: object): void {
  if (!SERVICES.has(name)) {
    SERVICES.set(name, instance);
  }
}

export function clearServices(): void {
  SERVICES.clear();
}
