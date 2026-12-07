"use client";

import { useActionState, useEffect, useRef } from "react";
import { Check } from "lucide-react";
import { submitLead } from "./actions";
import { campaignPlans } from "./plans";
import { campaignCopy, campaignPath, type CampaignLocale } from "./copy";
import { campaignEvent } from "./campaign-tracking";
import styles from "./sales.module.css";

const field = "w-full rounded-xl border border-input bg-background text-foreground px-4 py-3 font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function LeadForm({ lang, preview }: { lang: CampaignLocale; preview: boolean }) {
  const t = campaignCopy[lang];
  const [result, action, pending] = useActionState(submitLead, null, campaignPath(lang));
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
        {result.status === "preview" ? t.formValid : t.formSent}
      </p>
    );
  }

  const error = result?.status === "error" ? result : null;

  return (
    <form action={action} className="grid gap-4" aria-busy={pending} onInput={() => { if (!started.current) { started.current = true; campaignEvent("campaign_form_start", "contact"); } }}>
      {preview && <p className={styles.formNote}>{t.formPreview}</p>}
      <div key={error?.attempt} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 font-medium">
            {t.fullName}
            <input name="name" autoComplete="name" required minLength={2} maxLength={80} className={field} defaultValue={error?.values.name ?? ""} />
          </label>
          <label className="grid gap-1.5 font-medium">
            {t.phone}
            <input name="phone" type="tel" autoComplete="tel" dir="ltr" required maxLength={25} className={`${field} ${lang === "en" ? "text-left" : "text-right"}`} defaultValue={error?.values.phone ?? ""} />
          </label>
        </div>
        <label className="grid gap-1.5 font-medium">
          {t.whichPlan}
          <select name="plan" required className={field} defaultValue={error?.values.plan ?? ""}>
            <option value="" disabled>{t.choosePlan}</option>
            {campaignPlans(lang).map(({ id, name, price, period }) => (
              <option key={id} value={id}>{name} · {price} {period}</option>
            ))}
          </select>
        </label>
      </div>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button type="submit" disabled={pending} className={styles.primary + " disabled:opacity-60"}>
        {pending ? t.sending : t.submit}
      </button>
      <div aria-live="polite">
        {error && <p className={styles.error}>{t[error.message]}</p>}
      </div>
    </form>
  );
}
