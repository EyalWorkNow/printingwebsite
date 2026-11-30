import { randomBytes } from "node:crypto";
import { db } from "./db";
import { transport } from "./order-email";
import { SITE_URL } from "./env";
import type { StoreId } from "./recs";

// Newsletter for both stores: subscribers (with consent, one row per store+email, unsubscribe token) and campaigns.
// Every mail carries a personal unsubscribe link + List-Unsubscribe header (Israeli anti-spam law, Gmail/Yahoo rules).
// ponytail: sends one by one over the shop's SMTP (Gmail ≈ 500 recipients/day) inside the admin request —
// move to a mailing service (Resend/SES) + background job when the list grows past a few hundred.
export const BRAND: Record<StoreId, string> = { print: "דפוס", fashion: "Atelier" };
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

export async function subscribe(store: StoreId, emailIn: unknown, source: string) {
  const email = String(emailIn ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) return "email" as const;
  const sql = await db();
  const [r] = await sql<{ token: string; status: string; fresh: boolean }[]>`
    insert into subscribers (store, email, token, source) values (${store}, ${email}, ${randomBytes(18).toString("base64url")}, ${source.slice(0, 40)})
    on conflict (store, email) do update set status = 'active', unsubscribed_at = null
    returning token, status, (xmax = 0) as fresh`;
  if (r.fresh) await sendWelcome(store, email, r.token).catch((e) => console.warn("[newsletter] welcome mail failed:", e?.message));
  return null;
}

export async function unsubscribe(token: string) {
  const sql = await db();
  const [r] = await sql<{ store: StoreId; email: string }[]>`update subscribers set status = 'unsubscribed', unsubscribed_at = now()
    where token = ${token} returning store, email`;
  return r ?? null;
}

const unsubUrl = (token: string) => `${SITE_URL}/api/newsletter/unsubscribe?t=${token}`;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** Plain text → simple HTML: paragraphs, line breaks, links. */
const html = (text: string, link: (u: string) => string) => esc(text).split(/\n{2,}/).map((p) => `<p style="margin:0 0 16px">${p.replace(/\n/g, "<br>").replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${esc(link(u.replace(/&amp;/g, "&")))}" style="color:#b23d8a">${u}</a>`)}</p>`).join("");

/** Click-through link: counted, then redirected (only to URLs that appear in the campaign, or the store home). */
const clickUrl = (c: number | undefined, token: string, u: string) => (c ? `${SITE_URL}/api/newsletter/click?${new URLSearchParams({ c: String(c), t: token, u })}` : u);

export function renderMail(store: StoreId, subject: string, body: string, token: string, campaign?: number) {
  const home = `${SITE_URL}${store === "fashion" ? "/fashion" : "/"}`, brand = BRAND[store];
  const link = (u: string) => clickUrl(campaign, token, u);
  return {
    subject,
    html: `<!doctype html><html lang="he" dir="rtl"><body style="margin:0;background:#f6f3f1;font-family:Arial,Helvetica,sans-serif;color:#1f1c1b">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:20px;padding:32px 28px;text-align:right">
<tr><td style="font-size:26px;font-weight:700;padding-bottom:20px"><a href="${home}" style="color:#1f1c1b;text-decoration:none">${brand}<span style="color:#e0457b">.</span></a></td></tr>
<tr><td style="font-size:16px;line-height:1.65">${html(body, link)}</td></tr>
<tr><td style="padding-top:12px"><a href="${esc(link(home))}" style="display:inline-block;background:#1f1c1b;color:#fff;text-decoration:none;border-radius:999px;padding:12px 26px;font-weight:600">לאתר</a></td></tr>
</table>
<p style="font-size:12px;color:#8a837f;margin:16px 0 0">קיבלת את המייל כי נרשמת לעדכונים של ${brand}. <a href="${unsubUrl(token)}" style="color:#8a837f">להסרה מרשימת התפוצה</a></p>
</td></tr></table>${campaign ? `<img src="${SITE_URL}/api/newsletter/open?c=${campaign}&t=${token}" width="1" height="1" alt="" style="display:block">` : ""}</body></html>`,
    text: `${body}\n\n${home}\n\n—\nלהסרה מרשימת התפוצה: ${unsubUrl(token)}`,
    headers: { "List-Unsubscribe": `<${unsubUrl(token)}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  };
}

async function sendWelcome(store: StoreId, to: string, token: string) {
  const tr = await transport();
  if (!tr) return;
  const m = renderMail(store, `ברוכים הבאים ל־${BRAND[store]}`, store === "fashion"
    ? "תודה שנרשמת!\n\nמעכשיו תהיי הראשונה לשמוע על קולקציות חדשות, מבצעים וקופונים שמגיעים רק לרשימת התפוצה.\n\nבינתיים, קוד במתנה להזמנה הראשונה: WELCOME10 — 10% הנחה."
    : "תודה שנרשמת!\n\nנעדכן אותך במבצעים, מוצרים חדשים וטיפים להדפסה מושלמת.", token);
  await tr.t.sendMail({ from: tr.from(BRAND[store]), to, ...m });
}

/** Sends a saved campaign to every active subscriber of its store (or only to `testTo`). */
export async function sendCampaign(id: number, testTo?: string) {
  const sql = await db();
  const [c] = await sql<{ id: number; store: StoreId; subject: string; body: string; sent_at: Date | null }[]>`select * from campaigns where id = ${id}`;
  if (!c) throw new Error("הקמפיין לא נמצא");
  const tr = await transport();
  if (!tr) throw new Error("SMTP_URL לא מוגדר — אי אפשר לשלוח מיילים");
  if (testTo) { await tr.t.sendMail({ from: tr.from(BRAND[c.store]), to: testTo, ...renderMail(c.store, `[בדיקה] ${c.subject}`, c.body, "test") }); return { sent: 1, failed: 0 }; }
  if (c.sent_at) throw new Error("הקמפיין כבר נשלח");
  await sql`update campaigns set sent_at = now() where id = ${id}`; // claim first: a double click can't send twice
  const subs = await sql<{ email: string; token: string }[]>`select email, token from subscribers where store = ${c.store} and status = 'active' order by id`;
  let sent = 0, failed = 0;
  for (const s of subs) {
    try { await tr.t.sendMail({ from: tr.from(BRAND[c.store]), to: s.email, ...renderMail(c.store, c.subject, c.body, s.token, c.id) }); sent++; }
    catch (e) { failed++; console.warn("[newsletter]", s.email, (e as Error).message); }
  }
  await sql`update campaigns set recipients = ${sent}, failed = ${failed} where id = ${id}`;
  return { sent, failed };
}

/** Open pixel / link click from a campaign mail (one row per hit; reports count distinct recipients). */
export async function logMailEvent(campaign: number, token: string, kind: "open" | "click", url?: string) {
  const sql = await db();
  const [ok] = await sql`select 1 from subscribers s join campaigns c on c.store = s.store where s.token = ${token} and c.id = ${campaign}`;
  if (ok) await sql`insert into newsletter_events (campaign_id, token, kind, url) values (${campaign}, ${token}, ${kind}, ${url ?? null})`;
}
/** Only redirect to a URL the campaign itself contains, or the store home — never an open redirect. */
export async function clickTarget(campaign: number, u: string) {
  const sql = await db();
  const [c] = await sql<{ body: string; store: StoreId }[]>`select body, store from campaigns where id = ${campaign}`;
  const home = `${SITE_URL}${c?.store === "fashion" ? "/fashion" : "/"}`;
  return c && (u === home || c.body.includes(u)) ? u : home;
}
