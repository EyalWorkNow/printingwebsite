import Link from "next/link";
import Image from "next/image";
import { DitherRidges } from "./ridges";

// Fashion home hero, near edge-to-edge and full-height: a pastel dithered mountain range with drifting mist (ridges.tsx), the cut-out model
// (public/fashion/hero-model.webp) standing on the bottom edge, and a big light wordmark + text in the top corner.
// Stays light in dark mode: it's a photo backdrop and the cut-out's hair edge is matted for a light ground.
export function FashionHero() {
  return (
    // breaks out of the page container to the viewport, leaving a 0.75rem gutter
    // on md+ it also slides up under the sticky header (main py-8 + 64px header − 0.75rem gutter = 5.25rem), so the navbar sits inside it
    <section className="relative mx-[calc(50%-50vw+0.75rem)] -mt-2 h-[42rem] overflow-hidden rounded-[2rem] bg-[#fbf7f4] text-[#1f1c1b] sm:h-[46rem] md:-mt-[5.25rem] md:h-[calc(100svh-1.5rem)] md:min-h-[46rem]">
      <DitherRidges />

      <div className="relative z-10 flex flex-col items-start px-6 pt-10 sm:px-10 md:absolute md:top-28 md:start-12 md:max-w-md md:px-0 md:pt-0 lg:start-20">
        <p dir="ltr" className="text-6xl leading-none font-extralight tracking-[0.06em] sm:text-7xl lg:text-8xl">Atelier</p>
        <h1 className="mt-4 text-lg font-semibold sm:text-xl">אופנת נשים מודרנית, בגוונים רכים.</h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#4a4542] sm:text-base">שמלות, ז׳קטים, תיקים ותכשיטים בבדים טבעיים ובגזרות נקיות — בגדים שמרגישים טוב כמו שהם נראים.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/fashion/products" className="rounded-full bg-[#1f1c1b] px-7 py-3 text-sm font-semibold text-white transition hover:bg-black">לקנייה</Link>
          <Link href="/fashion/c/dresses" className="rounded-full border border-[#1f1c1b]/70 bg-white/40 px-7 py-3 text-sm font-semibold backdrop-blur transition hover:bg-white/70">לקולקציה החדשה</Link>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-[58%] md:top-16 md:bottom-0 md:end-[6%] md:start-auto md:h-auto md:w-[58%] lg:end-[10%]">
        <Image src="/fashion/hero-model.webp" alt="דוגמנית בחולצת סאטן בורדו" fill priority sizes="(min-width: 768px) 58vw, 100vw" className="object-contain object-bottom" />
      </div>
    </section>
  );
}
