import Link from "next/link";
import Image from "next/image";

// Editorial hero for the fashion home: a warm stone panel, heavy 3-line headline + two buttons on one side, the cut-out
// model (public/fashion/hero-model.webp, transparent) standing on the panel's bottom edge on the other. The panel stays
// light in dark mode too — it's a photo backdrop, and the cut-out's hair edge is matted for a light ground.
// Then a running strip of fabric words.
const WORDS = ["סאטן", "פשתן", "משי", "שיפון", "סריג", "ג׳ינס", "פנינים", "זהב", "קשמיר", "עור"];

export function FashionHero() {
  return (
    <section>
      <div className="relative grid overflow-hidden rounded-3xl bg-[#ebe8e3] text-[#161514] md:min-h-[36rem] md:grid-cols-2">
        <div className="relative z-10 flex flex-col justify-center px-6 pt-10 pb-4 sm:px-10 md:py-16 md:ps-14 lg:ps-16">
          <h1 className="text-5xl leading-[0.95] font-black tracking-tight sm:text-6xl lg:text-7xl">
            סטייל<br />מודרני<br />לכל יום
          </h1>
          <p className="mt-6 max-w-sm text-lg leading-relaxed text-[#3d3a37]">בגדים מוקפדים לארון בטוח, נקי ועכשווי.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/fashion/products" className="rounded-md bg-[#2b2826] px-7 py-3 text-sm font-semibold tracking-wide text-white transition hover:bg-black">לקנייה</Link>
            <Link href="/fashion/c/dresses" className="rounded-md border border-[#2b2826] px-7 py-3 text-sm font-semibold tracking-wide transition hover:bg-[#2b2826] hover:text-white">לקולקציה החדשה</Link>
          </div>
        </div>
        <div className="relative h-[22rem] sm:h-[28rem] md:h-auto">
          <Image src="/fashion/hero-model.webp" alt="דוגמנית בחולצת סאטן בורדו" fill priority sizes="(min-width: 768px) 50vw, 100vw"
            className="object-contain object-bottom md:object-[left_bottom]" />
        </div>
      </div>

      {/* fabric words strip (same seamless loop as the print hero: list twice, -50%) */}
      <div dir="ltr" aria-hidden="true" className="mt-10 w-full overflow-hidden border-y py-4 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] md:mt-14">
        <ul className="flex w-max animate-[hero-marquee_40s_linear_infinite] motion-reduce:animate-none">
          {[...WORDS, ...WORDS].map((w, i) => (
            <li key={i} className="flex items-center gap-8 pe-8 text-xl font-semibold tracking-wide text-foreground/60 md:text-2xl">{w}<span className="text-sm text-[#e0457b]">✦</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
