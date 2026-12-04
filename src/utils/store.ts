import { useSyncExternalStore } from 'react';

/**
 * A tiny external store (no dependency) for low-frequency UI state shared between components
 * (see src/utils/intro.ts).
 */
export function createStore<T extends object>(initial: T) {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set(patch: Partial<T>) {
      let changed = false;
      for (const k of Object.keys(patch) as (keyof T)[]) {
        if (state[k] !== patch[k]) changed = true;
      }
      if (!changed) return;
      state = { ...state, ...patch };
      listeners.forEach((l) => l());
    },
    subscribe(l: () => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    use<S>(selector: (s: T) => S): S {
      return useSyncExternalStore(
        (l) => {
          listeners.add(l);
          return () => listeners.delete(l);
        },
        () => selector(state),
        () => selector(initial),
      );
    },
  };
}
