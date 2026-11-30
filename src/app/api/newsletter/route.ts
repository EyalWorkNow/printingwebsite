import { HAS_DB } from "@/lib/db";
import { subscribe } from "@/lib/newsletter";

// Newsletter signup (footer form in both stores): POST { email, store, consent: true, source? }.
export async function POST(req: Request) {
  if (!HAS_DB) return Response.json({ error: "ההרשמה לא זמינה כרגע" }, { status: 503 });
  const b = await req.json().catch(() => ({})) as { email?: unknown; store?: unknown; consent?: unknown; source?: unknown; hp?: unknown };
  if (b.hp) return Response.json({ ok: true }); // honeypot field filled → bot; pretend success
  if (b.store !== "print" && b.store !== "fashion") return Response.json({ error: "store" }, { status: 400 });
  if (b.consent !== true) return Response.json({ error: "יש לאשר קבלת דיוור" }, { status: 400 });
  const err = await subscribe(b.store, b.email, typeof b.source === "string" ? b.source : "footer");
  if (err) return Response.json({ error: "כתובת המייל לא תקינה" }, { status: 400 });
  return Response.json({ ok: true });
}
