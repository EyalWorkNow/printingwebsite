import type { Metadata } from "next";
import { liveProducts } from "@/lib/catalog";
import { FASHION_CATALOG as cat } from "@/fashion/catalog";
import { FashionCard, CategoryChips, GRID } from "@/fashion/card";

export const metadata: Metadata = { title: "כל הקולקציה", alternates: { canonical: "/fashion/products" } };

export default function AllProducts() {
  const products = liveProducts(cat);
  return (
    <div className="space-y-6 md:space-y-8">
      <header className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="text-2xl font-bold md:text-4xl">כל הקולקציה</h1>
          <p className="text-sm text-muted-foreground">{products.length} פריטים</p>
        </div>
        <CategoryChips />
      </header>
      <ul className={GRID}>{products.map((p, i) => <li key={p.id}><FashionCard p={p} priority={i < 4} /></li>)}</ul>
    </div>
  );
}
