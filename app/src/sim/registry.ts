import type { AnyModel } from './contract';
import { demoDecay } from './models/demoDecay';

export interface ModelRegistry {
  register(model: AnyModel): void;
  get(id: string): AnyModel | undefined;
  list(): AnyModel[];
}

/** Models register by their stable metadata ID. A duplicate ID is a programming error and throws. */
export function createRegistry(initial: AnyModel[] = []): ModelRegistry {
  const byId = new Map<string, AnyModel>();
  const registry: ModelRegistry = {
    register(model) {
      const id = model.getModelMetadata().id;
      if (byId.has(id)) throw new Error(`A model with ID "${id}" is already registered`);
      byId.set(id, model);
    },
    get: (id) => byId.get(id),
    list: () => [...byId.values()],
  };
  initial.forEach((m) => registry.register(m));
  return registry;
}

/** Every built-in model. Add new models to this list (no import side effects). */
export const MODELS = createRegistry([demoDecay]);
