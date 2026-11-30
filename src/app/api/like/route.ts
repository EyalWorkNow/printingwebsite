import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { db, HAS_DB } from "@/lib/db";
import { FASHION_ITEMS } from "@/fashion/products";

// Fashion store likes: one per product per browser (anonymous visitor cookie). GET ?id= → count + mine; GET → my liked ids; POST {id} → toggle.
// ponytail: a visitor who clears cookies can like again — add account-bound likes if counts ever matter commercially
const IDS = new Set(FASHION_ITEMS.map((p) => p.id));
const VID = "atelier_vid";

async function visitor(create: boolean) {
  const jar = await cookies();
  let v = jar.get(VID)?.value;
  if (!v && create) { v = randomUUID(); jar.set(VID, v, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 365 * 2, path: "/" }); }
  return v && /^[0-9a-f-]{36}$/.test(v) ? v : undefined;
}

async function state(id: string, v?: string) {
  const sql = await db();
  const [r] = await sql<{ n: number; mine: boolean }[]>`select count(*)::int as n, coalesce(bool_or(visitor = ${v ?? ""}), false) as mine from likes where product_id = ${id}`;
  return { count: r.n, liked: r.mine };
}

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (id === null) { // no id → the products this visitor liked (hearts on the cards)
    const v = HAS_DB ? await visitor(false) : undefined;
    const sql = v && await db();
    const ids = sql ? (await sql<{ product_id: string }[]>`select product_id from likes where visitor = ${v}`).map((r) => r.product_id) : [];
    return Response.json({ ids }, { headers: { "Cache-Control": "no-store" } });
  }
  if (!IDS.has(id)) return Response.json({ error: "unknown product" }, { status: 404 });
  if (!HAS_DB) return Response.json({ count: 0, liked: false });
  return Response.json(await state(id, await visitor(false)), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const { id } = await req.json().catch(() => ({}));
  if (typeof id !== "string" || !IDS.has(id)) return Response.json({ error: "unknown product" }, { status: 404 });
  if (!HAS_DB) return Response.json({ error: "likes unavailable" }, { status: 503 });
  const v = (await visitor(true))!;
  const sql = await db();
  const del = await sql`delete from likes where product_id = ${id} and visitor = ${v}`;
  if (!del.count) await sql`insert into likes (product_id, visitor) values (${id}, ${v}) on conflict do nothing`;
  return Response.json(await state(id, v));
}
