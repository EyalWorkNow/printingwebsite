"use client";

import { useEffect, useId, useState, type ChangeEvent } from "react";
import { ArrowLeft, Check, ImageUp, PackageCheck, Sparkles } from "lucide-react";
import { campaignCopy, type CampaignLocale } from "./copy";
import { LOCALE_META } from "@/i18n/config";
import { managedPrice } from "./plans";
import { campaignEvent } from "./campaign-tracking";
import styles from "./sales.module.css";

const formatFor = (lang: CampaignLocale) => new Intl.NumberFormat(LOCALE_META[lang].intl, { maximumFractionDigits: 2 });
const shekels = (format: Intl.NumberFormat, value: number) => `${format.format(value)} ₪`;

export function OrderDemo({ lang = "he" }: { lang?: CampaignLocale }) {
  const t = campaignCopy[lang];
  const format = formatFor(lang);
  const steps = [t.demoPrice, t.demoArtwork, t.demoAi, t.demoSummary];
  const [step, setStep] = useState(0);
  const [qty, setQty] = useState(50);
  const [art, setArt] = useState("");
  const [fileError, setFileError] = useState("");
  const [chat, setChat] = useState<number | null>(null);
  const demoId = useId();

  useEffect(() => () => { if (art) URL.revokeObjectURL(art); }, [art]);
  const unit = qty >= 100 ? 11 : qty >= 50 ? 12 : 14;
  function choose(index: number) {
    if (index === step) return;
    setStep(index);
    campaignEvent("campaign_demo_step", ["pricing", "art", "ai", "summary"][index]);
  }
  function loadArt(e: ChangeEvent<HTMLInputElement>) {
    const image = e.currentTarget.files?.[0];
    e.currentTarget.value = "";
    if (!image) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(image.type) || image.size > 5 * 1024 * 1024) {
      setFileError(t.demoFileType);
      return;
    }
    setFileError("");
    setArt(URL.createObjectURL(image));
    campaignEvent("campaign_demo_step", "art_preview");
  }

  return (
    <section id="demo" className={styles.demo} aria-label={t.demoLabel}>
      <div className={styles.demoTop}><span><i /> {t.demoExample}</span><span className={styles.previewPill}>{t.demoOnly}</span></div>
      <div className={styles.demoControls} role="group" aria-label={t.demoChoose}>
        {steps.map((label, i) => <button key={label} type="button" aria-pressed={step === i} aria-controls={demoId} onClick={() => choose(i)}><bdi>{i + 1}</bdi><span>{label}</span></button>)}
      </div>
      <div className={styles.demoBody} id={demoId}>
        {step < 2 && <>
          <div className={styles.productCanvas}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={styles.productPhoto} src="/mockups/mug.webp" alt={t.demoPhoto} width="660" height="550" fetchPriority="high" />
            <div className={styles.printOverlay}>{art
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={art} alt={t.demoArtAlt} onError={() => { setArt(""); setFileError(t.demoFileError); }} />
              : <span aria-hidden="true">{t.demoYourBrand}</span>}</div>
            <span className={styles.canvasTag}>{t.demoCanvas}</span>
          </div>
          {step === 0 ? <div className={styles.demoData}>
            <div><p className={styles.demoCaption}>{t.demoProductExample}</p><label htmlFor={demoId + "-qty"}>{t.demoQty}</label><select id={demoId + "-qty"} value={qty} onChange={e => { setQty(Number(e.target.value)); campaignEvent("campaign_demo_step", "quantity"); }}><option value="25">{format.format(25)} {t.demoUnits}</option><option value="50">{format.format(50)} {t.demoUnits}</option><option value="100">{format.format(100)} {t.demoUnits}</option></select></div>
            <div aria-live="polite"><p className={styles.demoCaption}>{t.demoEstimate}</p><strong><bdi>{shekels(format, qty * unit)}</bdi></strong><p className={styles.demoCaption}><bdi>{shekels(format, unit)}</bdi> {t.demoPerUnit}</p></div>
          </div> : <div className={styles.demoArt}>
            <label className={styles.upload}><ImageUp size={17} aria-hidden="true" /> {t.demoPickFile}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={loadArt} /></label>
            {art && <button type="button" className={styles.textButton} onClick={() => setArt("")}>{t.demoRemove}</button>}
            <p className={styles.demoCaption}>{t.demoLocal}</p>
            {fileError && <p role="alert" className={styles.error}>{fileError}</p>}
          </div>}
        </>}
        {step === 2 && <div className={styles.chatDemo}>
          <p className={styles.demoCaption}><Sparkles size={16} aria-hidden="true" /> {t.demoSampleChat}</p>
          <div className={styles.chatPrompts} role="group" aria-label={t.demoPrompts}>
            {[t.demoPrompt1, t.demoPrompt2].map((item, i) => <button type="button" key={item} aria-pressed={chat === i} onClick={() => { setChat(i); campaignEvent("campaign_demo_step", "ai_example"); }}>{item}</button>)}
          </div>
          <p className={styles.chatReply} aria-live="polite">{chat === 0 ? t.demoReply1 : chat === 1 ? t.demoReply2 : t.demoReplyDefault}</p>
        </div>}
        {step === 3 && <div className={styles.demoSummary}>
          <PackageCheck size={32} aria-hidden="true" />
          <h3>{t.demoSummaryTitle}</h3>
          <dl><div><dt>{t.demoProduct}</dt><dd>{t.demoMug}</dd></div><div><dt>{t.demoQty}</dt><dd>{format.format(qty)} {t.demoUnits}</dd></div><div><dt>{t.demoArt}</dt><dd>{art ? t.demoSelectedImage : t.demoSampleArt}</dd></div><div><dt>{t.demoSamplePrice}</dt><dd><bdi>{shekels(format, qty * unit)}</bdi></dd></div></dl>
          <p className={styles.demoCaption}>{t.demoNoOrder}</p>
        </div>}
      </div>
      <div className={styles.demoBottom}>
        <span><Check size={15} aria-hidden="true" /> {t.demoNoQuote}</span>
        {step < steps.length - 1 && <button type="button" className={styles.textButton} onClick={() => choose(step + 1)}>{t.demoNext} <ArrowLeft className={styles.inlineArrow} size={16} aria-hidden="true" /></button>}
      </div>
    </section>
  );
}

