import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Truck, RotateCcw, ShieldCheck } from "lucide-react";
import { fromPrice, liveProducts, money } from "@/lib/catalog";
import { GlowCard } from "@/components/glow-card";
import { HeroMarquee } from "@/components/hero-marquee";
import { FASHION_CATALOG as cat, gallery } from "@/fashion/catalog";
import { FashionCard, NEW_IN, GRID } from "@/fashion/card";

const PERKS = [[Truck, "משלוח חינם מעל ₪300", "שליח עד הבית תוך 1–3 ימי עסקים"], [RotateCcw, "החלפה והחזרה תוך 14 יום", "לא מתאים? מחליפים בלי שאלות"], [ShieldCheck, "קנייה בטוחה", "תשלום אחרי אישור טלפוני של ההזמנה"]] as const;
// editorial banners: [title, text, link, photo]
const STORIES = [
  ["ערב מיוחד", "שמלות שיפון, סאטן ופליסה — לחתונות, לאירועים ולערבים שזוכרים.", "/fashion/c/dresses", gallery("pleated-evening-dress")[2]],
  ["הפרטים הקטנים", "חישוקי זהב, פנינים וצעיפי משי שמשלימים כל לוק.", "/fashion/c/accessories", gallery("gold-hoops")[2]],
] as const;

const H2 = "text-xl font-semibold md:text-3xl";
const More = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="group flex shrink-0 items-center gap-1 py-2 text-sm text-muted-foreground hover:text-foreground">{children}<ArrowLeft className="h-3.5 w-3.5 transition group-hover:-translate-x-0.5" /></Link>
);

export default function FashionHome() {
  const products = liveProducts(cat), m = money(cat);
  const fresh = NEW_IN.flatMap((id) => products.filter((p) => p.id === id));
  return (
    <div className="space-y-16 md:space-y-24">
      <HeroMarquee title1="הקולקציה החדשה" title2="נעים ללבוש, קל לאהוב" text="שמלות, חולצות, ז׳קטים, תיקים ותכשיטים — בדים טבעיים, גזרות נקיות וצבעים רכים לכל יום ולכל אירוע."
        cta="לכל הקולקציה" ctaHref="/fashion/products" fromLabel="" perUnit="" details="לפרטים" dir="rtl"
        items={products.flatMap((p) => { const g = gallery(p.id); return g[1] ? [{ id: p.id, name: p.name, image: g[1], price: m(fromPrice(cat, p)), href: `/fashion/p/${p.id}` }] : []; })} />

      {/* perks strip right under the hero: one row, scrolls sideways on phones */}
      <ul className="-mx-4 -mt-6 flex gap-3 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:-mt-10 md:grid md:grid-cols-3 md:px-0">
        {PERKS.map(([I, t, desc]) => (
          <li key={t} className="flex min-w-64 flex-1 items-center gap-3 rounded-2xl border bg-card px-4 py-3">
            <I className="h-5 w-5 shrink-0 text-muted-foreground" />
            <div><p className="text-sm font-semibold">{t}</p><p className="text-xs text-muted-foreground">{desc}</p></div>
          </li>
        ))}
      </ul>

      <section id="categories" className="scroll-mt-24 space-y-4 md:space-y-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className={H2}>מה בא לך היום?</h2>
          <More href="/fashion/products">לכל המוצרים</More>
        </div>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {cat.categories.map((c) => (
            <li key={c.id}>
              <Link href={`/fashion/c/${c.id}`} className="group block h-full">
                <GlowCard inner="relative aspect-[4/5] p-0 md:aspect-[4/3]">
                  {c.image && <Image src={c.image} alt="" fill sizes="(min-width: 768px) 31vw, 46vw" className="object-cover object-top transition duration-500 group-hover:scale-105" />}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-3 pt-14 text-white md:p-4 md:pt-16">
                    <h3 className="flex items-center gap-1.5 font-semibold md:text-lg">{c.name}<ArrowLeft className="h-4 w-4 shrink-0 transition group-hover:-translate-x-1" /></h3>
                    <p className="text-sm text-white/80 max-md:hidden">{c.desc}</p>
                  </div>
                </GlowCard>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4 md:space-y-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className={H2}>חדש בקולקציה</h2>
          <More href="/fashion/products">לכל החדשים</More>
        </div>
        {/* 8 items: 2×4 on phones, 2×3 on tablets (last two hidden), 4×2 on desktop */}
        <ul className={GRID}>{fresh.map((p, i) => <li key={p.id} className={i >= 6 ? "md:max-lg:hidden" : undefined}><FashionCard p={p} priority={i < 2} /></li>)}</ul>
      </section>

      <section className="grid gap-3 md:grid-cols-2 md:gap-4">
        {STORIES.map(([t, text, href, img]) => (
          <Link key={t} href={href} className="group block">
            <GlowCard inner="relative aspect-[4/5] p-0 sm:aspect-[16/11] md:aspect-[4/5] lg:aspect-[5/4]">
              {img && <Image src={img} alt="" fill sizes="(min-width: 768px) 48vw, 95vw" className="object-cover object-top transition duration-700 group-hover:scale-105" />}
              <div className="absolute inset-x-0 bottom-0 space-y-2 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-5 pt-24 text-white md:p-7">
                <h2 className="text-2xl font-bold md:text-3xl">{t}</h2>
                <p className="max-w-sm text-sm text-white/85 md:text-base">{text}</p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-black">לקולקציה <ArrowLeft className="h-3.5 w-3.5" /></span>
              </div>
            </GlowCard>
          </Link>
        ))}
      </section>
    </div>
  );
}
