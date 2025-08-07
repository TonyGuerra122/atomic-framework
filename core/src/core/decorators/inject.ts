import 'reflect-metadata';

export function Inject(token: string): ParameterDecorator {
  return (target, propertyKey, parameterIndex) => {
    const existing: Map<number, string> =
      Reflect.getOwnMetadata('inject:tokens', target) || new Map();

    existing.set(parameterIndex, token);
    Reflect.defineMetadata('inject:tokens', existing, target);
  };
}
