import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpLeft, Check, ClipboardList, ImageUp, MessageCircle, Plus, Sparkles, Tags } from "lucide-react";
import { notFound } from "next/navigation";
import { getLocale } from "@/i18n/server";
import { CampaignTracking } from "./campaign-tracking";
import { OrderDemo, SavingsCalculator } from "./interactive";
import { LeadForm } from "./lead-form";
import { plans } from "./plans";
import styles from "./sales.module.css";

const title = "אתם מדפיסים. המערכת מטפלת בהזמנות.";
const description = "מערכת מכירות והזמנות לבתי דפוס ושילוט: הלקוחות בוחרים מפרט, מקבלים מחיר לפי המחירון שלכם ומצרפים גרפיקה עם הדמיה.";
const demo = "/q1/showcase";
const whatsapp = "https://wa.me/972539328311?text=" + encodeURIComponent("היי תבל, אשמח לראות איך מערכת ההזמנות יכולה להתאים לבית הדפוס שלי.");

export const metadata: Metadata = {
  title: "מערכת מכירות והזמנות לבתי דפוס | תבל",
  description,
  alternates: { canonical: "https://dfus.tevel.space/q1" },
  openGraph: { title, description, url: "https://dfus.tevel.space/q1", type: "website", locale: "he_IL", images: [{ url: "/img/set-flatlay.webp", alt: "מוצרי דפוס ממותגים" }] },
};

const features = [
  { icon: Tags, title: "מחיר לפי המפרט", copy: "הלקוח בוחר כמות, מידה, חומר וגימור. המחיר מתעדכן לפי הכללים שקבעתם." },
  { icon: ImageUp, title: "הגרפיקה עם ההזמנה", copy: "הלקוח מצרף קובץ למוצר הנכון. אתם מקבלים אותו יחד עם פרטי ההזמנה." },
  { icon: ClipboardList, title: "הדמיה לפני ההזמנה", copy: "הלקוח רואה את העיצוב על המוצר. ההדמיה לא מחליפה את בדיקת הקובץ שלכם לפני ייצור." },
  { icon: Sparkles, title: "נציג מכירות AI באתר", copy: "הלקוחות יכולים לתאר מה הם צריכים בצ׳אט ולקבל הכוונה למוצרים ולהצעת מחיר לפי הקטלוג." },
];

const steps = [
  ["בחירת מוצר", "הלקוח בוחר מה להדפיס ומגדיר מידה, חומר, גימור וכמות."],
  ["חישוב מחיר", "המערכת מחשבת את המחיר לפי המחירון שהוגדר לבית הדפוס."],
  ["קובץ והדמיה", "הלקוח מצרף גרפיקה ורואה איך היא נראית על המוצר."],
  ["הזמנה ובדיקת קבצים", "המפרט והקובץ מגיעים יחד. בית הדפוס בודק לפני הייצור."],
  ["תשלום ומסירה", "מחברים סליקה לפי בחירתכם. משלוח ניתן לחיבור לפי הצורך."],
];

const setup = [
  ["קטלוג פתיחה והזמנת ניסיון", "נקים מוצרים ראשונים לפי המחירון שלכם ונבדוק יחד הזמנה מלאה מהנייד לפני ההשקה."],
  ["דומיין ומייל עסקי", "נרשום דומיין סטנדרטי על שם העסק ונגדיר תיבת מייל עסקית אחת לפי תנאי המסלול."],
  ["סליקה ומשלוחים", "נחבר את ספק הסליקה שלכם או ספק שאנחנו עובדים איתו. אם תרצו, נחבר גם שירות משלוחים."],
  ["אחריות על תנאי שימוש ונגישות", "נכין תנאי שימוש מותאמים, נבצע התאמות נגישות ונפרסם הצהרת נגישות בעת המסירה. היקף האחריות לתיקונים ולעדכונים מפורט בהסכם השירות."],
];

const faq = [
  ["אפשר לבדוק קבצים לפני אישור התשלום?", "בחנות ההדגמה העסק מקבל את ההזמנה והקבצים לבדיקה לפני אישור תשלום. עם חיבור הסליקה נתאם את סדר העבודה שמתאים לעסק שלכם."],
  ["אנחנו לא עובדים עם מחיר קבוע. זה עדיין מתאים?", "אפשר להתחיל במוצרים שאפשר לתמחר לפי כמות, חומר וגימור. עבודות חריגות שאין להן כלל מחיר יכולות להמשיך דרך הצעת מחיר ידנית."],
  ["אפשר להתחבר לספק הסליקה שכבר יש לי?", "כן. בהקמה בודקים את החיבור לספק שלכם או לספק שתבל עובדת איתו. גם חיבור משלוחים הוא לבחירתכם."],
  ["האם ההדמיה מבטיחה שהקובץ מוכן לדפוס?", "לא. ההדמיה נותנת ללקוח תצוגה מוקדמת. עדיין מומלץ לבדוק את הקובץ ואת המפרט לפני הייצור."],
  ["מי מעדכן מחירים ומוצרים?", "בניהול עצמי אתם מנהלים ומתחזקים את האתר. בשירות מנוהל תבל מטפלת בעדכוני מלאי, מחירים ומוצרים דרך שירות הוואטסאפ, לפי תנאי המסלול."],
  ["האם זה מחליף מערכת CRM?", "לא. כאן הדגש הוא על קבלת הזמנות. מערכת CRM לניהול הזמנות ולקוחות נמצאת בפיתוח ואינה מוצגת כיכולת זמינה."],
  ["מה נסכם לפני ההצטרפות?", "נקבע יחד את היקף הקטלוג, נפרט את המחיר והמע״מ ועלויות הספקים אם יש, ונסכם את תנאי השירות ואת הטיפול בנתונים בעת סיומו."],
];

