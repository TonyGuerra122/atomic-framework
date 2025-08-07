import 'reflect-metadata';
import { Constructor } from '../definitions/types';
import { resolve } from './decorator.resolver';
import { saveInjectableIfNoExists } from './injectable';

const ATOMICS = new Map<object, string[]>();

export function Atomic(name?: string): MethodDecorator {
  return (target, propertyKey, _) => {
    const configPrototype = target;
    const methodName = propertyKey.toString();

    if (!ATOMICS.has(configPrototype)) {
      ATOMICS.set(configPrototype, []);
    }

    ATOMICS.get(configPrototype)!.push(methodName);

    Reflect.defineMetadata(
      'atomic:name',
      name || methodName,
      target,
      propertyKey,
    );
  };
}

export function getAllAtomics(): Map<object, string[]> {
  return ATOMICS;
}

export function registerAtomics(): void {
  for (const [prototype, methods] of getAllAtomics()) {
    const clazz = prototype.constructor as Constructor;
    const instance = resolve(clazz);

    for (const method of methods) {
      const name = Reflect.getMetadata('atomic:name', prototype, method);
      const result = (instance as Record<string, Function>)[method]();
      saveInjectableIfNoExists(name, result);
    }
  }
}