const assumptions = [
  { key: "orders", label: "calcOrders", max: 100000 },
  { key: "minutes", label: "calcMinutes", max: 1440 },
  { key: "remain", label: "calcRemain", max: 1440 },
  { key: "wage", label: "calcWage", max: 100000 },
] as const;
const blank = { orders: "", minutes: "", remain: "", wage: "" };

export function SavingsCalculator({ lang }: { lang: CampaignLocale }) {
  const t = campaignCopy[lang];
  const format = formatFor(lang);
  const [input, setInput] = useState(blank);
  const [started, setStarted] = useState(false);
  const [mode, setMode] = useState("");
  const numeric = assumptions.map(({ key, max }) => input[key] !== "" && Number(input[key]) >= 0 && Number(input[key]) <= max ? Number(input[key]) : null);
  const ready = numeric.every((n) => n !== null) && Number.isInteger(numeric[0]);
  const [orders, minutes, remain, wage] = numeric.map((n) => n ?? 0);
  const hours = orders * Math.max(0, minutes - remain) / 60;
  const monthlyValue = hours * wage;
  const netMonthlyValue = monthlyValue - managedPrice;

  function useExample() {
    setInput({ orders: "120", minutes: "10", remain: "4", wage: "80" });
    setMode(t.calcExample);
    campaignEvent("campaign_calculator", "example");
  }

  return (
    <div className={styles.calcGrid}>
      <div>
        <p className={styles.kicker}>{t.calcKicker}</p>
        <h2 id="calculator-heading">{t.calcHeading}</h2>
        <p className={styles.sub}>{t.calcSub}</p>
        <button className={styles.outline} type="button" onClick={useExample}>{t.calcUseExample}</button>
      </div>
      <div className={styles.calc}>
        <div className={styles.calcInputs}>{assumptions.map(({ key, label, max }) =>
          <label key={key}>{t[label]}<input type="number" dir="ltr" min={0} max={max} step={key === "orders" ? 1 : "any"} inputMode={key === "orders" ? "numeric" : "decimal"} value={input[key]} onChange={(e) => {
            setMode("");
            setInput({ ...input, [key]: e.target.value });
            if (!started) { setStarted(true); campaignEvent("campaign_calculator", "started"); }
          }} /></label>
        )}</div>
        <div className={styles.results} role="status">
          <div><strong>{ready ? format.format(hours) : "—"}</strong><span>{t.calcHours}</span></div>
          <div><strong><bdi>{ready ? shekels(format, monthlyValue) : "—"}</bdi></strong><span>{t.calcValue}</span></div>
          <div><strong><bdi>{ready ? shekels(format, netMonthlyValue) : "—"}</bdi></strong><span>{t.calcNetMonth}</span></div>
          <div><strong><bdi>{ready ? shekels(format, netMonthlyValue * 12) : "—"}</bdi></strong><span>{t.calcNetYear}</span></div>
        </div>
        <p className={styles.calcNote}>{mode || (ready ? (remain > minutes ? t.calcNoSavings : t.calcFormula) : t.calcInvalid)} {t.calcNote}</p>
      </div>
    </div>
  );
}
