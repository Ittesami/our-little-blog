"use client";

import { useCallback, useSyncExternalStore } from "react";

const CHANGE_EVENT = "blog-storage";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/** A localStorage value that re-renders when it changes. `null` on the server and when unset. */
export function useStoredValue(key: string): [string | null, (value: string) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null
  );
  const setValue = useCallback(
    (next: string) => {
      try {
        window.localStorage.setItem(key, next);
      } catch {
        // Private browsing: the choice just isn't remembered.
      }
      window.dispatchEvent(new Event(CHANGE_EVENT));
    },
    [key]
  );
  return [value, setValue];
}

export function localDateString(d: Date = new Date()): string {
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

/** Today in the reader's own timezone (YYYY-MM-DD). `null` while rendering on the server. */
export function useToday(): string | null {
  return useSyncExternalStore(
    () => () => {},
    () => localDateString(),
    () => null
  );
}