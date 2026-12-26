"use client";

import { useSyncExternalStore } from "react";

function createProgress(KEY: string, count: number) {
  const EMPTY: boolean[] = Array.from({ length: count }, () => false);
  let current: boolean[] | null = null;
  const listeners = new Set<() => void>();

  function parse(raw: string | null): boolean[] {
    try {
      const value: unknown = raw ? JSON.parse(raw) : null;
      if (Array.isArray(value)) return EMPTY.map((_, i) => value[i] === true);
    } catch {
      // Ignore unavailable or corrupt progress.
    }
    return EMPTY;
  }

  function snapshot() {
    if (current === null) {
      try {
        current = parse(window.localStorage.getItem(KEY));
      } catch {
        current = EMPTY;
      }
    }
    return current;
  }

  function emit() {
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    function onStorage(event: StorageEvent) {
      if (event.key === KEY || event.key === null) {
        current = parse(event.newValue);
        emit();
      }
    }
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  function save(next: boolean[]) {
    current = next;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Keep progress in memory when storage is unavailable.
    }
    emit();
  }

  return function useProgress() {
    const steps = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
    return {
      steps,
      toggle(index: number) {
        save(snapshot().map((done, i) => (i === index ? !done : done)));
      },
      reset() {
        save(EMPTY);
      },
    };
  };
}

export const useRecipeProgress = createProgress("sourdough-og-steps-v1", 6);
export const usePizzaProgress = createProgress("pizza-dough-steps-v1", 9);
