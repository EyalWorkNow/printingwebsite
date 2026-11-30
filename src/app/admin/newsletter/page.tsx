import { Suspense } from "react";
import { connection } from "next/server";
import { NoDb, Spinner } from "@/components/admin/common";
import { AdminHeader } from "@/components/admin-header";
import { HAS_DB, db } from "@/lib/db";
import { Box, StorePicker, Table, fmtN, pct, storeOf } from "../analytics/ui";
import { deleteCampaign, setSubscriber } from "./actions";
import { AddSubscriber, Composer } from "./forms";

// Newsletter admin for both stores (?store=print|fashion&q=): stats, compose/test/send, campaign history with opens and
// clicks, subscriber list (search, unsubscribe/reactivate/delete, add, CSV export). Hebrew-only screen.
export const maxDuration = 300; // sending a campaign runs inside the action — see lib/newsletter.ts

export default function NewsletterPage({ searchParams }: PageProps<"/admin/newsletter">) {
  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-6" dir="rtl" lang="he">
      <AdminHeader active="newsletter" />
      <Suspense fallback={<Spinner />}><Body searchParams={searchParams} /></Suspense>
    </main>
  );
}

const date = (d: unknown) => d ? new Date(d as string).toLocaleString("he-IL", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Jerusalem" }) : "—";

async function Body({ searchParams }: { searchParams: PageProps<"/admin/newsletter">["searchParams"] }) {
  await connection();
  if (!HAS_DB) return <NoDb />;
  const sp = (await searchParams) as Record<string, string | undefined>;
  const store = storeOf(sp.store), q = (sp.q ?? "").trim().slice(0, 100), edit = Number(sp.edit) || 0;
  const sql = await db();
  const [[st], campaigns, subs] = await Promise.all([
    sql`select count(*) filter (where status = 'active')::int active, count(*) filter (where status <> 'active')::int gone,
          count(*) filter (where status = 'active' and created_at > now() - interval '7 days')::int wk,
          count(*) filter (where status = 'active' and created_at > now() - interval '30 days')::int mo from subscribers where store = ${store}`,
    sql`select c.*, (select count(distinct token) from newsletter_events e where e.campaign_id = c.id and kind = 'open')::int opens,
          (select count(distinct token) from newsletter_events e where e.campaign_id = c.id and kind = 'click')::int clicks
        from campaigns c where store = ${store} order by coalesce(sent_at, created_at) desc limit 50`,
    sql`select id, email, status, source, created_at from subscribers where store = ${store} ${q ? sql`and email ilike ${"%" + q + "%"}` : sql``} order by created_at desc limit 300`,
  ]);
  const draft = campaigns.find((c) => c.id === edit && !c.sent_at);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">ניוזלייטר</h1>
        <StorePicker base="/admin/newsletter" store={store} />
      </div>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["מנויים פעילים", st.active], ["הצטרפו השבוע", st.wk], ["הצטרפו החודש", st.mo], ["הסירו את עצמם", st.gone]].map(([t, n]) => (
          <Box key={t as string} title={t as string}><p className="text-2xl font-semibold">{fmtN(n as number)}</p></Box>
        ))}
      </section>

      <Box title={draft ? `עריכת טיוטה — ${draft.subject}` : "דיוור חדש"}>
        <Composer store={store} active={st.active} draft={draft ? { id: draft.id, subject: draft.subject, body: draft.body } : undefined} />
      </Box>

      <Box title="דיוורים">
        <Table head={["נושא", "סטטוס", "נמענים", "נפתח", "הקליקו", "נכשלו", ""]} empty="עוד לא נוצרו דיוורים"
          rows={campaigns.map((c) => [
            c.subject, c.sent_at ? `נשלח ${date(c.sent_at)}` : "טיוטה", fmtN(c.recipients),
            c.sent_at ? `${fmtN(c.opens)} (${pct(c.recipients ? c.opens / c.recipients : 0)})` : "—",
            c.sent_at ? `${fmtN(c.clicks)} (${pct(c.recipients ? c.clicks / c.recipients : 0)})` : "—", c.failed ? fmtN(c.failed) : "",
            c.sent_at ? "" : (
              <span key="a" className="flex gap-2">
                <a href={`?store=${store}&edit=${c.id}`} className="underline">עריכה</a>
                <form action={deleteCampaign}><input type="hidden" name="id" value={c.id} /><button className="text-red-600 underline dark:text-red-400">מחיקה</button></form>
              </span>
            ),
          ])} />
      </Box>

      <Box title="מנויים">
        <div className="flex flex-wrap items-center gap-3">
          <form className="flex gap-2"><input type="hidden" name="store" value={store} />
            <input name="q" defaultValue={q} placeholder="חיפוש לפי מייל" className="rounded-lg border border-input bg-transparent px-3 py-1.5 text-sm" /></form>
          <a href={`/api/admin/newsletter?store=${store}`} className="rounded-lg border px-3 py-1.5 text-sm">ייצוא CSV</a>
          <AddSubscriber store={store} />
        </div>
        <Table head={["מייל", "סטטוס", "מקור", "הצטרפות", ""]} empty="אין מנויים עדיין"
          rows={subs.map((s) => [
            <span key="e" dir="ltr">{s.email}</span>, s.status === "active" ? "פעיל" : "הוסר", s.source === "admin" ? "נוסף ידנית" : s.source === "footer" ? "טופס באתר" : s.source ?? "", date(s.created_at),
            <form key="f" action={setSubscriber} className="flex gap-2"><input type="hidden" name="id" value={s.id} />
              <button name="op" value={s.status === "active" ? "off" : "on"} className="underline">{s.status === "active" ? "הסרה" : "החזרה"}</button>
              <button name="op" value="delete" className="text-red-600 underline dark:text-red-400">מחיקה לצמיתות</button>
            </form>,
          ])} />
      </Box>
    </div>
  );
}
