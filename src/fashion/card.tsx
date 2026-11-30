import Link from "next/link";
import Image from "next/image";
import { fromPrice, money, type Product } from "@/lib/catalog";
import { GlowCard } from "@/components/glow-card";
import { FASHION_CATALOG, gallery } from "./catalog";
import { LikeButton } from "./like-button";

export const NEW_IN = ["linen-wrap-dress", "oversized-blazer", "silk-blouse", "wide-leg-trousers", "leather-tote", "gold-hoops", "pleated-evening-dress", "trench-coat"];
/** photo corner ≈ the card's own corner (+5%, minus a little for the padding) so photo and card read as one shape */
export const PHOTO_R = "rounded-[calc(var(--radius-2xl)*1.05-0.25rem)] md:rounded-[calc(var(--radius-3xl)*1.05-0.25rem)]";
const SIZES = "(min-width: 1024px) 24vw, (min-width: 768px) 31vw, 46vw";

// Product card: packshot, and on hover the first model shot. Compact on phones (2 per row): name + price only.
export function FashionCard({ p, priority }: { p: Product; priority?: boolean }) {
  const [shot, model] = gallery(p.id);
  const sizes = p.options.find((o) => o.id === "size")?.values;
  return (
    <div className="relative h-full">
    <Link href={`/fashion/p/${p.id}`} className="group block h-full">
      <GlowCard inner="flex flex-col gap-2.5 p-2 md:gap-3 md:p-3">
        <div className={`relative aspect-[4/5] w-full overflow-hidden bg-muted/60 ${PHOTO_R}`}>
          {shot && <Image src={shot} alt={p.name} fill priority={priority} sizes={SIZES} className="object-cover transition duration-500 group-hover:scale-105" />}
          {model && <Image src={model} alt="" fill sizes={SIZES} className="object-cover opacity-0 transition duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />}
          {NEW_IN.includes(p.id) && <span className="absolute top-2 start-2 rounded-full bg-background/85 px-2 py-0.5 text-[11px] font-medium backdrop-blur">חדש</span>}
        </div>
        <div className="space-y-0.5 px-0.5 pb-0.5 md:space-y-1 md:px-1">
          <h3 className="truncate text-sm font-semibold md:text-base">{p.name}</h3>
          <p className="truncate text-sm text-muted-foreground max-md:hidden">{p.desc}</p>
          <div className="flex items-baseline justify-between gap-2">
            <b className="text-sm md:text-base">{money(FASHION_CATALOG)(fromPrice(FASHION_CATALOG, p))}</b>
            {sizes && <span className="truncate text-[11px] text-muted-foreground" dir="ltr">{sizes[0].title}–{sizes.at(-1)!.title}</span>}
          </div>
        </div>
      </GlowCard>
    </Link>
    {/* outside the link (no button inside <a>); sits on the photo's top corner */}
    <LikeButton productId={p.id} className="absolute top-3.5 end-3.5 md:top-5 md:end-5" />
    </div>
  );
}

/** Category filter chips (scroll sideways on phones). */
export function CategoryChips({ active }: { active?: string }) {
  const chip = (on: boolean) => `shrink-0 rounded-full border px-4 py-2 text-sm transition ${on ? "border-foreground bg-foreground text-background" : "hover:border-foreground/50"}`;
  return (
    <nav aria-label="קטגוריות" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
      <Link href="/fashion/products" aria-current={!active ? "page" : undefined} className={chip(!active)}>הכול</Link>
      {FASHION_CATALOG.categories.map((c) => <Link key={c.id} href={`/fashion/c/${c.id}`} aria-current={active === c.id ? "page" : undefined} className={chip(active === c.id)}>{c.name}</Link>)}
    </nav>
  );
}

export const GRID = "grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4";
