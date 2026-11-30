import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";

export const metadata: Metadata = { title: "סל קניות", robots: { index: false } };

export default function FashionCart() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold md:text-3xl">סל קניות</h1>
      <CartView />
    </div>
  );
}
