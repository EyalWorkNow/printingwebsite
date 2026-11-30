"use client";

import { useState } from "react";
import { track } from "@/lib/track";

// Footer newsletter signup (both stores). Explicit consent checkbox (Israeli anti-spam law); hidden honeypot for bots.
// ponytail: Hebrew + English texts only — the print shop's other languages get English.
const T = {
  he: { title: "הצטרפו לרשימת התפוצה", text: "מבצעים, חדשים וקופונים — ישר למייל.", email: "כתובת מייל", consent: "אני מאשר/ת קבלת דיוור ועדכונים במייל", cta: "הרשמה", ok: "נרשמת בהצלחה! שלחנו לך מייל.", err: "משהו השתבש, נסו שוב" },
  en: { title: "Join our newsletter", text: "Deals, new products and coupons — straight to your inbox.", email: "Email address", consent: "I agree to receive marketing emails", cta: "Subscribe", ok: "You're subscribed! Check your inbox.", err: "Something went wrong, try again" },
};

export function NewsletterForm({ store, lang = "he", title }: { store: "print" | "fashion"; lang?: string; title?: string }) {
  const t = lang === "he" ? T.he : T.en;
  const [state, setState] = useState<"" | "busy" | "ok" | string>("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("busy");
    try {
      const r = await (await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ store, email: f.get("email"), consent: f.get("consent") === "on", hp: f.get("company"), source: "footer" }) })).json();
      if (r.error) return setState(r.error);
      setState("ok"); track("newsletter_signup");
    } catch { setState(t.err); }
  }
  if (state === "ok") return <p className="rounded-2xl border px-4 py-3 text-sm text-foreground" role="status">{t.ok}</p>;
  return (
    <form onSubmit={submit} className="space-y-2">
      <p className="font-medium text-foreground/80">{title ?? t.title}</p>
      <p>{t.text}</p>
      <div className="flex gap-2">
        <input name="email" type="email" required autoComplete="email" placeholder={t.email} aria-label={t.email} dir="ltr"
          className="min-w-0 flex-1 rounded-full border border-input bg-background px-4 py-2 text-sm text-foreground outline-none focus:border-foreground/50" />
        <button disabled={state === "busy"} className="shrink-0 rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background disabled:opacity-60">{t.cta}</button>
      </div>
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <label className="flex items-start gap-2 text-xs"><input name="consent" type="checkbox" required className="mt-0.5" />{t.consent}</label>
      {state && state !== "busy" && <p className="text-xs text-red-600 dark:text-red-400" role="alert">{state}</p>}
    </form>
  );
}
