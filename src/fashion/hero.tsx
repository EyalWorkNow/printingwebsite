import Link from "next/link";
import Image from "next/image";

// Fashion home hero, near edge-to-edge: a pastel "flowing paths" artwork (the 21st.dev Background Paths idea — two
// mirrored fans of curves drawing themselves — recoloured pastel, CSS-only) on a soft mesh gradient, the cut-out model
// (public/fashion/hero-model.webp) standing on the bottom edge, and a big light wordmark + text in the top corner.
// Stays light in dark mode: it's a photo backdrop and the cut-out's hair edge is matted for a light ground.
const COLORS = ["#f4a6c6", "#c4b5fd", "#a7e3c9", "#fbc9a4", "#e9a8e0"];

function Paths({ side }: { side: 1 | -1 }) {
  return (
    <svg viewBox="0 0 696 316" fill="none" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => {
        const x = i * 5 * side, y = i * 6;
        return (
          <path key={i} className="fx-path" pathLength={1} stroke={COLORS[i % COLORS.length]} strokeWidth={0.6 + i * 0.05}
            style={{ animationDuration: `${18 + (i % 7) * 3}s`, animationDelay: `${-i * 1.3}s`, opacity: 0.35 + (i % 5) * 0.1 }}
            d={`M${-380 - x} ${-189 - y}C${-380 - x} ${-189 - y} ${-312 - x} ${216 - y} ${152 - x} ${343 - y}C${616 - x} ${470 - y} ${684 - x} ${875 - y} ${684 - x} ${875 - y}`} />
        );
      })}
    </svg>
  );
}

export function FashionHero() {
  return (
    // breaks out of the page container to the viewport, leaving a 0.75rem gutter
    <section className="relative mx-[calc(50%-50vw+0.75rem)] -mt-2 h-[38rem] overflow-hidden rounded-[2rem] text-[#1f1c1b] sm:h-[42rem] md:h-[44rem]"
      style={{ background: "radial-gradient(60% 70% at 85% 15%, #fde4ee 0%, transparent 70%), radial-gradient(55% 60% at 10% 90%, #e7e0ff 0%, transparent 70%), radial-gradient(50% 50% at 50% 50%, #e5f6ee 0%, transparent 75%), #fbf7f4" }}>
      <Paths side={1} />
      <Paths side={-1} />

      <div className="relative z-10 flex flex-col items-start px-6 pt-10 sm:px-10 md:absolute md:top-12 md:start-12 md:max-w-md md:px-0 md:pt-0 lg:start-20 lg:top-16">
        <p dir="ltr" className="text-6xl leading-none font-extralight tracking-[0.06em] sm:text-7xl lg:text-8xl">Atelier</p>
        <h1 className="mt-4 text-lg font-semibold sm:text-xl">אופנת נשים מודרנית, בגוונים רכים.</h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#4a4542] sm:text-base">שמלות, ז׳קטים, תיקים ותכשיטים בבדים טבעיים ובגזרות נקיות — בגדים שמרגישים טוב כמו שהם נראים.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/fashion/products" className="rounded-full bg-[#1f1c1b] px-7 py-3 text-sm font-semibold text-white transition hover:bg-black">לקנייה</Link>
          <Link href="/fashion/c/dresses" className="rounded-full border border-[#1f1c1b]/70 bg-white/40 px-7 py-3 text-sm font-semibold backdrop-blur transition hover:bg-white/70">לקולקציה החדשה</Link>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-[58%] md:inset-y-0 md:end-[6%] md:start-auto md:h-auto md:w-[58%] lg:end-[10%]">
        <Image src="/fashion/hero-model.webp" alt="דוגמנית בחולצת סאטן בורדו" fill priority sizes="(min-width: 768px) 58vw, 100vw" className="object-contain object-bottom" />
      </div>
    </section>
  );
}
