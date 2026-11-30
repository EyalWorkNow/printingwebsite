import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { liveProducts } from "@/lib/catalog";
import { FASHION_CATALOG as cat, gallery } from "@/fashion/catalog";
import { FashionCard, GRID } from "@/fashion/card";
import { Recs } from "@/components/recs";
import { BuyBox } from "@/fashion/buy-box";

export const generateStaticParams = () => liveProducts(cat).map((p) => ({ slug: p.id }));

export async function generateMetadata({ params }: PageProps<"/[lang]/fashion/p/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = cat.products.find((x) => x.id === slug);
  return p ? { title: p.name, description: p.desc, alternates: { canonical: `/fashion/p/${p.id}` }, openGraph: { images: gallery(p.id).slice(0, 2) } } : {};
}

// Suspense: params are URL data (keeps navigations instant, like the print shop pages)
export default function ProductPage({ params }: PageProps<"/[lang]/fashion/p/[slug]">) {
  return <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl border bg-card" />}><Body params={params} /></Suspense>;
}

async function Body({ params }: { params: PageProps<"/[lang]/fashion/p/[slug]">["params"] }) {
  const { slug } = await params;
  const p = liveProducts(cat).find((x) => x.id === slug);
  if (!p) notFound();
  const c = cat.categories.find((x) => x.id === p.category)!;
  const more = liveProducts(cat).filter((x) => x.category === p.category && x.id !== p.id); // fallback order until the recommendations load
  return (
    <div className="space-y-12">
      <BuyBox productId={p.id} photos={gallery(p.id)} category={{ id: c.id, name: c.name }} />
      <Recs store="fashion" product={p.id} n={4} title="אולי תאהבי גם" grid={GRID} itemClass={{ 3: "md:max-lg:hidden" }}
        fallback={more.map((x) => x.id)} cards={Object.fromEntries(liveProducts(cat).filter((x) => x.id !== p.id).map((x) => [x.id, <FashionCard key={x.id} p={x} />]))} />
    </div>
  );
}