export default async function LandingPage() {
  if (await getLocale() !== "he") notFound();
  const preview = process.env.VERCEL_ENV === "preview";

  return (
    <div className={styles.page} dir="rtl" data-q1-preview={preview ? "true" : undefined}>
      <CampaignTracking />
      <a className={styles.skip} href="#main">דלגו לתוכן</a>
      <header className={styles.nav}>
        <div className={styles.shell + " " + styles.navInner}>
          <Link href="/q1" prefetch={false} className={styles.wordmark} aria-label="תבל דפוס, ראש הדף"><span className={styles.brandMark} aria-hidden="true"><i /><i /><i /></span><span>תבל <b>דפוס</b></span></Link>
          <nav aria-label="כותרת הדף">
            <a href="#workflow" data-q1-event="campaign_cta" data-q1-label="nav_workflow">איך זה עובד</a>
            <a href="#pricing" data-q1-event="campaign_cta" data-q1-label="nav_pricing">מסלולים</a>
          </nav>
          <a className={styles.navCta} href="#contact" data-q1-event="campaign_cta" data-q1-label="nav_contact">שיחת התאמה <ArrowUpLeft size={16} aria-hidden="true" /></a>
        </div>
      </header>

      <main id="main">
        <section className={styles.hero}>
          <div className={styles.shell + " " + styles.heroGrid}>
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}><span /> מערכת מכירות והזמנות לבתי דפוס ושילוט</p>
              <h1>אתם מדפיסים. <strong>המערכת מטפלת בהזמנות.</strong></h1>
              <p className={styles.intro}>הלקוחות בוחרים מפרט, מקבלים מחיר לפי המחירון שלכם ומצרפים גרפיקה עם הדמיה. אתם מקבלים הזמנה עם המפרט והקובץ, בלי לאסוף כל פרט בהודעה נפרדת.</p>
              <div className={styles.buttons}>
                <a className={styles.primary} href="#contact" data-q1-event="campaign_cta" data-q1-label="hero_contact">תאמו שיחת התאמה <ArrowUpLeft size={18} aria-hidden="true" /></a>
                <a className={styles.secondary} href="#demo" data-q1-event="campaign_cta" data-q1-label="hero_demo">נסו את ההדגמה <ArrowDown size={17} aria-hidden="true" /></a>
              </div>
              <a className={styles.heroWhatsApp} href={whatsapp} target="_blank" rel="noopener noreferrer" data-q1-event="campaign_whatsapp" data-q1-label="hero_whatsapp"><MessageCircle size={17} aria-hidden="true" /> דברו איתנו בוואטסאפ<span className="sr-only"> (נפתח בלשונית חדשה)</span></a>
              <p className={styles.heroNote}><Check size={16} aria-hidden="true" /> לפי המחירון שלכם <span aria-hidden="true">·</span> הזמנת ניסיון יחד לפני ההשקה</p>
            </div>
            <OrderDemo />
          </div>
        </section>

        <section className={styles.shell + " " + styles.section} aria-labelledby="feature-heading">
          <p className={styles.kicker}>מה המערכת עושה</p>
          <h2 id="feature-heading">פחות בירורים. יותר הזמנות מסודרות.</h2>
          <div className={styles.features}>
            {features.map(({ icon: Icon, title, copy }) => <article key={title} className={styles.feature}><Icon size={24} aria-hidden="true" /><h3>{title}</h3><p>{copy}</p></article>)}
          </div>
        </section>

        <section id="workflow" className={styles.workflow} aria-labelledby="workflow-heading">
          <div className={styles.shell + " " + styles.section}>
            <p className={styles.kicker}>מסלול הזמנה</p>
            <h2 id="workflow-heading">מבחירת המוצר ועד למסירה.</h2>
            <ol className={styles.steps}>
              {steps.map(([name, copy], i) => <li key={name}><span aria-hidden="true">0{i + 1}</span><h3>{name}</h3><p>{copy}</p></li>)}
            </ol>
            <div className={styles.demoStrip}>
              <p><b>רוצים לראות איך החנות נראית בפועל?</b><br />אפשר להתנסות במסלול לדוגמה או לצפות ב<Link className={styles.storeLink} href="/" prefetch={false} data-q1-event="campaign_demo" data-q1-label="live_catalog">חנות ההדגמה המלאה</Link>.</p>
              <Link className={styles.outline} href={demo} prefetch={false} data-q1-event="campaign_demo" data-q1-label="storefront">פתחו את אתר ההדגמה <ArrowUpLeft size={16} aria-hidden="true" /></Link>
            </div>
          </div>
        </section>

        <section className={styles.shell + " " + styles.section} aria-labelledby="calculator-heading">
          <SavingsCalculator />
        </section>

        <section id="pricing" className={styles.workflow} aria-labelledby="pricing-heading">
          <div className={styles.shell + " " + styles.section}>
            <p className={styles.kicker}>מסלולים</p>
            <h2 id="pricing-heading">מי מנהל את המערכת ביום־יום?</h2>
            <p className={styles.sub}>בשני המסלולים מתחילים עם קטלוג פתיחה והזמנת ניסיון. ההבדל הוא מי מתחזק ומעדכן אחרי ההשקה.</p>
            <div className={styles.planGrid}>
              {plans.map(({ id, name, price, period, details }) => {
                const managed = id === "managed";
                return <article key={id} className={`${styles.plan} ${managed ? styles.managed : ""}`}>
                  <p className={styles.planLabel}>{managed ? "תבל מתחזקת" : "אתם מנהלים"}</p>
                  <h3>{name}</h3>
                  <p className={styles.price}><bdi>{price}</bdi> <span>{period}</span></p>
                  <ul>{details.map((detail) => <li key={detail}><Check size={17} aria-hidden="true" />{detail}</li>)}</ul>
                  <a className={managed ? styles.primary : styles.outline} href="#contact" data-q1-event="campaign_cta" data-q1-label={`plan_${id}`} data-q1-plan={id}>{managed ? "אני רוצה שירות מנוהל" : "אני רוצה ניהול עצמי"}<ArrowUpLeft size={16} aria-hidden="true" /></a>
                </article>;
              })}
            </div>
            <div className={styles.setup}>
              <h3>מה מסדרים לפני שעולים לאוויר?</h3>
              <dl>{setup.map(([term, copy]) => <div key={term}><dt>{term}</dt><dd>{copy}</dd></div>)}</dl>
              <p><strong>אחסון ענן לקובצי גרפיקה והפקה:</strong> ניתן להוסיף בתשלום לפי נפח האחסון הדרוש.</p>
            </div>
          </div>
        </section>

        <section className={styles.shell + " " + styles.section + " " + styles.faq} aria-labelledby="faq-heading">
          <div><p className={styles.kicker}>שאלות נפוצות</p><h2 id="faq-heading">לפני שמחליטים.</h2></div>
          <div>{faq.map(([question, answer]) => <details key={question}><summary>{question}<Plus size={19} aria-hidden="true" /></summary><p>{answer}</p></details>)}</div>
        </section>

        <section id="contact" className={styles.contact} aria-labelledby="contact-heading">
          <div className={styles.shell + " " + styles.section + " " + styles.contactGrid}>
            <div>
              <p className={styles.kicker}>מדברים עם תבל</p>
              <h2 id="contact-heading">בואו נראה איך זה יעבוד עם המחירון שלכם.</h2>
              <p>ספרו לנו מה אתם מדפיסים ואיך הזמנות מגיעות היום. נבדוק יחד מה אפשר להעביר למסלול אוטומטי ומה כדאי להשאיר לבדיקה שלכם.</p>
              <a className={styles.secondary} href={whatsapp} target="_blank" rel="noopener noreferrer" data-q1-event="campaign_whatsapp" data-q1-label="contact_whatsapp"><MessageCircle size={19} aria-hidden="true" /> לדבר עם תבל בוואטסאפ<span className="sr-only"> (נפתח בלשונית חדשה)</span></a>
            </div>
            <div className={styles.formBox}>
              <h3>נחזור אליכם לתיאום שיחה</h3>
              <LeadForm preview={preview} />
              <p className={styles.formNote}>נשתמש בפרטים כדי לחזור אליכם בנוגע לפנייה. <a href="https://www.tevel.space/legal/privacy">מדיניות פרטיות</a></p>
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}><div className={styles.shell}><span>תבל דפוס · בית תוכנה תבל</span><a href={whatsapp} target="_blank" rel="noopener noreferrer" data-q1-event="campaign_whatsapp" data-q1-label="footer_whatsapp">וואטסאפ <ArrowUpLeft size={14} aria-hidden="true" /><span className="sr-only"> (נפתח בלשונית חדשה)</span></a></div></footer>
    </div>
  );
}
