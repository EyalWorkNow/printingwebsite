import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpLeft, Check, ClipboardList, ImageUp, MessageCircle, Sparkles, Tags } from "lucide-react";
import { notFound } from "next/navigation";
import { FaqList } from "@/components/faq-list";
import { GlowCard } from "@/components/glow-card";
import { PrintHeroAccent } from "@/components/print-hero-accent";
import { ThemeToggle } from "@/components/theme-toggle";
import { getI18n } from "@/i18n/server";
import { CampaignTracking } from "./campaign-tracking";
import { OrderDemo, SavingsCalculator } from "./interactive";
import { LeadForm } from "./lead-form";
import { plans } from "./plans";
import styles from "./sales.module.css";

const description = "מערכת מכירות והזמנות לבתי דפוס ושילוט: הלקוחות בוחרים מפרט, מקבלים מחיר לפי המחירון שלכם ומצרפים גרפיקה עם הדמיה.";
const demo = "/q1/showcase";
const whatsapp = "https://wa.me/972539328311?text=" + encodeURIComponent("היי תבל, אשמח לראות איך מערכת ההזמנות יכולה להתאים לבית הדפוס שלי.");

export const metadata: Metadata = {
  title: "מערכת מכירות והזמנות לבתי דפוס | תבל",
  description,
  alternates: { canonical: "https://dfus.tevel.space/q1" },
  openGraph: { title: "אתם מדפיסים. המערכת מטפלת בהזמנות.", description, url: "https://dfus.tevel.space/q1", type: "website", locale: "he_IL", images: [{ url: "/img/set-flatlay.webp", alt: "מוצרי דפוס ממותגים" }] },
};

const features = [
  { icon: Tags, title: "מחיר לפי המפרט", copy: "הלקוח בוחר כמות, מידה, חומר וגימור. המחיר מתעדכן לפי הכללים שקבעתם." },
  { icon: ImageUp, title: "הגרפיקה עם ההזמנה", copy: "הלקוח מצרף קובץ למוצר הנכון. אתם מקבלים אותו יחד עם פרטי ההזמנה." },
  { icon: ClipboardList, title: "הדמיה לפני ההזמנה", copy: "הלקוח רואה את העיצוב על המוצר. ההדמיה לא מחליפה את בדיקת הקובץ שלכם לפני ייצור." },
  { icon: Sparkles, title: "נציג מכירות AI באתר", copy: "הלקוחות יכולים לתאר מה הם צריכים בצ׳אט ולקבל הכוונה למוצרים ולהצעת מחיר לפי הקטלוג." },
];

const products = [
  ["/img/hoodie.webp", "קפוצ׳ון ממותג"],
  ["/img/sticker.webp", "מדבקות"],
  ["/img/mug.webp", "ספל ממותג"],
  ["/img/rollup.webp", "רול־אפ"],
  ["/img/tote.webp", "תיק בד ממותג"],
  ["/img/business-card.webp", "כרטיסי ביקור"],
];

