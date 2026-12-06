"use client";

import { useEffect, useId, useState, type ChangeEvent } from "react";
import { ArrowLeft, Check, ImageUp, PackageCheck, Sparkles } from "lucide-react";
import { managedPrice } from "./plans";
import { campaignEvent } from "./campaign-tracking";
import styles from "./sales.module.css";

const steps = ["תמחור", "גרפיקה והדמיה", "נציג מכירות AI", "סיכום הזמנה"];
const format = new Intl.NumberFormat("he-IL", { maximumFractionDigits: 2 });
const shekels = (value: number) => `${format.format(value)} ₪`;

export function OrderDemo() {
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
      setFileError("בחרו PNG, JPG או WebP עד 5MB להדגמה.");
      return;
    }
    setFileError("");
    setArt(URL.createObjectURL(image));
    campaignEvent("campaign_demo_step", "art_preview");
  }

  return (
    <section id="demo" className={styles.demo} aria-label="הדגמת הזמנה אינטראקטיבית">
      <div className={styles.demoTop}><span><i /> הזמנה לדוגמה</span><span className={styles.previewPill}>להמחשה בלבד</span></div>
      <div className={styles.demoControls} role="group" aria-label="בחרו שלב בהדגמה">
        {steps.map((label, i) => <button key={label} type="button" aria-pressed={step === i} aria-controls={demoId} onClick={() => choose(i)}><bdi>{i + 1}</bdi><span>{label}</span></button>)}
      </div>
      <div className={styles.demoBody} id={demoId}>
        {step < 2 && <>
          <div className={styles.productCanvas}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={styles.productPhoto} src="/mockups/mug.webp" alt="ספל לבן להדגמת הדפסה" width="660" height="550" fetchPriority="high" />
            <div className={styles.printOverlay}>{art
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={art} alt="הגרפיקה שלכם על הספל" onError={() => { setArt(""); setFileError("לא הצלחנו להציג את התמונה. נסו קובץ אחר."); }} />
              : <span aria-hidden="true">המותג<br />שלכם.</span>}</div>
            <span className={styles.canvasTag}>תצוגת הדפסה</span>
          </div>
          {step === 0 ? <div className={styles.demoData}>
            <div><p className={styles.demoCaption}>ספל קרמיקה ממותג · דוגמה</p><label htmlFor={demoId + "-qty"}>כמות</label><select id={demoId + "-qty"} value={qty} onChange={e => { setQty(Number(e.target.value)); campaignEvent("campaign_demo_step", "quantity"); }}><option value="25">25 יחידות</option><option value="50">50 יחידות</option><option value="100">100 יחידות</option></select></div>
            <div aria-live="polite"><p className={styles.demoCaption}>מחיר מחושב לדוגמה</p><strong><bdi>{shekels(qty * unit)}</bdi></strong><p className={styles.demoCaption}><bdi>{shekels(unit)}</bdi> ליחידה</p></div>
          </div> : <div className={styles.demoArt}>
            <label className={styles.upload}><ImageUp size={17} aria-hidden="true" /> בחרו תמונה להדמיה<input type="file" accept="image/png,image/jpeg,image/webp" onChange={loadArt} /></label>
            {art && <button type="button" className={styles.textButton} onClick={() => setArt("")}>הסרת תמונה</button>}
            <p className={styles.demoCaption}>התמונה נשארת במכשיר ולא נשלחת.</p>
            {fileError && <p role="alert" className={styles.error}>{fileError}</p>}
          </div>}
        </>}
        {step === 2 && <div className={styles.chatDemo}>
          <p className={styles.demoCaption}><Sparkles size={16} aria-hidden="true" /> שיחה לדוגמה · לא צ׳אט חי</p>
          <div className={styles.chatPrompts} role="group" aria-label="שאלות להדגמה">
            {["צריכים ספלים לאירוע", "איך מצרפים לוגו?"].map((item, i) => <button type="button" key={item} aria-pressed={chat === i} onClick={() => { setChat(i); campaignEvent("campaign_demo_step", "ai_example"); }}>{item}</button>)}
          </div>
          <p className={styles.chatReply} aria-live="polite">{chat === 0 ? "אפשר לבחור ספל ממותג ולקבל מחיר לפי הכמות. כמה ספלים אתם צריכים?" : chat === 1 ? "בעמוד המוצר תוכלו להעלות גרפיקה ולראות הדמיה לפני שתמשיכו להזמנה." : "בחרו שאלה כדי לראות תשובה לדוגמה."}</p>
        </div>}
        {step === 3 && <div className={styles.demoSummary}>
          <PackageCheck size={32} aria-hidden="true" />
          <h3>כל מה שצריך בהזמנה אחת</h3>
          <dl><div><dt>מוצר</dt><dd>ספל קרמיקה ממותג</dd></div><div><dt>כמות</dt><dd>{qty} יחידות</dd></div><div><dt>גרפיקה</dt><dd>{art ? "תמונה שנבחרה במכשיר" : "גרפיקה לדוגמה"}</dd></div><div><dt>מחיר לדוגמה</dt><dd><bdi>{shekels(qty * unit)}</bdi></dd></div></dl>
          <p className={styles.demoCaption}>זו הדמיה. לא נוצרה הזמנה ולא בוצע חיוב.</p>
        </div>}
      </div>
      <div className={styles.demoBottom}>
        <span><Check size={15} aria-hidden="true" /> נתוני ההדגמה אינם הצעת מחיר</span>
        {step < steps.length - 1 && <button type="button" className={styles.textButton} onClick={() => choose(step + 1)}>לשלב הבא <ArrowLeft size={16} aria-hidden="true" /></button>}
      </div>
    </section>
  );
}

