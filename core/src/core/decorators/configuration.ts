import 'reflect-metadata';
import { resolve } from './decorator.resolver';
import { Constructor } from '../definitions/types';
import { getAllAtomics } from './atomic';
import { saveInjectableIfNoExists } from './injectable';

export function Configuration(): ClassDecorator {
  return (target) => {
    const configInstance = resolve(target as unknown as Constructor);
    const atomics = getAllAtomics();

    const instanceWithMethods = configInstance as Record<
      string,
      (...args: unknown[]) => unknown
    >;

    for (const [targetPrototype, methodNames] of atomics) {
      if (Object.getPrototypeOf(configInstance) !== targetPrototype) continue;

      for (const methodName of methodNames) {
        const method = instanceWithMethods[methodName]?.bind(configInstance);

        if (!method) continue;

        const result = method();

        const atomicName =
          Reflect.getMetadata('atomic:name', targetPrototype, methodName) ||
          methodName;

        if (result !== undefined && result !== null) {
          saveInjectableIfNoExists(atomicName, result);
        }
      }
    }
  };
}
