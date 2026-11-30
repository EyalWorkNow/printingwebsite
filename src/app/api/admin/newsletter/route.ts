import { db } from "@/lib/db";

// CSV export of a store's subscribers (/api/admin/* is admin-only — see proxy.ts).
export async function GET(req: Request) {
  const store = new URL(req.url).searchParams.get("store") === "fashion" ? "fashion" : "print";
  const sql = await db();
  const rows = await sql<{ email: string; status: string; source: string | null; created_at: Date; unsubscribed_at: Date | null }[]>`
    select email, status, source, created_at, unsubscribed_at from subscribers where store = ${store} order by created_at desc`;
  const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = ["email,status,source,subscribed_at,unsubscribed_at", ...rows.map((r) => [r.email, r.status, r.source, r.created_at.toISOString(), r.unsubscribed_at?.toISOString()].map(cell).join(","))].join("\n");
  return new Response("﻿" + csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="subscribers-${store}.csv"` } });
}
