import { db, HAS_DB } from "./db";
import { getCatalog } from "./catalog-store";
import { liveProducts, type Catalog, type Product } from "./catalog";
import { FASHION_CATALOG } from "@/fashion/catalog";
import { FASHION_ITEMS } from "@/fashion/products";

// Product tags + recommendations for both stores.
// Tags: generated from each product's texts (colour, material, style, cut, price band, category) — the admin can
// replace a product's tags (table product_tags). Recommendations for "product P, visitor V" score every other product:
//   0.40 co-interest  — sessions that viewed/carted/liked P and also that product (last 90 days; cart & like count ×3)
//   0.35 tag match    — Jaccard similarity of tags, +0.15 same category
//   0.15 personal     — tag match with what V viewed / carted / liked lately
//   0.10 popularity   — distinct viewers, last 30 days
// With no traffic yet, tags carry it alone. ponytail: computed per request with SQL (fine to ~1M events);
// precompute co-interest nightly into a table if the events table grows past that.
export type StoreId = "print" | "fashion";

const VOCAB: [string, RegExp][] = [
  // colours
  ["שחור", /black|שחור/i], ["לבן", /\bwhite|ivory|cream|לבן|שמנת/i], ["ורוד", /pink|rose|blush|ורוד/i], ["ירוק", /green|sage|olive|ירוק/i],
  ["כחול", /\bblue|navy|כחול/i], ["בז׳", /beige|camel|tan|champagne|nude|sand|בז/i], ["חום", /brown|cognac|chocolate|חום/i],
  ["זהב", /gold|זהב/i], ["אדום", /\bred\b|burgundy|אדום|בורדו/i], ["סגול", /lilac|lavender|purple|סגול/i], ["צהוב", /yellow|צהוב/i],
  // materials
  ["פשתן", /linen|פשתן/i], ["סאטן", /satin|סאטן/i], ["משי", /silk|משי/i], ["כותנה", /cotton|poplin|כותנה/i], ["ג׳ינס", /denim|ג׳ינס|ג'ינס/i],
  ["עור", /leather|עור\b/i], ["סריג", /knit|wool|cashmere|סריג|צמר/i], ["שיפון", /chiffon|voile|שיפון|וואל/i], ["קש", /straw|raffia|קש/i],
  ["פנינים", /pearl|פנינ/i], ["נייר", /paper|נייר|כרומו/i], ["מגנטי", /magnet|מגנט/i], ["בד", /fabric|canvas|קנבס/i],
  // style / occasion / cut
  ["ערב ואירועים", /evening|clutch|pleated|ערב|אירוע/i], ["קיץ", /linen|straw|sandal|voile|tank|קיץ/i], ["חורף", /coat|wool|teddy|quilted|sweater|חורף|סתיו/i],
  ["קלאסי", /trench|blazer|classic|קלאסי/i], ["אוברסייז", /oversized|אוברסייז/i], ["מידי", /\bmidi|מידי/i], ["מקסי", /maxi|מקסי/i], ["מיני", /\bmini\b|מיני/i],
  ["יומיומי", /tee|t-shirt|jeans|shopper|canvas|basic|בסיס|יומיומ/i], ["הדפס", /print|floral|stripe|פרחונ|פסים|הדפס/i],
  ["עסקי", /business|כרטיס ביקור|לוגו|עסק/i], ["מתנה", /gift|מתנה|ספל|mug/i], ["מיתוג", /brand|מיתוג|לוגו|sticker|מדבק/i],
];

const priceBand = (p: number) => (p < 150 ? "עד ₪150" : p < 300 ? "₪150–300" : "₪300+");

function autoTags(store: StoreId, p: Product, cat: Catalog): string[] {
  const c = cat.categories.find((x) => x.id === p.category);
  const item = store === "fashion" ? FASHION_ITEMS.find((x) => x.id === p.id) : undefined;
  const text = [p.name, p.desc, ...p.details, item?.en ?? ""].join(" ");
  const tags = new Set<string>(c ? [c.short ?? c.name] : []);
  for (const [t, re] of VOCAB) if (re.test(text)) tags.add(t);
  if (item) tags.add(priceBand(item.price));
  return [...tags];
}

async function catalogOf(store: StoreId) { return store === "fashion" ? FASHION_CATALOG : await getCatalog(); }

/** Every live product of a store with its tags (admin override if set) and auto tags. */
export async function productTags(store: StoreId) {
  const cat = await catalogOf(store);
  const over = new Map<string, string[]>();
  if (HAS_DB) {
    const sql = await db();
    for (const r of await sql<{ product_id: string; tags: string[] }[]>`select product_id, tags from product_tags where store = ${store}`) over.set(r.product_id, r.tags);
  }
  return liveProducts(cat).map((p) => { const auto = autoTags(store, p, cat); return { p, auto, tags: over.get(p.id) ?? auto, custom: over.has(p.id) }; });
}

const jaccard = (a: Set<string>, b: string[]) => { let i = 0; for (const x of b) if (a.has(x)) i++; const u = a.size + b.length - i; return u ? i / u : 0; };

/** Products ranked for (product?, visitor?) — best first, the product itself excluded. */
export async function recommend(store: StoreId, opts: { product?: string; visitor?: string; limit?: number }) {
  const all = await productTags(store);
  const seed = all.find((x) => x.p.id === opts.product);
  const seedTags = new Set(seed?.tags ?? []);
  const co = new Map<string, number>(), pop = new Map<string, number>(), mine = new Map<string, number>();
  if (HAS_DB) {
    const sql = await db();
    const [coRows, popRows, myRows] = await Promise.all([
      opts.product ? sql<{ id: string; w: number }[]>`
        with s as (select distinct session from events where store = ${store} and product_id = ${opts.product} and ts > now() - interval '90 days'
                   and type in ('page_view','add_to_cart','like'))
        select e.product_id as id, sum(case when e.type in ('add_to_cart','like') then 3 else 1 end)::float as w
        from events e join s using (session)
        where e.store = ${store} and e.product_id is not null and e.product_id <> ${opts.product} and e.type in ('page_view','add_to_cart','like')
        group by 1` : [],
      sql<{ id: string; n: number }[]>`select product_id as id, count(distinct visitor)::int as n from events
        where store = ${store} and type = 'page_view' and product_id is not null and ts > now() - interval '30 days' group by 1`,
      opts.visitor ? sql<{ id: string; w: number }[]>`select product_id as id, sum(case when type in ('add_to_cart','like') then 3 else 1 end)::float as w
        from (select product_id, type from events where visitor = ${opts.visitor} and store = ${store} and product_id is not null
              and type in ('page_view','add_to_cart','like') order by ts desc limit 60) t group by 1` : [],
    ]);
    for (const r of coRows) co.set(r.id, r.w);
    for (const r of popRows) pop.set(r.id, r.n);
    for (const r of myRows) mine.set(r.id, r.w);
  }
  const max = (m: Map<string, number>) => Math.max(1, ...m.values());
  const coMax = max(co), popMax = max(pop);
  // the visitor's taste: tag weights from what they looked at
  const taste = new Map<string, number>();
  for (const [id, w] of mine) for (const t of all.find((x) => x.p.id === id)?.tags ?? []) taste.set(t, (taste.get(t) ?? 0) + w);
  const tasteMax = max(taste);
  return all
    .filter((x) => x.p.id !== opts.product)
    .map((x) => {
      const tag = seed ? jaccard(seedTags, x.tags) + (x.p.category === seed.p.category ? 0.15 : 0) : 0;
      const personal = taste.size ? x.tags.reduce((s, t) => s + (taste.get(t) ?? 0), 0) / (tasteMax * Math.max(1, x.tags.length)) : 0;
      const score = 0.4 * ((co.get(x.p.id) ?? 0) / coMax) + 0.35 * Math.min(1, tag) + 0.15 * personal + 0.1 * ((pop.get(x.p.id) ?? 0) / popMax);
      return { id: x.p.id, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, opts.limit ?? 12);
}
