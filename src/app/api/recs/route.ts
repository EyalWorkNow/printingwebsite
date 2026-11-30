import { recommend } from "@/lib/recs";

// Recommendations for the "you may also like" rows: GET ?store=print|fashion&product=<id>&visitor=<uuid> → { ids }.
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const store = sp.get("store");
  if (store !== "print" && store !== "fashion") return Response.json({ error: "store" }, { status: 400 });
  const product = sp.get("product") ?? undefined, visitor = sp.get("visitor") ?? undefined;
  const ranked = await recommend(store, {
    product: product && /^[\w-]{1,80}$/.test(product) ? product : undefined,
    visitor: visitor && /^[0-9a-f-]{36}$/.test(visitor) ? visitor : undefined,
  }).catch(() => []);
  return Response.json({ ids: ranked.map((r) => r.id) }, { headers: { "Cache-Control": "private, max-age=60" } });
}
