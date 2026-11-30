"use server";

import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { storeOf } from "./ui";

// Product tag overrides (table product_tags). Empty / "reset" → back to the automatic tags.
export async function saveTags(form: FormData) {
  if (!await isAdmin()) throw new Error("unauthorized");
  const store = storeOf(String(form.get("store"))), id = String(form.get("id") ?? "");
  if (!/^[\w-]{1,80}$/.test(id)) throw new Error("bad id");
  const tags = [...new Set(String(form.get("tags") ?? "").split(/[,\n]/).map((t) => t.trim().slice(0, 40)).filter(Boolean))].slice(0, 30);
  const sql = await db();
  if (form.get("reset") || !tags.length) await sql`delete from product_tags where store = ${store} and product_id = ${id}`;
  else await sql`insert into product_tags (store, product_id, tags) values (${store}, ${id}, ${tags}) on conflict (store, product_id) do update set tags = excluded.tags`;
  revalidatePath("/admin/analytics/tags");
}
