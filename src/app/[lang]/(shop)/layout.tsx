import { JsonLd, siteLd } from "@/lib/seo";
import Link from "next/link";
import { getLocalizedCatalog } from "@/lib/catalog-store";
import { BUSINESS, legalName } from "@/lib/content";
import { CatalogProvider } from "@/components/catalog-provider";
import { ShopNav, ShopActions } from "@/components/shop-nav";
import { Chat } from "@/components/chat";
import { A11yMenu } from "@/components/a11y-menu";
import { Tracker } from "@/components/tracker";
import { NewsletterForm } from "@/components/newsletter-form";
import { HebrewMarketLink, LanguagePicker } from "@/components/language-picker";
import { I18nProvider } from "@/i18n/client";
import { getI18n } from "@/i18n/server";

export default async function ShopLayout({ children }: LayoutProps<"/[lang]">) {
  const { lang, d, href } = await getI18n();
  const cat = await getLocalizedCatalog(lang);
  const info = [["/about", d.footer.about], ["/faq", d.footer.faq], ["/contact", d.footer.contact], ["/products", d.nav.allProducts]];
  const legal = [["/terms", d.footer.terms], ["/privacy", d.footer.privacy], ["/cancellation", d.footer.cancellation], ["/accessibility", d.footer.accessibility]];
  const brand = lang === "he" ? BUSINESS.brand : d.meta.brand;
  return (
    <I18nProvider lang={lang} d={d}>
      <JsonLd data={siteLd(lang)} />
      <CatalogProvider value={cat}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-50 focus:rounded-lg focus:bg-foreground focus:px-4 focus:py-2 focus:text-background">{d.nav.skip}</a>
        {lang === "he" && (
          <aside aria-label="אתר הדגמה" className="flex flex-wrap items-center justify-center gap-x-3 bg-[#102b26] px-3 py-1 text-center text-sm text-white">
            <span>חנות לדוגמה של תבל · להמחשה בלבד</span>
            <Link href="/q1" prefetch={false} className="inline-flex min-h-11 items-center font-semibold text-[#c6f9db] underline underline-offset-4">מערכת ההזמנות לבתי דפוס</Link>
          </aside>
        )}
        <header className="pointer-events-none sticky top-0 z-40">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 *:pointer-events-auto md:flex-nowrap md:gap-4 md:py-2">
            <Link href={href("/")} className="me-auto rounded-full border bg-background/55 px-4 py-2 text-xl font-bold tracking-tight shadow-sm backdrop-blur-md md:me-0">{brand}<span className="text-muted-foreground">.</span></Link>
            {/* mobile: docked at the bottom of the screen (above the product page's price bar via --fab-offset); desktop: in the header */}
            <div className="nv-dock pointer-events-none! flex justify-center max-md:fixed max-md:inset-x-0 max-md:bottom-[calc(4svh+env(safe-area-inset-bottom)+var(--fab-offset,0rem))] max-md:z-40 md:flex-1"><ShopNav /></div>
            {lang !== "he" && <HebrewMarketLink />}
            <ShopActions />
          </div>
        </header>
        <main id="main" className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="mx-auto mt-16 max-w-6xl border-t px-4 py-10 text-sm text-muted-foreground">
          <div className="mb-10 max-w-md"><NewsletterForm store="print" lang={lang} /></div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <p className="text-lg font-bold text-foreground">{brand}<span className="text-muted-foreground">.</span></p>
              <p>{d.footer.tagline}</p>
              {BUSINESS.phone && <p><a href={`tel:${BUSINESS.phone}`} className="hover:text-foreground" dir="ltr">{BUSINESS.phone}</a></p>}
              {BUSINESS.email && <p><a href={`mailto:${BUSINESS.email}`} className="hover:text-foreground">{BUSINESS.email}</a></p>}
              <p>© {lang === "he" ? legalName() : BUSINESS.legalName || brand}</p>
            </div>
            <nav className="flex flex-col gap-0.5" aria-label={d.footer.productsAria}>
              <p className="pb-1 font-medium text-foreground/80">{d.footer.products}</p>
              {cat.categories.map((c) => <Link key={c.id} href={href(`/c/${c.id}`)} className="py-1.5 hover:text-foreground">{c.name}</Link>)}
            </nav>
            <nav className="flex flex-col gap-0.5" aria-label={d.footer.info}>
              <p className="pb-1 font-medium text-foreground/80">{d.footer.info}</p>
              {info.map(([h, t]) => <Link key={h} href={href(h)} className="py-1.5 hover:text-foreground">{t}</Link>)}
              <a href="#chat" className="py-1.5 hover:text-foreground">{d.footer.chat}</a>
            </nav>
            <nav className="flex flex-col gap-0.5" aria-label={d.footer.legalAria}>
              <p className="pb-1 font-medium text-foreground/80">{d.footer.legal}</p>
              {legal.map(([h, t]) => <Link key={h} href={href(h)} className="py-1.5 hover:text-foreground">{t}</Link>)}
            </nav>
          </div>
          <div className="mt-8 border-t pt-6"><LanguagePicker /></div>
        </footer>
        <Chat />
        <Tracker store="print" />
        <A11yMenu />
      </CatalogProvider>
    </I18nProvider>
  );
}
