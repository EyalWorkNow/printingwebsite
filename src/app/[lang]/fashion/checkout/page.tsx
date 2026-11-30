import type { Metadata } from "next";
import { Checkout } from "@/components/cart-view";

export const metadata: Metadata = { title: "קופה", robots: { index: false } };

export default function FashionCheckout() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold md:text-3xl">קופה</h1>
      <Checkout />
    </div>
  );
}
