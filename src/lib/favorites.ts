"use client";

import { useMemo, useSyncExternalStore } from "react";

const STORAGE_KEY = "tera-favorites-v1";
const MAX_FAVORITES = 100;
const EMPTY: string[] = [];

let cache: string[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function readStorage(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    const slugs = parsed
      .filter((value): value is string => typeof value === "string")
      .slice(0, MAX_FAVORITES);
    return slugs.length ? slugs : EMPTY;
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): string[] {
  if (!loaded) {
    cache = readStorage();
    loaded = true;
  }
  return cache;
}

function getServerSnapshot(): string[] {
  return EMPTY;
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);

  // Synchronise plusieurs onglets ouverts en même temps
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      cache = readStorage();
      loaded = true;
      callback();
    }
  };
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function commit(next: string[]) {
  cache = next.length ? next : EMPTY;
  loaded = true;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Stockage indisponible (navigation privée) : les favoris restent en mémoire
  }
  listeners.forEach((listener) => listener());
}

export function toggleFavorite(slug: string) {
  const current = getSnapshot();
  commit(
    current.includes(slug)
      ? current.filter((s) => s !== slug)
      : [slug, ...current].slice(0, MAX_FAVORITES),
  );
}

const subscribeNoop = () => () => {};

export function useFavorites() {
  const slugs = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  // false pendant le rendu serveur, true une fois dans le navigateur
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  return useMemo(
    () => ({
      slugs,
      count: slugs.length,
      hydrated,
      has: (slug: string) => slugs.includes(slug),
    }),
    [slugs, hydrated],
  );
}