const assumptions = [
  { key: "orders", label: "הזמנות מתאימות בחודש", example: "120", max: 100000 },
  { key: "minutes", label: "דקות טיפול ידני כיום להזמנה", example: "10", max: 1440 },
  { key: "remain", label: "דקות טיפול שיישארו להזמנה", example: "4", max: 1440 },
  { key: "wage", label: "עלות שעת עבודה בש״ח", example: "80", max: 100000 },
] as const;
const blank = { orders: "", minutes: "", remain: "", wage: "" };

export function SavingsCalculator() {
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
    setMode("דוגמה להמחשה בלבד. החליפו את הערכים בנתונים שלכם.");
    campaignEvent("campaign_calculator", "example");
  }

  return (
    <div className={styles.calcGrid}>
      <div>
        <p className={styles.kicker}>מחשבון חיסכון</p>
        <h2 id="calculator-heading">כמה זמן אתם משקיעים בכל הזמנה?</h2>
        <p className={styles.sub}>בחרו את ההזמנות שמתאימות לתמחור אוטומטי והעריכו כמה זמן עדיין יידרש לטיפול בהן. המחשבון משתמש רק בנתונים שתזינו.</p>
        <button className={styles.outline} type="button" onClick={useExample}>מלאו דוגמה להמחשה</button>
      </div>
      <div className={styles.calc}>
        <div className={styles.calcInputs}>{assumptions.map(({ key, label, max }) =>
          <label key={key}>{label}<input type="number" dir="ltr" min={0} max={max} step={key === "orders" ? 1 : "any"} inputMode={key === "orders" ? "numeric" : "decimal"} value={input[key]} onChange={(e) => {
            setMode("");
            setInput({ ...input, [key]: e.target.value });
            if (!started) { setStarted(true); campaignEvent("campaign_calculator", "started"); }
          }} /></label>
        )}</div>
        <div className={styles.results} role="status">
          <div><strong>{ready ? format.format(hours) : "—"}</strong><span>שעות בחודש</span></div>
          <div><strong><bdi>{ready ? shekels(monthlyValue) : "—"}</bdi></strong><span>שווי זמן עבודה בחודש</span></div>
          <div><strong><bdi>{ready ? shekels(netMonthlyValue) : "—"}</bdi></strong><span>שווי חודשי בניכוי המנוי</span></div>
          <div><strong><bdi>{ready ? shekels(netMonthlyValue * 12) : "—"}</bdi></strong><span>שווי שנתי בניכוי המנוי</span></div>
        </div>
        <p className={styles.calcNote}>{mode || (ready ? (remain > minutes ? "אם הזמן לטיפול גדל, אין חיסכון לפי הנתונים שהוזנו." : "חישוב: כמות × הפרש בדקות ÷ 60 × עלות שעה.") : "הזינו ארבעה ערכים בטווח התקין. מספר ההזמנות חייב להיות שלם.")} החישוב מנכה את מחיר המסלול החודשי. זהו אומדן לשווי הזמן שמתפנה, לפני עלויות נוספות.</p>
      </div>
    </div>
  );
}
