import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { liveProducts } from "@/lib/catalog";
import { FASHION_CATALOG as cat, gallery } from "@/fashion/catalog";
import { FashionCard, GRID } from "@/fashion/card";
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
  const more = liveProducts(cat).filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4); // 3 on tablets (md:grid-cols-3)
  return (
    <div className="space-y-12">
      <BuyBox productId={p.id} photos={gallery(p.id)} category={{ id: c.id, name: c.name }} />
      {more.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">עוד ב{c.name}</h2>
          <ul className={GRID}>{more.map((x, i) => <li key={x.id} className={i === 3 ? "md:max-lg:hidden" : undefined}><FashionCard p={x} /></li>)}</ul>
        </section>
      )}
    </div>
  );
}
