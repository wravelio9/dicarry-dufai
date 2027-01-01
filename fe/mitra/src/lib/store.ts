import { useSyncExternalStore } from 'react';

/** Data dummy di memori yang bisa dibaca dari layar mana pun. */
export function createStore<T>(initial: T) {
  let state = initial;
  const listeners = new Set<() => void>();
  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => { listeners.delete(l); };
  };
  return {
    get: () => state,
    set(next: T) {
      state = next;
      listeners.forEach((l) => l());
    },
    useStore<S>(select: (state: T) => S) {
      const snapshot = () => select(state);
      return useSyncExternalStore(subscribe, snapshot, snapshot);
    },
  };
}
