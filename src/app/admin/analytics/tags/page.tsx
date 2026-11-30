import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { NoDb, Spinner } from "@/components/admin/common";
import { AdminHeader } from "@/components/admin-header";
import { HAS_DB } from "@/lib/db";
import { productTags, recommend } from "@/lib/recs";
import { saveTags } from "../actions";
import { Box, StorePicker, storeOf } from "../ui";

// Product tags (the recommendation engine's content signal): automatic from each product's texts, editable per product.
// ?preview=<id> shows what the engine recommends next to that product, with scores.
export default function TagsPage({ searchParams }: PageProps<"/admin/analytics/tags">) {
  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-6" dir="rtl" lang="he">
      <AdminHeader active="analytics" />
      <Suspense fallback={<Spinner />}><Body searchParams={searchParams} /></Suspense>
    </main>
  );
}

async function Body({ searchParams }: { searchParams: PageProps<"/admin/analytics/tags">["searchParams"] }) {
  await connection();
  if (!HAS_DB) return <NoDb />;
  const sp = (await searchParams) as Record<string, string | undefined>;
  const store = storeOf(sp.store);
  const all = await productTags(store);
  const preview = all.find((x) => x.p.id === sp.preview);
  const recs = preview ? await recommend(store, { product: preview.p.id, limit: 8 }) : [];
  const name = new Map(all.map((x) => [x.p.id, x.p.name]));
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><Link href={`/admin/analytics?store=${store}`} className="text-sm text-muted-foreground hover:text-foreground">→ חזרה לאנליטיקס</Link><h1 className="text-2xl font-bold">תגיות מוצרים והמלצות</h1></div>
        <StorePicker base="/admin/analytics/tags" store={store} />
      </div>
      <p className="text-sm text-muted-foreground">התגיות נוצרות אוטומטית מהשם, התיאור והפרטים של כל מוצר (צבע, חומר, סגנון, גזרה, טווח מחיר, קטגוריה). אפשר לערוך — מופרדות בפסיק. ההמלצות משקללות: 40% עניין משותף (מי שצפה/הוסיף לסל/אהב את המוצר הזה ואת ההוא), 35% תגיות משותפות, 15% הטעם האישי של הגולש, 10% פופולריות.</p>
      {preview && (
        <Box title={`מה יומלץ ליד „${preview.p.name}"`}>
          <ol className="grid gap-1 text-sm sm:grid-cols-2">{recs.map((r, i) => <li key={r.id}>{i + 1}. {name.get(r.id)} <span className="text-xs text-muted-foreground tabular-nums">({r.score.toFixed(2)})</span></li>)}</ol>
        </Box>
      )}
      <Box title={`${all.length} מוצרים`}>
        <ul className="divide-y">
          {all.map(({ p, auto, tags, custom }) => (
            <li key={p.id} className="grid gap-2 py-3 md:grid-cols-[14rem_1fr]">
              <div className="space-y-1">
                <p className="font-medium">{p.name}</p>
                <p className="text-xs text-muted-foreground">{custom ? "תגיות ידניות" : "אוטומטי"} · <Link href={`?store=${store}&preview=${p.id}`} className="underline">תצוגת המלצות</Link></p>
              </div>
              <form action={saveTags} className="flex flex-wrap items-center gap-2">
                <input type="hidden" name="store" value={store} /><input type="hidden" name="id" value={p.id} />
                <input name="tags" defaultValue={tags.join(", ")} aria-label={`תגיות — ${p.name}`} className="min-w-0 flex-1 rounded-lg border border-input bg-transparent px-3 py-1.5 text-sm" />
                <button className="rounded-lg bg-foreground px-3 py-1.5 text-sm text-background">שמירה</button>
                {custom && <button name="reset" value="1" className="rounded-lg border px-3 py-1.5 text-sm" title={auto.join(", ")}>חזרה לאוטומטי</button>}
              </form>
            </li>
          ))}
        </ul>
      </Box>
    </div>
  );
}
