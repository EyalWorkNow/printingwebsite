import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogProvider } from "@/components/catalog-provider";
import { StoreProvider } from "@/components/store-context";
import { ShopNav, ShopActions } from "@/components/shop-nav";
import { A11yMenu } from "@/components/a11y-menu";
import { Tracker } from "@/components/tracker";
import { NewsletterForm } from "@/components/newsletter-form";
import { I18nProvider } from "@/i18n/client";
import { getI18n } from "@/i18n/server";
import { FASHION_BRAND, FASHION_CATALOG } from "@/fashion/catalog";
import { ImageGuard } from "@/fashion/gallery";

// The women's fashion & accessories store at /fashion — same design system, accounts, cart engine, checkout and admin as
// the print shop, with its own catalog (src/fashion) and its own cart. Hebrew only for now.
export const metadata: Metadata = {
  title: { default: `${FASHION_BRAND} — אופנת נשים ואקססוריז`, template: `%s — ${FASHION_BRAND}` },
  description: "שמלות, חולצות, ז׳קטים, תיקים ותכשיטים — קולקציית נשים במשלוח לכל הארץ, החלפה והחזרה תוך 14 יום.",
  alternates: { canonical: "/fashion", languages: {} },
  openGraph: { siteName: FASHION_BRAND, images: [{ url: "/fashion/linen-wrap-dress-1.webp" }] },
};

export default async function FashionLayout({ children }: LayoutProps<"/[lang]/fashion">) {
  const { lang, d } = await getI18n();
  if (lang !== "he") notFound();
  const info = [["/contact", d.footer.contact], ["/account", d.nav.account], ["/", "בית הדפוס שלנו"]];
  const legal = [["/terms", d.footer.terms], ["/privacy", d.footer.privacy], ["/cancellation", d.footer.cancellation], ["/accessibility", d.footer.accessibility]];
  return (
    <I18nProvider lang={lang} d={d}>
      <StoreProvider id="fashion">
        <CatalogProvider value={FASHION_CATALOG}>
          {/* fashion store only: every radius (cards, buttons, fields, photos) 7% rounder — Tailwind's radius-* tokens are
              calc(var(--radius) × n) under @theme inline, so overriding --radius here scales them all; display:contents = no layout box */}
          <div className="fashion-store contents" style={{ "--radius": "calc(0.625rem * 1.07)" } as React.CSSProperties}>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-50 focus:rounded-lg focus:bg-foreground focus:px-4 focus:py-2 focus:text-background">{d.nav.skip}</a>
          <header className="pointer-events-none sticky top-0 z-40">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 *:pointer-events-auto md:flex-nowrap md:gap-4 md:py-2">
              <Link href="/fashion" className="me-auto rounded-full border bg-background/55 px-4 py-2 text-xl font-bold tracking-tight shadow-sm backdrop-blur-md md:me-0">{FASHION_BRAND}<span className="text-pink-500">.</span></Link>
              <div className="nv-dock pointer-events-none! flex justify-center max-md:fixed max-md:inset-x-0 max-md:bottom-[calc(4svh+env(safe-area-inset-bottom)+var(--fab-offset,0rem))] max-md:z-40 md:flex-1"><ShopNav /></div>
              <ShopActions />
            </div>
          </header>
          <main id="main" className="mx-auto max-w-6xl px-4 py-6 md:py-8">{children}</main>
          <footer className="mx-auto mt-16 max-w-6xl border-t px-4 py-10 text-sm text-muted-foreground max-md:pb-[calc(7rem+var(--fab-offset,0rem))]">
            <div className="mb-10 max-w-md"><NewsletterForm store="fashion" title="הצטרפי למועדון של Atelier" /></div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
              <div className="col-span-2 space-y-2 lg:col-span-1">
                <p className="text-lg font-bold text-foreground">{FASHION_BRAND}<span className="text-pink-500">.</span></p>
                <p>אופנת נשים ואקססוריז · משלוח חינם מעל ₪300 · החלפה והחזרה תוך 14 יום</p>
              </div>
              <nav className="flex flex-col gap-0.5" aria-label="קטגוריות">
                <p className="pb-1 font-medium text-foreground/80">קולקציה</p>
                {FASHION_CATALOG.categories.map((c) => <Link key={c.id} href={`/fashion/c/${c.id}`} className="py-1.5 hover:text-foreground">{c.name}</Link>)}
              </nav>
              <nav className="flex flex-col gap-0.5" aria-label={d.footer.info}>
                <p className="pb-1 font-medium text-foreground/80">{d.footer.info}</p>
                {info.map(([h, t]) => <Link key={h} href={h} className="py-1.5 hover:text-foreground">{t}</Link>)}
              </nav>
              <nav className="col-span-2 flex flex-wrap gap-x-5 gap-y-0.5 lg:col-span-1 lg:flex-col" aria-label={d.footer.legalAria}>
                <p className="w-full pb-1 font-medium text-foreground/80">{d.footer.legal}</p>
                {legal.map(([h, t]) => <Link key={h} href={h} className="py-1.5 hover:text-foreground">{t}</Link>)}
              </nav>
            </div>
          </footer>
          <A11yMenu />
          <ImageGuard /><Tracker store="fashion" />
          </div>
        </CatalogProvider>
      </StoreProvider>
    </I18nProvider>
  );
}
