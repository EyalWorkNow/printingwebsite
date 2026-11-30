import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NoDb, Spinner } from "@/components/admin/common";
import { AdminHeader } from "@/components/admin-header";
import { HAS_DB } from "@/lib/db";
import { journey } from "@/lib/analytics";
import { Box, Ms, STORE_NAME, fmtN } from "../../ui";

// One visit, end to end: every event in order (page, time on page, clicks, cart, likes…) + the visitor's other visits.
export default function SessionPage({ params }: PageProps<"/admin/analytics/session/[id]">) {
  return (
    <main className="mx-auto max-w-4xl space-y-8 px-4 py-6" dir="rtl" lang="he">
      <AdminHeader active="analytics" />
      <Suspense fallback={<Spinner />}><Body params={params} /></Suspense>
    </main>
  );
}

const NAMES: Record<string, string> = {
  page_view: "נכנס לדף", page_leave: "יצא מהדף", click: "לחץ", add_to_cart: "הוסיף לסל", remove_from_cart: "הסיר מהסל", like: "לייק", unlike: "ביטל לייק",
  image_zoom: "הגדיל תמונה", photo_view: "החליף תמונה", size_select: "בחר מידה", add_blocked_no_size: "ניסה להוסיף בלי מידה", coupon_apply: "הפעיל קופון",
  coupon_invalid: "קופון לא תקף", checkout_step: "התקדם בקופה", order_placed: "ביצע הזמנה", order_error: "שגיאה בהזמנה", rec_click: "לחץ על המלצה",
  copy: "העתיק טקסט", image_save_attempt: "ניסה לשמור תמונה", js_error: "שגיאת דף", newsletter_signup: "נרשם לניוזלייטר",
};
const time = (d: unknown) => new Date(d as string).toLocaleTimeString("he-IL", { timeZone: "Asia/Jerusalem" });

async function Body({ params }: { params: PageProps<"/admin/analytics/session/[id]">["params"] }) {
  await connection();
  if (!HAS_DB) return <NoDb />;
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const j = await journey(id);
  if (!j) notFound();
  const store = j.events[0].store as "print" | "fashion";
  const h = j.hist as Record<string, number & string>;
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Link href={`/admin/analytics?store=${store}`} className="text-sm text-muted-foreground hover:text-foreground">→ חזרה לאנליטיקס</Link>
        <h1 className="text-2xl font-bold">מסלול ביקור · {STORE_NAME[store]}</h1>
        <p className="text-sm text-muted-foreground">{new Date(j.events[0].ts as string).toLocaleString("he-IL", { dateStyle: "full", timeStyle: "short", timeZone: "Asia/Jerusalem" })} · {fmtN(j.events.length)} פעולות</p>
      </div>
      <Box title="המבקר הזה">
        <p className="text-sm">{fmtN(h.sessions)} ביקורים · {fmtN(h.pv)} צפיות בדפים · {fmtN(h.orders)} הזמנות · ראשון: {new Date(h.first).toLocaleDateString("he-IL")} · אחרון: {new Date(h.last).toLocaleDateString("he-IL")}</p>
        {j.others.length > 1 && <div className="flex flex-wrap gap-2">{j.others.map((o) => (
          <Link key={o.session as string} href={`/admin/analytics/session/${o.session}`} className={`rounded-full border px-3 py-1 text-xs ${o.session === id ? "border-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            {new Date(o.start as string).toLocaleDateString("he-IL")} · {o.pv as number} דפים
          </Link>))}</div>}
      </Box>
      <Box title="ציר הזמן">
        <ol className="relative space-y-2 border-s ps-5">
          {j.events.map((e, i) => {
            const p = e.props as Record<string, unknown>;
            const extra = e.type === "click" ? String(p.label ?? "") : e.type === "page_leave" ? `גלילה ${p.scroll ?? 0}%` : e.type === "page_view" && p.entry ? `נחת מ־${p.utm_source ?? p.ref ?? "ישיר"} · ${p.device}` :
              p.code ? String(p.code) : p.size ? `מידה ${p.size}` : p.step ? `שלב ${p.step}` : p.order ? `הזמנה ${p.order}` : p.msg ? String(p.msg) : "";
            return (
              <li key={i} className="relative text-sm">
                <span className={`absolute -start-[1.6rem] top-1.5 h-2.5 w-2.5 rounded-full ${e.type === "order_placed" ? "bg-emerald-500" : e.type === "add_to_cart" ? "bg-[#b23d8a]" : e.type === "page_view" ? "bg-foreground" : "bg-muted-foreground/40"}`} />
                <span className="me-2 text-xs text-muted-foreground tabular-nums">{time(e.ts)}</span>
                <b className="font-medium">{NAMES[e.type as string] ?? e.type as string}</b>
                {e.type === "page_view" && <span dir="ltr" className="ms-2 font-mono text-xs">{e.path as string}</span>}
                {e.product_id && e.type !== "page_view" ? <span className="ms-2 text-xs text-muted-foreground">({e.product_id as string})</span> : null}
                {e.dur_ms != null && <span className="ms-2 text-xs text-muted-foreground">שהה <Ms ms={e.dur_ms as number} /></span>}
                {extra && <span className="ms-2 text-xs text-muted-foreground">{extra}</span>}
              </li>
            );
          })}
        </ol>
      </Box>
    </div>
  );
}
