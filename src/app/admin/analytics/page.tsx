import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { NoDb, Spinner } from "@/components/admin/common";
import { AdminHeader } from "@/components/admin-header";
import { GlowCard } from "@/components/glow-card";
import { HAS_DB } from "@/lib/db";
import { breakdowns, campaignFunnel, overview, pages, products, sessions } from "@/lib/analytics";
import { productTags, type StoreId } from "@/lib/recs";
import { NoTrackToggle } from "./no-track";
import { Bars, Box, Ms, StorePicker, Table, fmtN, pct, storeOf, daysOf } from "./ui";

// Analytics for both stores (?store=print|fashion&days=1|7|30|90). Hebrew-only screen.
// ponytail: admin analytics UI is Hebrew only (the owner's language) — the nav tab is translated, the screen isn't.
export default function AnalyticsPage({ searchParams }: PageProps<"/admin/analytics">) {
  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-6" dir="rtl" lang="he">
      <AdminHeader active="analytics" />
      <Suspense fallback={<Spinner />}><Body searchParams={searchParams} /></Suspense>
    </main>
  );
}

const DOW = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];

async function Body({ searchParams }: { searchParams: PageProps<"/admin/analytics">["searchParams"] }) {
  await connection();
  if (!HAS_DB) return <NoDb />;
  const sp = (await searchParams) as Record<string, string | undefined>;
  const store: StoreId = storeOf(sp.store), days = daysOf(sp.days);
  const [o, pg, pr, br, ss, tags, campaign] = await Promise.all([overview(store, days), pages(store, days), products(store, days), breakdowns(store, days), sessions(store, days), productTags(store), store === "print" ? campaignFunnel(days) : []]);
  const k = o.kpi as Record<string, number>, f = o.funnel as Record<string, number>;
  const names = new Map(tags.map((t) => [t.p.id, t.p.name]));
  const productHref = (id: string) => `${store === "fashion" ? "/fashion" : ""}/p/${id}`;
  const heat = new Map((o.heat as { dow: number; h: number; n: number }[]).map((r) => [`${r.dow}-${r.h}`, r.n]));
  const heatMax = Math.max(1, ...heat.values());
  const steps: [string, number][] = [["כניסות (סשנים)", f.sessions], ["צפו במוצר", f.product], ["הוסיפו לסל", f.cart], ["הגיעו לקופה", f.checkout], ["הזמינו", f.ordered]];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">אנליטיקס</h1>
        <StorePicker base="/admin/analytics" store={store} days={days} />
      </div>

      {store === "print" && <Box title="דף המכירה לבתי דפוס · לפי מקור וקמפיין">
        <Table head={["מקור", "קמפיין", "ביקורים", "התחילו טופס", "לידים שנשלחו", "שיעור ליד", "לחצו לוואטסאפ"]}
          rows={campaign.map((r) => [r.source, r.campaign, fmtN(r.visits), fmtN(r.starts), fmtN(r.leads), pct(r.visits ? r.leads / r.visits : 0), fmtN(r.whatsapp)])}
          empty="אין אירועי קמפיין בתקופה שנבחרה" />
        <p className="mt-2 text-xs text-muted-foreground">הספירה לפי ביקורים. קליק לוואטסאפ אינו ליד מאומת.</p>
      </Box>}

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {([
          ["מבקרים ייחודיים", fmtN(k.visitors), `${fmtN(k.returning)} חוזרים`],
          ["ביקורים (סשנים)", fmtN(k.sessions), `${k.pps.toFixed(1)} דפים לביקור`],
          ["צפיות בדפים", fmtN(k.pageviews), `${fmtN(k.clicks)} קליקים`],
          ["משך ביקור ממוצע", <Ms key="m" ms={k.avg_ms} />, `נטישה מיידית ${pct(k.bounce)}`],
          ["הוספות לסל", fmtN(k.carts), `${fmtN(k.likes)} לייקים`],
          ["הזמנות", fmtN(k.orders), `המרה ${pct(k.sessions ? f.ordered / k.sessions : 0)}`],
          ["הכנסות", `₪${fmtN(Math.round(k.revenue))}`, "לא כולל מבוטלות"],
          ["אירועים שנאספו", fmtN(k.events), `${days === 1 ? "24 שעות" : `${days} ימים`} אחרונים`],
        ] as const).map(([t, v, sub]) => (
          <GlowCard key={t} inner="space-y-1 p-4"><p className="text-xs text-muted-foreground">{t}</p><p className="text-2xl font-semibold">{v}</p><p className="text-xs text-muted-foreground">{sub}</p></GlowCard>
        ))}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Box title="מבקרים וצפיות ליום">
          <Bars rows={(o.daily as { d: string; v: number; pv: number }[]).map((r) => ({ label: r.d.slice(5), a: r.pv, b: r.v }))} legend={["צפיות", "מבקרים"]} />
        </Box>
        <Box title="משפך המכירה">
          <ul className="space-y-2">
            {steps.map(([t, n], i) => (
              <li key={t} className="space-y-1">
                <div className="flex justify-between text-sm"><span>{t}</span><span className="tabular-nums">{fmtN(n)}{i > 0 && <span className="text-muted-foreground"> · {pct(steps[i - 1][1] ? n / steps[i - 1][1] : 0)} מהשלב הקודם</span>}</span></div>
                <div className="h-2.5 rounded-full bg-muted"><div className="h-full rounded-full bg-[#b23d8a] dark:bg-[#f0a6cf]" style={{ width: `${f.sessions ? (n / f.sessions) * 100 : 0}%` }} /></div>
              </li>
            ))}
          </ul>
        </Box>
      </div>

      <Box title="מוצרים — צפיות, זמן שהייה ופעולות">
        <Table head={["מוצר", "צפיות", "צופים", "זמן ממוצע", "זמן כולל", "לסל", "הוסר", "לייקים", "תמונות/זום", "בחירת מידה", "ניסו בלי מידה", "מהמלצות", "צפייה→סל"]}
          rows={(pr as unknown as Record<string, number & string>[]).map((r) => [
            <Link key="n" href={productHref(r.id)} target="_blank" className="hover:underline">{names.get(r.id) ?? r.id}</Link>,
            fmtN(r.views), fmtN(r.uniq), <Ms key="a" ms={r.avg_ms} />, <Ms key="t" ms={r.total_ms} />, fmtN(r.carts), fmtN(r.removed), fmtN(r.likes), fmtN(r.photos), fmtN(r.sizes), fmtN(r.blocked), fmtN(r.rec_clicks), pct(r.uniq ? r.carts / r.uniq : 0),
          ])} empty="עדיין אין צפיות במוצרים בתקופה הזו" />
        <p className="mt-3 text-xs text-muted-foreground">תגיות המוצרים (בסיס אלגוריתם ההמלצות) — <Link href={`/admin/analytics/tags?store=${store}`} className="underline">ניהול תגיות והמלצות</Link></p>
      </Box>

      <Box title="דפים">
        <Table head={["דף", "צפיות", "ייחודיים", "זמן ממוצע", "גלילה ממוצעת", "דף נחיתה"]}
          rows={(pg as unknown as Record<string, number & string>[]).map((r) => [<span key="p" dir="ltr" className="font-mono text-xs">{r.path}</span>, fmtN(r.views), fmtN(r.uniq), <Ms key="m" ms={r.avg_ms} />, `${Math.round(r.scroll)}%`, fmtN(r.entries)])} empty="אין נתונים" />
      </Box>

      <div className="grid gap-4 lg:grid-cols-3">
        <Box title="מקורות תנועה"><Table head={["מקור", "כניסות"]} rows={br.sources.map((r) => [String(r.k), fmtN(r.n as number)])} empty="אין נתונים" /></Box>
        <Box title="מכשירים"><Table head={["מכשיר", "ביקורים"]} rows={br.devices.map((r) => [({ mobile: "טלפון", tablet: "טאבלט", desktop: "מחשב" } as Record<string, string>)[String(r.k)] ?? String(r.k), fmtN(r.n as number)])} empty="אין נתונים" /></Box>
        <Box title="כל סוגי הפעולות"><Table head={["פעולה", "כמות"]} rows={br.types.map((r) => [<span key="t" dir="ltr" className="font-mono text-xs">{String(r.k)}</span>, fmtN(r.n as number)])} empty="אין נתונים" /></Box>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Box title="על מה לוחצים (כפתורים וקישורים)"><Table head={["כפתור / קישור", "קליקים", "אנשים"]} rows={br.clicks.map((r) => [String(r.k), fmtN(r.n as number), fmtN(r.u as number)])} empty="אין נתונים" /></Box>
        <Box title="מתי גולשים (צפיות לפי יום ושעה)">
          <div className="overflow-x-auto">
            <table className="text-[10px]" dir="ltr">
              <tbody>
                {DOW.map((d, dow) => (
                  <tr key={d}><th className="pe-1 text-end font-normal text-muted-foreground">{d}</th>
                    {Array.from({ length: 24 }, (_, h) => { const n = heat.get(`${dow}-${h}`) ?? 0; return <td key={h} title={`${d} ${h}:00 — ${n}`} className="h-4 w-4 rounded-sm" style={{ background: n ? `rgb(178 61 138 / ${0.12 + 0.88 * (n / heatMax)})` : "var(--muted)" }} />; })}
                  </tr>
                ))}
                <tr><td />{Array.from({ length: 24 }, (_, h) => <td key={h} className="text-center text-muted-foreground">{h % 6 ? "" : h}</td>)}</tr>
              </tbody>
            </table>
          </div>
        </Box>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Box title="קופונים"><Table head={["קוד", "הופעל", "נדחה"]} rows={br.coupons.map((r) => [<b key="c" dir="ltr">{String(r.k)}</b>, fmtN(r.ok as number), fmtN(r.bad as number)])} empty="לא הוזנו קופונים" /></Box>
        <Box title="מידות שנבחרו"><Table head={["מידה", "בחירות"]} rows={br.sizes.map((r) => [String(r.k), fmtN(r.n as number)])} empty="אין נתונים" /></Box>
        <Box title="שגיאות שהגולשים פגשו"><Table head={["שגיאה", "פעמים"]} rows={br.errors.map((r) => [<span key="e" className="text-xs">{String(r.k)}</span>, fmtN(r.n as number)])} empty="אין שגיאות 🎉" /></Box>
      </div>

      <Box title="ביקורים אחרונים — לחיצה פותחת את המסלול המלא">
        <Table head={["התחלה", "דפים", "פעולות", "משך", "מקור", "מכשיר", "סל", "הזמנה", ""]}
          rows={(ss as unknown as Record<string, string & number & boolean>[]).map((r) => [
            new Date(r.start).toLocaleString("he-IL", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Jerusalem" }), fmtN(r.pv), fmtN(r.n), <Ms key="d" ms={r.d} />, r.src ?? "ישיר",
            ({ mobile: "טלפון", tablet: "טאבלט", desktop: "מחשב" } as Record<string, string>)[r.device] ?? "—", r.cart ? "✓" : "", r.ordered ? "✓" : "",
            <Link key="j" href={`/admin/analytics/session/${r.session}`} className="text-sm underline underline-offset-4">מסלול</Link>,
          ])} empty="אין ביקורים בתקופה הזו" />
      </Box>

      <Box title="המעקב">
        <div className="space-y-3 text-sm text-muted-foreground">
          <p>המעקב אנונימי: לכל דפדפן מזהה אקראי, בלי שמות, מיילים או כתובות IP. לא נאספים נתונים מבוטים, מדפדפנים עם Global Privacy Control, ומדפדפן שסומן כאן.</p>
          <NoTrackToggle />
        </div>
      </Box>
    </div>
  );
}
