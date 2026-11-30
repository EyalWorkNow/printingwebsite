import { HAS_DB } from "@/lib/db";
import { logMailEvent } from "@/lib/newsletter";

// 1×1 open pixel in campaign mails. ponytail: Apple Mail privacy pre-fetches images, so opens are an upper bound.
const GIF = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams, c = Number(sp.get("c")), t = sp.get("t") ?? "";
  if (HAS_DB && Number.isInteger(c) && /^[\w-]{10,64}$/.test(t)) await logMailEvent(c, t, "open").catch(() => {});
  return new Response(GIF, { headers: { "Content-Type": "image/gif", "Cache-Control": "no-store" } });
}
