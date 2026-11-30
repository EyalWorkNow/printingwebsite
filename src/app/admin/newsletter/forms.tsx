"use client";

import { useActionState, useState } from "react";
import { addSubscriber, saveCampaign, type Result } from "./actions";

// Compose / test / send a campaign. "Send to all" asks for confirmation with the recipient count.
export function Composer({ store, active, draft }: { store: string; active: number; draft?: { id: number; subject: string; body: string } }) {
  const [res, act, busy] = useActionState<Result, FormData>(saveCampaign, undefined);
  const [body, setBody] = useState(draft?.body ?? "");
  return (
    <form action={act} key={draft?.id ?? "new"} className="space-y-3">
      <input type="hidden" name="store" value={store} />
      {(res?.id ?? draft?.id) && <input type="hidden" name="id" value={res?.id ?? draft?.id} />}
      <input name="subject" required defaultValue={draft?.subject} placeholder="נושא המייל" className="w-full rounded-lg border border-input bg-transparent px-3 py-2" />
      <textarea name="body" required rows={10} value={body} onChange={(e) => setBody(e.target.value)} placeholder={"תוכן המייל — טקסט רגיל. שורה ריקה = פסקה חדשה. קישורים (https://…) הופכים ללחיצים ונספרים.\nקישור להסרה מהרשימה מתווסף אוטומטית."}
        className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm leading-relaxed" />
      <div className="flex flex-wrap items-center gap-2">
        <button name="intent" value="draft" disabled={busy} className="rounded-lg border px-4 py-2 text-sm">שמירת טיוטה</button>
        <button name="intent" value="test" disabled={busy} className="rounded-lg border px-4 py-2 text-sm">שליחת בדיקה אליי</button>
        <button name="intent" value="send" disabled={busy || !active} className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-50"
          onClick={(e) => { if (!confirm(`לשלוח את הדיוור ל־${active} מנויים פעילים? אי אפשר לבטל אחרי השליחה.`)) e.preventDefault(); }}>
          {busy ? "שולח…" : `שליחה ל־${active} מנויים`}
        </button>
        {res?.ok && <span className="text-sm text-emerald-700 dark:text-emerald-400" role="status">{res.ok}</span>}
        {res?.error && <span className="text-sm text-red-600 dark:text-red-400" role="alert">{res.error}</span>}
      </div>
    </form>
  );
}

export function AddSubscriber({ store }: { store: string }) {
  const [res, act, busy] = useActionState<Result, FormData>(addSubscriber, undefined);
  return (
    <form action={act} className="flex flex-wrap items-center gap-2 text-sm">
      <input type="hidden" name="store" value={store} />
      <input name="email" type="email" required placeholder="הוספת מייל" dir="ltr" className="rounded-lg border border-input bg-transparent px-3 py-1.5" />
      <label className="flex items-center gap-1 text-xs"><input name="consent" type="checkbox" /> אישר/ה לקבל דיוור</label>
      <button disabled={busy} className="rounded-lg border px-3 py-1.5">הוספה</button>
      {res?.ok && <span className="text-emerald-700 dark:text-emerald-400">{res.ok}</span>}
      {res?.error && <span className="text-red-600 dark:text-red-400">{res.error}</span>}
    </form>
  );
}
