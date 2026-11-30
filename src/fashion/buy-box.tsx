"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, Minus, Plus, Truck, RotateCcw } from "lucide-react";
import { findProduct, fromPrice, money } from "@/lib/catalog";
import { useCatalog } from "@/components/catalog-provider";
import { useStore } from "@/components/store-context";
import { cn } from "@/lib/utils";
import { track } from "@/lib/track";
import { Gallery } from "./gallery";
import { AnimatedCartButton } from "./cart-button";
import { LikeButton } from "./like-button";

// European size → Israeli/EU number and US size (size guide row)
const GUIDE: Record<string, [string, string]> = { XS: ["34", "2"], S: ["36", "4"], M: ["38", "6"], L: ["40", "8"], XL: ["42", "10"],
  "34": ["XS", "2"], "36": ["S", "4"], "38": ["M", "6"], "40": ["L", "8"], "42": ["XL", "10"], "44": ["XXL", "12"] };

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_1fr] gap-4 border-t py-5 first:border-t-0 sm:grid-cols-[8.5rem_1fr]">
      <p className="pt-0.5 text-xs font-medium tracking-wide text-muted-foreground">{label}</p>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
// collapsible row (closed by default) — native <details>, no JS
function Fold({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <details className="group border-t">
      <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-sm font-medium [&::-webkit-details-marker]:hidden">
        {label}<ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-5">{children}</div>
    </details>
  );
}
const Bullets = ({ items }: { items: string[] }) => (
  <ul className="space-y-1.5 text-sm">{items.map((x) => <li key={x} className="flex items-start gap-2.5"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-[2px] bg-[#e27aa8] dark:bg-[#f9a8d4]" />{x}</li>)}</ul>
);

// Product page: gallery (large photo + thumbnails, zoom viewer) and a details panel — title + like, price, then rows:
// size · quantity · details · size guide · delivery, and the animated "add to bag" button. Phones get a pinned bottom bar.
export function BuyBox({ productId, photos, category }: { productId: string; photos: string[]; category: { id: string; name: string } }) {
  const cat = useCatalog();
  const { cart } = useStore();
  const p = findProduct(cat, productId)!;
  const sizes = p.options.find((o) => o.id === "size")?.values.filter((v) => v.active !== false);
  const [size, setSize] = useState<string>();
  const [qty, setQty] = useState(1);
  const [state, setState] = useState<"" | "need-size" | "added">("");
  const sizesRef = useRef<HTMLDivElement>(null);
  const price = money(cat)(fromPrice(cat, p));
  // phones: the bottom bar is pinned to the screen edge — lift the dock and floating buttons above it
  useEffect(() => { const st = document.documentElement.style; st.setProperty("--fab-offset", "5rem"); return () => { st.removeProperty("--fab-offset"); }; }, []);

  function add() {
    if (sizes && !size) { track("add_blocked_no_size", undefined, { product: productId }); sizesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); setState("need-size"); return false; }
    cart.add({ productId, quantity: qty, options: size ? { size } : {} });
    setState("added");
    return true;
  }

  return (
    <div className="grid gap-6 md:grid-cols-12 md:gap-8">
      <div className="md:col-span-7"><Gallery photos={photos} name={p.name} /></div>

      <section className="md:col-span-5 md:sticky md:top-24 md:self-start" aria-label="פרטי המוצר">
        <div className="rounded-3xl border bg-card p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_16px_40px_-24px_rgb(0_0_0/0.25)] sm:p-7">
          <nav aria-label="פירורי לחם" className="flex flex-wrap items-center gap-x-2 text-xs tracking-wide text-muted-foreground">
            <Link href="/fashion" className="py-1 hover:text-foreground">ראשי</Link><span aria-hidden="true">‹</span>
            <Link href={`/fashion/c/${category.id}`} className="py-1 hover:text-foreground">{category.name}</Link>
          </nav>
          <div className="mt-3 flex items-start justify-between gap-4">
            <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-balance md:text-4xl">{p.name}</h1>
          </div>
          <p className="mt-2 text-muted-foreground">{p.desc}</p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-3xl font-bold text-[#b23d8a] md:text-4xl dark:text-[#f0a6cf]">{price} <span className="text-sm font-normal text-muted-foreground">כולל מע״מ</span></p>
            <LikeButton productId={p.id} count className="border bg-transparent px-3 py-2 shadow-none" />
          </div>

          <div className="mt-6">
            {sizes && (
              <Row label="מידה">
                <div ref={sizesRef} className="scroll-mt-28">
                  <div className="flex flex-wrap gap-2" dir="ltr">
                    {sizes.map((v) => (
                      <button key={v.id} type="button" aria-pressed={size === v.id} onClick={() => { setSize(v.id); setState(""); track("size_select", { size: v.id }, { product: productId }); }}
                        className={cn("min-w-11 rounded-lg border px-3 py-2 text-sm transition", size === v.id ? "border-[#b23d8a] bg-[#b23d8a] text-white dark:border-[#f0a6cf] dark:bg-[#f0a6cf] dark:text-black" : "hover:border-foreground/50")}>{v.title}</button>
                    ))}
                  </div>
                  {state === "need-size" && <p className="mt-2 text-sm text-red-600 dark:text-red-400" role="alert">בחרי מידה כדי להמשיך</p>}
                </div>
              </Row>
            )}
            <Row label="כמות">
              <div className="flex w-fit items-center rounded-lg border">
                <button type="button" aria-label="הפחתת כמות" onClick={() => setQty(Math.max(p.qty.min, qty - 1))} className="p-2.5 text-muted-foreground hover:text-foreground"><Minus className="h-4 w-4" /></button>
                <span className="w-8 text-center tabular-nums" aria-live="polite">{qty}</span>
                <button type="button" aria-label="הוספת כמות" onClick={() => setQty(Math.min(p.qty.max, qty + 1))} className="p-2.5 text-muted-foreground hover:text-foreground"><Plus className="h-4 w-4" /></button>
              </div>
            </Row>
            <Fold label="חומרים ופרטים"><Bullets items={p.details} /></Fold>
            {sizes && (
              <Fold label="מדריך מידות">
                <table className="w-full text-sm">
                  <thead><tr className="border-b text-start text-muted-foreground"><th className="pb-2 text-start font-medium">מידה</th><th className="pb-2 text-start font-medium">{sizes[0].id === "34" ? "בינלאומי" : "ישראל / EU"}</th><th className="pb-2 text-start font-medium">US</th></tr></thead>
                  <tbody dir="ltr" className="[&_td]:text-end">{sizes.map((v) => <tr key={v.id} className="border-b last:border-0"><td className="py-2">{v.title}</td><td>{GUIDE[v.id]?.[0]}</td><td>{GUIDE[v.id]?.[1]}</td></tr>)}</tbody>
                </table>
              </Fold>
            )}
            <Row label="משלוח והחזרות">
              <ul className="space-y-1.5 text-sm">
                <li className="flex items-center gap-2"><Truck className="h-4 w-4 shrink-0 text-muted-foreground" /> חינם מעל ₪300 · 1–3 ימי עסקים</li>
                <li className="flex items-center gap-2"><RotateCcw className="h-4 w-4 shrink-0 text-muted-foreground" /> החלפה או החזרה תוך 14 יום</li>
              </ul>
            </Row>
          </div>

          <div className="mt-2 space-y-3 max-md:hidden">
            <AnimatedCartButton onAdd={add} />
            {state === "added" && <p className="text-center text-sm" role="status">נוסף לסל · <Link href="/fashion/cart" className="font-medium underline underline-offset-4">לסל הקניות</Link></p>}
          </div>
        </div>
      </section>

      {/* phones: pinned bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t bg-card/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{p.name}{size && <span className="text-muted-foreground"> · {size}</span>}</p>
          <p className="font-bold text-[#b23d8a] dark:text-[#f0a6cf]">{price}</p>
        </div>
        <AnimatedCartButton onAdd={add} className="h-12 w-44 shrink-0 text-sm" />
      </div>
    </div>
  );
}
