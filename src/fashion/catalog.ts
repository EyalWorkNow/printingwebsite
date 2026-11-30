import { DEFAULT_CATALOG, type Catalog, type Option, type Product } from "@/lib/catalog";
import { FASHION_CATEGORIES, FASHION_ITEMS, type SizeSet } from "./products";
import IMAGES from "./images.json";

// The /fashion store as a regular Catalog, so it runs on the same pricing engine, cart, checkout and orders as the print shop.
// A fashion item = fixed price (one tier from 1 unit), optional size, no artwork, "in stock" production.
// ponytail: static catalog (Hebrew only, edited in products.ts) — add an admin editor / DB versioning when the owner needs it.
export const FASHION_BRAND = "Atelier";
const ex = (incVat: number) => incVat / 1.18; // the engine stores prices before VAT
const SIZES: Record<SizeSet, string[]> = { clothing: ["XS", "S", "M", "L", "XL"], pants: ["34", "36", "38", "40", "42", "44"], one: [] };

/** Photos per product: [packshot, …model shots] — only those that exist (scripts/gen-fashion.mjs writes images.json). */
export const gallery = (id: string): string[] => (IMAGES as Record<string, string[]>)[id] ?? [];

const products: Product[] = FASHION_ITEMS.map((x) => {
  const sizes = SIZES[x.sizes];
  const options: Option[] = sizes.length ? [{ id: "size", title: "מידה", values: sizes.map((s) => ({ id: s, title: s })) }] : [];
  return {
    id: x.id, name: x.name, desc: x.desc, category: x.cat, mockup: "shirt", image: gallery(x.id)[0],
    base: [[1, ex(x.price)]], options, qty: { min: 1, max: 10, step: 1, presets: [1] }, production: ["standard"], details: x.details,
  };
});

export const FASHION_CATALOG: Catalog = {
  gross: true,
  // ponytail: codes live here (edit + deploy); move to the admin when the owner wants to create them herself
  coupons: {
    WELCOME10: { label: "10% הנחה על ההזמנה", pct: 0.1 },
    ATELIER50: { label: "₪50 הנחה בקנייה מעל ₪400", off: 50, min: 400 },
  },
  categories: FASHION_CATEGORIES.map((c) => ({ ...c, image: gallery(FASHION_ITEMS.find((x) => x.cat === c.id)!.id)[1] })),
  products,
  production: { ...DEFAULT_CATALOG.production, standard: { label: "במלאי", days: 1, pct: 0 } },
  shipping: {
    pickup: { label: "איסוף עצמי", desc: "מהסטודיו, בתיאום טלפוני", price: 0, days: 0, freeFrom: 0 },
    home: { label: "שליח עד הבית", desc: "לכל הארץ · חינם בקנייה מעל ₪300", price: ex(29), days: 2, freeFrom: ex(300) },
    express: { label: "שליח אקספרס", desc: "למחרת, באזור המרכז", price: ex(49), days: 1, freeFrom: 0 },
  },
};
