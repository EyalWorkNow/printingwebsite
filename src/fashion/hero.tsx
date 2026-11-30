import Link from "next/link";
import Image from "next/image";
import { Frank_Ruhl_Libre } from "next/font/google";
import { ArrowLeft } from "lucide-react";
import { fromPrice, findProduct, money } from "@/lib/catalog";
import { FASHION_CATALOG as cat, gallery } from "./catalog";

// Editorial hero for the fashion home: serif headline + CTAs beside a 3-photo model collage on soft pastel blobs,
// then a running strip of fabric words. Server component — motion is CSS only (respects reduced motion).
const serif = Frank_Ruhl_Libre({ subsets: ["hebrew"], weight: ["500", "700"] });
const FEATURED = "pleated-evening-dress";
const WORDS = ["סאטן", "פשתן", "משי", "שיפון", "סריג", "ג׳ינס", "פנינים", "זהב", "קשמיר", "עור"];

export function FashionHero() {
  const p = findProduct(cat, FEATURED)!;
  const [a, b, c] = [gallery(FEATURED)[1], gallery("satin-slip-dress")[2], gallery("trench-coat")[1]];
  const photo = "relative overflow-hidden rounded-3xl bg-muted shadow-[0_24px_60px_-30px_rgb(0_0_0/0.45)]";
  return (
    <section className="relative">
      {/* pastel light behind everything */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-8 start-0 h-72 w-72 rounded-full bg-[#f9c6dc] opacity-50 blur-3xl dark:opacity-15" />
        <div className="absolute top-40 end-0 h-80 w-80 rounded-full bg-[#d9cdfb] opacity-50 blur-3xl dark:opacity-15" />
        <div className="absolute bottom-0 start-[15%] h-60 w-60 rounded-full bg-[#fde2c8] opacity-50 blur-3xl dark:opacity-10" />
      </div>

      <div className="grid items-center gap-10 pt-4 md:grid-cols-12 md:gap-8 md:pt-8">
        <div className="text-center md:col-span-5 md:text-start">
          <p className="inline-flex items-center gap-2 rounded-full border bg-background/60 px-3.5 py-1.5 text-xs font-medium tracking-wide backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-[#e0457b]" /> קולקציית חורף 2026
          </p>
          <h1 className={`${serif.className} mt-5 text-5xl leading-[1.05] font-bold tracking-tight md:text-7xl`}>
            יופי שקט,<br /><span className="font-medium text-[#b23d8a] dark:text-[#f0a6cf]">בגוונים רכים.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-md text-muted-foreground md:mx-0 md:text-lg">
            שמלות, ז׳קטים, תיקים ותכשיטים בבדים טבעיים ובגזרות נקיות — לבוש שמרגיש טוב כמו שהוא נראה.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
            <Link href="/fashion/products" className="inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3 font-semibold text-background shadow-lg transition hover:scale-[1.03] active:scale-95">
              לכל הקולקציה <ArrowLeft className="h-4 w-4" />
            </Link>
            <Link href="/fashion/c/dresses" className="rounded-full border bg-background/60 px-6 py-3 font-medium backdrop-blur transition hover:border-foreground/40">שמלות ערב</Link>
          </div>
          <dl className="mx-auto mt-10 flex max-w-sm justify-center gap-8 text-sm md:mx-0 md:justify-start">
            {[["41", "פריטים נבחרים"], ["₪300", "משלוח חינם מעל"], ["14", "ימים להחזרה"]].map(([n, t]) => (
              <div key={t}><dt className="sr-only">{t}</dt><dd className={`${serif.className} text-2xl font-bold`}>{n}</dd><dd className="text-xs text-muted-foreground">{t}</dd></div>
            ))}
          </dl>
        </div>

        {/* collage: tall photo + two stacked, offset; on phones a shorter version of the same */}
        <div className="grid h-[26rem] grid-cols-[1.25fr_1fr] gap-3 sm:h-[32rem] md:col-span-7 md:h-[38rem] md:gap-4">
          <Link href={`/fashion/p/${FEATURED}`} className={`group ${photo}`}>
            {a && <Image src={a} alt={p.name} fill priority sizes="(min-width: 768px) 33vw, 55vw" className="object-cover object-top transition duration-700 group-hover:scale-105" />}
            <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-2xl bg-background/85 px-3.5 py-2.5 text-sm shadow-sm backdrop-blur">
              <span className="truncate font-medium">{p.name}</span><b className="shrink-0">{money(cat)(fromPrice(cat, p))}</b>
            </span>
          </Link>
          <div className="flex flex-col gap-3 pt-10 md:gap-4 md:pt-16">
            <Link href="/fashion/p/satin-slip-dress" className={`group flex-1 ${photo}`}>
              {b && <Image src={b} alt="" fill priority sizes="(min-width: 768px) 26vw, 45vw" className="object-cover object-top transition duration-700 group-hover:scale-105" />}
            </Link>
            <Link href="/fashion/p/trench-coat" className={`group flex-[0.8] ${photo}`}>
              {c && <Image src={c} alt="" fill sizes="(min-width: 768px) 26vw, 45vw" className="object-cover object-top transition duration-700 group-hover:scale-105" />}
            </Link>
          </div>
        </div>
      </div>

      {/* fabric words strip (same seamless loop as the print hero: list twice, -50%) */}
      <div dir="ltr" aria-hidden="true" className="mt-12 w-full overflow-hidden border-y py-4 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] md:mt-16">
        <ul className="flex w-max animate-[hero-marquee_40s_linear_infinite] motion-reduce:animate-none">
          {[...WORDS, ...WORDS].map((w, i) => (
            <li key={i} className={`${serif.className} flex items-center gap-8 pe-8 text-2xl text-foreground/70 md:text-3xl`}>{w}<span className="text-base text-[#e0457b]">✦</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
