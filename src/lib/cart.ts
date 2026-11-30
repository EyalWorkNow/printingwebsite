"use client";

import { useSyncExternalStore } from "react";
import type { LineInput } from "./catalog";
import { track } from "./track";

// Cart lives in this browser only (localStorage) — prices are never stored, they are recomputed from the catalog.
export type CartItem = LineInput & { key: string; thumb?: string; fileName?: string };

export type CartApi = { add: (item: Omit<CartItem, "key">) => void; update: (key: string, patch: Partial<CartItem>) => void; remove: (key: string) => void; clear: () => void };
const EMPTY: CartItem[] = [];

/** One cart per store (print shop / fashion), each under its own localStorage key. */
export function createCart(KEY: string): { cart: CartApi; useCart: () => CartItem[] } {
  let cache: CartItem[] | undefined;
  const listeners = new Set<() => void>();
  const read = (): CartItem[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? "[]"); } catch { return []; } };
  function write(items: CartItem[]) {
    cache = items;
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* private mode / quota: cart still works for this tab */ }
    listeners.forEach((l) => l());
  }
  const get = () => (cache ??= read());
  function subscribe(fn: () => void) {
    listeners.add(fn);
    const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = undefined; fn(); } }; // other tabs
    window.addEventListener("storage", onStorage);
    return () => { listeners.delete(fn); window.removeEventListener("storage", onStorage); };
  }
  return {
    cart: {
      add: (item) => { write([...get(), { ...item, key: crypto.randomUUID() }]); track("add_to_cart", { qty: item.quantity, options: item.options }, { product: item.productId }); },
      update: (key, patch) => write(get().map((i) => (i.key === key ? { ...i, ...patch } : i))),
      remove: (key) => { const it = get().find((i) => i.key === key); write(get().filter((i) => i.key !== key)); if (it) track("remove_from_cart", { qty: it.quantity }, { product: it.productId }); },
      clear: () => write([]),
    },
    useCart: () => useSyncExternalStore(subscribe, get, () => EMPTY),
  };
}

const print = createCart("dfus-cart-v1");
export const cart = print.cart;
export const useCart = print.useCart;
export const fashionCart = createCart("atelier-cart-v1");

/** Today's date, only after hydration (null during prerender) — for delivery estimates. */
const today = () => new Date().toDateString();
export function useToday() {
  const d = useSyncExternalStore(() => () => {}, today, () => null);
  return d ? new Date(d) : null;
}
