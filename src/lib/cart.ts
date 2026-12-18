"use client";

import { useMemo, useSyncExternalStore } from "react";
import { useCatalog } from "@/components/catalog/CatalogProvider";
import type { Product } from "@/data/products";
import { DELIVERY_FEE } from "@/lib/constants";

export type CartLine = {
  slug: string;
  size: string;
  color: string;
  quantity: number;
};

export type CartItem = CartLine & {
  product: Product;
  lineTotal: number;
};

const STORAGE_KEY = "tera-cart-v1";
const MAX_QUANTITY = 10;
const EMPTY: CartLine[] = [];

let cache: CartLine[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function isValidLine(value: unknown): value is CartLine {
  if (typeof value !== "object" || value === null) return false;
  const l = value as Record<string, unknown>;
  return (
    typeof l.slug === "string" &&
    typeof l.size === "string" &&
    typeof l.color === "string" &&
    typeof l.quantity === "number" &&
    Number.isInteger(l.quantity) &&
    l.quantity > 0
  );
}

function readStorage(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    const lines = parsed
      .filter(isValidLine)
      .map((l) => ({ ...l, quantity: Math.min(l.quantity, MAX_QUANTITY) }));
    return lines.length ? lines : EMPTY;
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): CartLine[] {
  if (!loaded) {
    cache = readStorage();
    loaded = true;
  }
  return cache;
}

function getServerSnapshot(): CartLine[] {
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

function commit(next: CartLine[]) {
  cache = next.length ? next : EMPTY;
  loaded = true;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // Stockage indisponible (navigation privée, quota) : le panier reste en mémoire
  }
  listeners.forEach((listener) => listener());
}

type LineKey = Pick<CartLine, "slug" | "size" | "color">;

const sameLine = (a: LineKey, b: LineKey) =>
  a.slug === b.slug && a.size === b.size && a.color === b.color;

export function addToCart(line: CartLine) {
  const current = getSnapshot();
  const exists = current.some((l) => sameLine(l, line));

  if (exists) {
    commit(
      current.map((l) =>
        sameLine(l, line)
          ? { ...l, quantity: Math.min(MAX_QUANTITY, l.quantity + line.quantity) }
          : l,
      ),
    );
  } else {
    commit([
      ...current,
      { ...line, quantity: Math.min(MAX_QUANTITY, line.quantity) },
    ]);
  }
}

export function setQuantity(line: LineKey, quantity: number) {
  const current = getSnapshot();
  if (quantity <= 0) {
    commit(current.filter((l) => !sameLine(l, line)));
    return;
  }
  commit(
    current.map((l) =>
      sameLine(l, line)
        ? { ...l, quantity: Math.min(MAX_QUANTITY, quantity) }
        : l,
    ),
  );
}

export function removeFromCart(line: LineKey) {
  commit(getSnapshot().filter((l) => !sameLine(l, line)));
}

export function clearCart() {
  commit(EMPTY);
}

const subscribeNoop = () => () => {};

export function useCart() {
  const catalog = useCatalog();
  const lines = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  // false pendant le rendu serveur, true une fois dans le navigateur
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  return useMemo(() => {
    const items: CartItem[] = [];
    for (const line of lines) {
      const product = catalog.find((p) => p.slug === line.slug);
      if (product) {
        items.push({
          ...line,
          product,
          lineTotal: product.price * line.quantity,
        });
      }
    }
    const count = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
    const delivery = items.length > 0 ? DELIVERY_FEE : 0;

    return {
      items,
      count,
      subtotal,
      delivery,
      total: subtotal + delivery,
      hydrated,
    };
  }, [lines, hydrated, catalog]);
}