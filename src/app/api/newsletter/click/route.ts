import { HAS_DB } from "@/lib/db";
import { clickTarget, logMailEvent } from "@/lib/newsletter";
import { SITE_URL } from "@/lib/env";

// Link clicks in campaign mails: counted, then redirected — only to a URL that appears in that campaign (or the home page).
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams, c = Number(sp.get("c")), t = sp.get("t") ?? "", u = sp.get("u") ?? "";
  if (!HAS_DB || !Number.isInteger(c)) return Response.redirect(SITE_URL, 302);
  const to = await clickTarget(c, u).catch(() => SITE_URL);
  if (/^[\w-]{10,64}$/.test(t)) await logMailEvent(c, t, "click", to).catch(() => {});
  return Response.redirect(to, 302);
}
