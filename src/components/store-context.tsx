"use client";

import { createContext, use } from "react";
import { cart, useCart, fashionCart, type CartApi, type CartItem } from "@/lib/cart";
import { useI18n } from "@/i18n/client";

// Which store a page belongs to: the print shop (site root) or the fashion store (/fashion).
// Shared components (nav, cart, checkout) take their cart, links and order target from here.
export type StoreId = "print" | "fashion";
type Store = { id: StoreId; base: string; cart: CartApi; useCart: () => CartItem[] };
const STORES: Record<StoreId, Store> = {
  print: { id: "print", base: "", cart, useCart },
  fashion: { id: "fashion", base: "/fashion", ...fashionCart },
};

const Ctx = createContext<Store>(STORES.print);
export const StoreProvider = ({ id, children }: { id: StoreId; children: React.ReactNode }) => <Ctx value={STORES[id]}>{children}</Ctx>;
export const useStore = () => use(Ctx);

/** Link inside the current store: "/cart" → "/fashion/cart" in the fashion store (plus the language prefix). */
export function useStoreHref() {
  const { base } = useStore();
  const { href } = useI18n();
  return (p: string) => href(base ? (p === "/" ? base : p.startsWith("/#") ? `${base}${p.slice(1)}` : base + p) : p);
}