const steps = [
  ["הלקוח בוחר ומקבל מחיר", "כמות, מידה, חומר וגימור. המחיר מתעדכן לפי המחירון שלכם."],
  ["הלקוח מצרף גרפיקה", "במוצרים תומכים אפשר לראות את הגרפיקה על המוצר לפני שליחת ההזמנה."],
  ["אתם מקבלים הזמנה מסודרת", "המפרט והקבצים מחכים לכם יחד לבדיקה לפני הייצור."],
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
  const { lang, href, d } = await getI18n();
  if (lang !== "he") notFound();
  const preview = process.env.VERCEL_ENV === "preview";

  return (
    <div className={styles.page} dir="rtl" data-q1-preview={preview ? "true" : undefined}>
      <CampaignTracking />
      <a className={styles.skip} href="#main">דלגו לתוכן</a>
      <header className={styles.nav}>
        <div className={styles.shell + " " + styles.navInner}>
          <Link href="/" prefetch={false} className={styles.wordmark} aria-label="דפוס, דף הבית">דפוס<span>.</span></Link>
          <nav aria-label="ניווט בדף">
            <a href="#workflow" data-q1-event="campaign_cta" data-q1-label="nav_workflow">איך זה עובד</a>
            <a href="#pricing" data-q1-event="campaign_cta" data-q1-label="nav_pricing">מסלולים</a>
            <a href="#faq">שאלות נפוצות</a>
          </nav>
          <div className={styles.navActions}>
            <ThemeToggle className={styles.themeToggle} />
            <a className={styles.navCta} href="#contact" data-q1-event="campaign_cta" data-q1-label="nav_contact">שיחת התאמה <ArrowUpLeft size={16} aria-hidden="true" /></a>
          </div>
        </div>
      </header>

      <main id="main">
        <section className={styles.hero} aria-labelledby="headline">
          <div className={styles.shell}>
            <p className={styles.eyebrow}>מערכת הזמנות לבתי דפוס ועסקי שילוט</p>
            <h1 id="headline">אתם מדפיסים.<br /><PrintHeroAccent>המערכת מטפלת בהזמנות.</PrintHeroAccent></h1>
            <p className={styles.intro}>הלקוחות בוחרים מוצר ומקבלים מחיר לפי המחירון שלכם. הם מצרפים גרפיקה ושולחים הזמנה, ואתם מקבלים את המפרט והקבצים יחד.</p>
            <div className={styles.buttons}>
              <a className={styles.primary} href="#contact" data-q1-event="campaign_cta" data-q1-label="hero_contact">תאמו שיחת התאמה <ArrowUpLeft size={17} aria-hidden="true" /></a>
              <a className={styles.secondary} href="#workflow" data-q1-event="campaign_cta" data-q1-label="hero_demo">נסו את ההדגמה <ArrowDown size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <div className={styles.productStrip} dir="ltr" aria-hidden="true">
            {products.map(([src, name]) => (
              <div className={styles.heroProduct} key={src}>
                <Image src={src} alt="" fill sizes="(max-width: 740px) 135px, 220px" />
                <span dir="rtl">{name}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="workflow" className={`${styles.shell} ${styles.section} ${styles.workflowGrid}`} aria-labelledby="workflow-heading">
          <div>
            <h2 id="workflow-heading">איך הזמנה נכנסת לעסק?</h2>
            <ol className={styles.steps}>
              {steps.map(([name, copy], i) => (
                <li key={name}><span aria-hidden="true">0{i + 1}</span><div><h3>{name}</h3><p>{copy}</p></div></li>
              ))}
            </ol>
            <Link href="/" prefetch={false} className={styles.textButton} data-q1-event="campaign_demo" data-q1-label="live_catalog">לחנות ההדגמה המלאה <ArrowUpLeft size={16} aria-hidden="true" /></Link>
          </div>
          <GlowCard inner="p-0"><OrderDemo /></GlowCard>
        </section>

        <section className={styles.shell + " " + styles.section} aria-labelledby="feature-heading">
          <h2 id="feature-heading">מה המערכת כוללת?</h2>
          <div className={styles.features}>
            {features.map(({ icon: Icon, title, copy }) => (
              <GlowCard key={title} inner={styles.feature}>
                <Icon size={22} aria-hidden="true" /><h3>{title}</h3><p>{copy}</p>
              </GlowCard>
            ))}
          </div>
          <Link className={styles.textButton} href={demo} prefetch={false} data-q1-event="campaign_demo" data-q1-label="storefront">פתחו את אתר ההדגמה <ArrowUpLeft size={16} aria-hidden="true" /></Link>
        </section>

        <section className={styles.shell + " " + styles.section} aria-labelledby="calculator-heading">
          <SavingsCalculator />
        </section>

        <section id="pricing" className={styles.workflow} aria-labelledby="pricing-heading">
          <div className={styles.shell + " " + styles.section}>
            <h2 id="pricing-heading">מסלולים ומחירים</h2>
            <p className={styles.sub}>בשני המסלולים מתחילים עם קטלוג פתיחה והזמנת ניסיון. ההבדל הוא מי מתחזק ומעדכן אחרי ההשקה.</p>
            <div className={styles.planGrid}>
              {plans.map(({ id, name, price, period, details }) => {
                const managed = id === "managed";
                return <GlowCard key={id} inner={styles.plan}>
                  <p className={styles.planLabel}>{managed ? "תבל מתחזקת" : "אתם מנהלים"}</p>
                  <h3>{name}</h3>
                  <p className={styles.price}><bdi>{price}</bdi> <span>{period}</span></p>
                  <ul>{details.map((detail) => <li key={detail}><Check size={17} aria-hidden="true" />{detail}</li>)}</ul>
                  <a className={managed ? styles.primary : styles.outline} href="#contact" data-q1-event="campaign_cta" data-q1-label={`plan_${id}`} data-q1-plan={id}>{managed ? "אני רוצה שירות מנוהל" : "אני רוצה ניהול עצמי"}<ArrowUpLeft size={16} aria-hidden="true" /></a>
                </GlowCard>;
              })}
            </div>
            <div className={styles.setup}>
              <h3>מה מסדרים לפני שעולים לאוויר?</h3>
              <dl>{setup.map(([term, copy]) => <div key={term}><dt>{term}</dt><dd>{copy}</dd></div>)}</dl>
              <p><strong>אחסון ענן לקובצי גרפיקה והפקה:</strong> ניתן להוסיף בתשלום לפי נפח האחסון הדרוש.</p>
            </div>
          </div>
        </section>

        <section id="faq" className={styles.shell + " " + styles.section + " " + styles.faq} aria-labelledby="faq-heading">
          <h2 id="faq-heading">שאלות נפוצות</h2>
          <FaqList items={faq.map(([q, a]) => ({ q, a }))} />
        </section>

        <section id="contact" className={styles.contact} aria-labelledby="contact-heading">
          <div className={styles.shell + " " + styles.section + " " + styles.contactGrid}>
            <div>
              <h2 id="contact-heading">בואו נראה איך זה יעבוד עם המחירון שלכם.</h2>
              <p>ספרו לנו מה אתם מדפיסים ואיך הזמנות מגיעות היום. נבדוק יחד מה אפשר להעביר למסלול אוטומטי ומה כדאי להשאיר לבדיקה שלכם.</p>
              <a className={styles.secondary} href={whatsapp} target="_blank" rel="noopener noreferrer" data-q1-event="campaign_whatsapp" data-q1-label="contact_whatsapp"><MessageCircle size={19} aria-hidden="true" /> לדבר עם תבל בוואטסאפ<span className="sr-only"> (נפתח בלשונית חדשה)</span></a>
            </div>
            <GlowCard inner={styles.formBox}>
              <h3>נחזור אליכם לתיאום שיחה</h3>
              <LeadForm preview={preview} />
              <p className={styles.formNote}>נשתמש בפרטים כדי לחזור אליכם בנוגע לפנייה. <a href="https://www.tevel.space/legal/privacy">מדיניות פרטיות</a></p>
            </GlowCard>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.shell}>
          <span>תבל דפוס · בית תוכנה תבל</span>
          <nav aria-label="קישורים בתחתית הדף">
            <Link href={href("/accessibility")} prefetch={false}>{d.a11y.statement}</Link>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" data-q1-event="campaign_whatsapp" data-q1-label="footer_whatsapp">וואטסאפ <ArrowUpLeft size={14} aria-hidden="true" /><span className="sr-only"> (נפתח בלשונית חדשה)</span></a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
