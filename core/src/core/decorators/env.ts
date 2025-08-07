import 'reflect-metadata';

export function Env(envKey: string): PropertyDecorator {
  return (target, propertyKey) => {
    const type = Reflect.getMetadata('design:type', target, propertyKey);
    const raw = process.env[envKey];

    if (raw === undefined) {
      throw new Error(`Enviroment variable ${envKey} is not defined`);
    }

    let value: unknown = raw;

    if (type === Number) {
      value = Number(raw);
    } else if (type === Boolean) {
      value = raw === 'true';
    }

    Object.defineProperty(target, propertyKey, {
      get() {
        return value;
      },
      enumerable: true,
      configurable: true,
    });
  };
}
