import { HAS_DB } from "@/lib/db";
import { BRAND, unsubscribe } from "@/lib/newsletter";

// Unsubscribe link from every newsletter mail (GET → confirmation page) and one-click unsubscribe (POST, RFC 8058).
async function handle(req: Request) {
  const t = new URL(req.url).searchParams.get("t") ?? "";
  const r = HAS_DB && /^[\w-]{10,64}$/.test(t) ? await unsubscribe(t) : null;
  return r;
}
export async function POST(req: Request) { await handle(req); return new Response(null, { status: 204 }); }
export async function GET(req: Request) {
  const r = await handle(req);
  const msg = r ? `הכתובת הוסרה מרשימת התפוצה של ${BRAND[r.store]}. לא נשלח אלייך יותר דיוור.` : "הקישור לא תקף או שהכתובת כבר הוסרה.";
  return new Response(`<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>הסרה מרשימת התפוצה</title>
<body style="font-family:Arial,sans-serif;background:#f6f3f1;display:grid;place-items:center;min-height:100vh;margin:0"><div style="background:#fff;border-radius:20px;padding:32px;max-width:420px;text-align:center">
<h1 style="font-size:22px">הסרה מרשימת התפוצה</h1><p>${msg}</p><a href="/" style="color:#b23d8a">חזרה לאתר</a></div></body></html>`, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
