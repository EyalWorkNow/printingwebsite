import { db, HAS_DB } from "@/lib/db";

// Analytics intake (lib/track.ts → here). Anonymous: random visitor/session ids, no IP stored.
// Validates shape and sizes at the trust boundary; a batch is at most 50 events.
// ponytail: no per-visitor rate limit and no retention job — add both if the events table grows past a few million rows.
const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp/i;
const ID = /^[0-9a-f-]{36}$/;
const TYPE = /^[a-z_]{2,32}$/;

export async function POST(req: Request) {
  if (!HAS_DB || BOT.test(req.headers.get("user-agent") ?? "")) return new Response(null, { status: 204 });
  const b = await req.json().catch(() => null) as { store?: string; visitor?: string; session?: string; events?: unknown[] } | null;
  if (!b || (b.store !== "print" && b.store !== "fashion") || !ID.test(b.visitor ?? "") || !ID.test(b.session ?? "") || !Array.isArray(b.events)) return new Response(null, { status: 400 });
  const now = Date.now();
  const rows = b.events.slice(0, 50).flatMap((x) => {
    const e = x as { type?: unknown; path?: unknown; product?: unknown; dur?: unknown; props?: unknown; t?: unknown };
    if (typeof e.type !== "string" || !TYPE.test(e.type)) return [];
    const props = e.props && typeof e.props === "object" ? JSON.stringify(e.props) : "{}";
    const t = typeof e.t === "number" && Math.abs(now - e.t) < 86_400_000 ? e.t : now; // client clock, sanity-bounded
    return [{
      ts: new Date(t), store: b.store!, visitor: b.visitor!, session: b.session!, type: e.type,
      path: typeof e.path === "string" ? e.path.slice(0, 200) : null,
      product_id: typeof e.product === "string" && /^[\w-]{1,80}$/.test(e.product) ? e.product : null,
      dur_ms: typeof e.dur === "number" && e.dur >= 0 ? Math.min(Math.round(e.dur), 7_200_000) : null,
      props: props.length <= 2000 ? props : "{}",
    }];
  });
  if (rows.length) {
    const sql = await db();
    await sql`insert into events ${sql(rows.map((r) => ({ ...r, props: sql.json(JSON.parse(r.props)) })), "ts", "store", "visitor", "session", "type", "path", "product_id", "dur_ms", "props")}`;
  }
  return new Response(null, { status: 204 });
}
