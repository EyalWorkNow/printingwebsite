"use server";

import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { sendCampaign, subscribe } from "@/lib/newsletter";
import { storeOf } from "../analytics/ui";

// Newsletter admin actions. Every one re-checks admin rights (server actions are public endpoints).
async function admin() { const u = await currentUser(); if (!u?.isAdmin) throw new Error("unauthorized"); return u; }
const done = () => revalidatePath("/admin/newsletter");

export type Result = { ok?: string; error?: string; id?: number } | undefined;

/** Save a campaign; intent = draft | test (to me) | send (to all active subscribers). */
export async function saveCampaign(_: Result, form: FormData): Promise<Result> {
  const me = await admin();
  const store = storeOf(String(form.get("store"))), subject = String(form.get("subject") ?? "").trim().slice(0, 200), body = String(form.get("body") ?? "").trim().slice(0, 20000);
  if (!subject || !body) return { error: "צריך נושא ותוכן" };
  const sql = await db();
  let id = Number(form.get("id")) || 0;
  if (id) await sql`update campaigns set subject = ${subject}, body = ${body} where id = ${id} and sent_at is null`;
  else id = (await sql<{ id: number }[]>`insert into campaigns (store, subject, body) values (${store}, ${subject}, ${body}) returning id`)[0].id;
  try {
    const intent = form.get("intent");
    if (intent === "test") { await sendCampaign(id, me.email); done(); return { ok: `מייל בדיקה נשלח אל ${me.email}`, id }; }
    if (intent === "send") { const r = await sendCampaign(id); done(); return { ok: `נשלח ל־${r.sent} נמענים${r.failed ? ` · ${r.failed} נכשלו` : ""}` }; }
  } catch (e) { done(); return { error: (e as Error).message, id }; }
  done();
  return { ok: "הטיוטה נשמרה", id };
}

export async function deleteCampaign(form: FormData) {
  await admin();
  const sql = await db();
  await sql`delete from campaigns where id = ${Number(form.get("id"))} and sent_at is null`;
  done();
}

export async function setSubscriber(form: FormData) {
  await admin();
  const sql = await db(), id = Number(form.get("id")), op = form.get("op");
  if (op === "delete") await sql`delete from subscribers where id = ${id}`;
  else if (op === "off") await sql`update subscribers set status = 'unsubscribed', unsubscribed_at = now() where id = ${id}`;
  else await sql`update subscribers set status = 'active', unsubscribed_at = null where id = ${id}`;
  done();
}

export async function addSubscriber(_: Result, form: FormData): Promise<Result> {
  await admin();
  if (form.get("consent") !== "on") return { error: "אפשר להוסיף רק מי שאישר/ה לקבל דיוור" };
  const err = await subscribe(storeOf(String(form.get("store"))), form.get("email"), "admin");
  done();
  return err ? { error: "כתובת מייל לא תקינה" } : { ok: "נוסף/ה לרשימה" };
}
