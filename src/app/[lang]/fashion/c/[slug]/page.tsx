import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { liveProducts } from "@/lib/catalog";
import { FASHION_CATALOG as cat } from "@/fashion/catalog";
import { FashionCard, CategoryChips, GRID } from "@/fashion/card";

export const generateStaticParams = () => cat.categories.map((c) => ({ slug: c.id }));

export async function generateMetadata({ params }: PageProps<"/[lang]/fashion/c/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = cat.categories.find((x) => x.id === slug);
  return c ? { title: c.name, description: c.desc, alternates: { canonical: `/fashion/c/${c.id}` } } : {};
}

// Suspense: params are URL data (keeps navigations instant, like the print shop pages)
export default function Category({ params }: PageProps<"/[lang]/fashion/c/[slug]">) {
  return <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl border bg-card" />}><Body params={params} /></Suspense>;
}

async function Body({ params }: { params: PageProps<"/[lang]/fashion/c/[slug]">["params"] }) {
  const { slug } = await params;
  const c = cat.categories.find((x) => x.id === slug);
  if (!c) notFound();
  const items = liveProducts(cat).filter((p) => p.category === c.id);
  return (
    <div className="space-y-6 md:space-y-8">
      <nav aria-label="פירורי לחם" className="text-sm text-muted-foreground"><Link href="/fashion" className="inline-block py-1.5 hover:text-foreground">ראשי</Link> / <span className="text-foreground/80">{c.name}</span></nav>
      <header className="space-y-4">
        <div className="space-y-1">
          <div className="flex items-baseline justify-between gap-4">
            <h1 className="text-2xl font-bold md:text-4xl">{c.name}</h1>
            <p className="shrink-0 text-sm text-muted-foreground">{items.length} פריטים</p>
          </div>
          <p className="text-muted-foreground">{c.desc}</p>
        </div>
        <CategoryChips active={c.id} />
      </header>
      <ul className={GRID}>{items.map((p, i) => <li key={p.id}><FashionCard p={p} priority={i < 4} /></li>)}</ul>
    </div>
  );
}
