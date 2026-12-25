import { useEffect, useSyncExternalStore } from 'react';

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · Vistora` : 'Vistora · Stays worth the trip';
  }, [title]);
}

// Saved places live in this browser only (there is no wishlist API).
const KEY = 'vistora:saved';
const listeners = new Set<() => void>();
const read = () => localStorage.getItem(KEY) ?? '[]';
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useSaved() {
  const ids = JSON.parse(useSyncExternalStore(subscribe, read)) as number[];
  return {
    ids,
    toggle(id: number) {
      const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
      localStorage.setItem(KEY, JSON.stringify(next));
      listeners.forEach((listener) => listener());
    },
  };
}
