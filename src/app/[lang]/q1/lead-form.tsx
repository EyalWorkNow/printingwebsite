"use client";

import { useActionState, useEffect, useRef } from "react";
import { Check } from "lucide-react";
import { submitLead } from "./actions";
import { plans } from "./plans";
import { campaignEvent } from "./campaign-tracking";
import styles from "./sales.module.css";

const field = "w-full rounded-xl border border-input bg-background text-foreground px-4 py-3 font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function LeadForm({ preview }: { preview: boolean }) {
  const [result, action, pending] = useActionState(submitLead, null, "/q1");
  const confirmation = useRef<HTMLParagraphElement>(null);
  const measured = useRef(false);
  const started = useRef(false);

  useEffect(() => {
    if (result?.status === "sent" || result?.status === "preview") confirmation.current?.focus();
    if (result?.status === "sent" && !measured.current) {
      measured.current = true;
      campaignEvent("campaign_lead", "confirmed", true);
    }
  }, [result]);

  if (result?.status === "sent" || result?.status === "preview") {
    return (
      <p ref={confirmation} role="status" tabIndex={-1} className="flex items-center gap-3 rounded-xl border border-border bg-background p-4 font-medium">
        <Check aria-hidden="true" className="size-5 shrink-0" />
        {result.status === "preview" ? "הטופס תקין. זו תצוגה מקדימה, ולכן הפרטים לא נשלחו." : "תודה! הפרטים התקבלו ונחזור אליכם בהקדם."}
      </p>
    );
  }

  const error = result?.status === "error" ? result : null;

  return (
    <form action={action} className="grid gap-4" aria-busy={pending} onInput={() => { if (!started.current) { started.current = true; campaignEvent("campaign_form_start", "contact"); } }}>
      {preview && <p className={styles.formNote}>תצוגה מקדימה: הטופס לא שולח פרטים.</p>}
      <div key={error?.attempt} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 font-medium">
            שם מלא
            <input name="name" autoComplete="name" required minLength={2} maxLength={80} className={field} defaultValue={error?.values.name ?? ""} />
          </label>
          <label className="grid gap-1.5 font-medium">
            טלפון לחזרה
            <input name="phone" type="tel" autoComplete="tel" dir="ltr" required maxLength={25} className={`${field} text-right`} defaultValue={error?.values.phone ?? ""} />
          </label>
        </div>
        <label className="grid gap-1.5 font-medium">
          איזה מסלול מעניין אתכם?
          <select name="plan" required className={field} defaultValue={error?.values.plan ?? ""}>
            <option value="" disabled>בחרו מסלול</option>
            {plans.map(({ id, name, price, period }) => (
              <option key={id} value={id}>{name} · {price} {period}</option>
            ))}
          </select>
        </label>
      </div>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button type="submit" disabled={pending} className={styles.primary + " disabled:opacity-60"}>
        {pending ? "שולחים…" : "תאמו איתי שיחה"}
      </button>
      <div aria-live="polite">
        {error && <p className={styles.error}>{error.message}</p>}
      </div>
    </form>
  );
}
