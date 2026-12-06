import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { getLocale } from "@/i18n/server";
import { OrderDemo } from "../interactive";
import styles from "../sales.module.css";

export const metadata: Metadata = {
  title: "אתר הדגמה לבתי דפוס | תבל",
  description: "קטלוג והזמנה לדוגמה. ללא רכישה או קליטת פרטים.",
  robots: { index: false, follow: false },
};

const gallery = [
  ["/img/mug.webp", "ספלים ממותגים", "כמות, גרפיקה והדמיה"],
  ["/img/tshirt.webp", "ביגוד ממותג", "מידה, כמות ואפשרויות הדפסה"],
  ["/img/sticker.webp", "מדבקות ושילוט", "מפרט, חומר וכמות"],
];

export default async function Showcase() {
  if (await getLocale() !== "he") notFound();
  return <div className={styles.page} dir="rtl" data-q1-preview="true">
    <header className={styles.nav}><div className={`${styles.shell} ${styles.navInner}`}>
      <Link href="/" prefetch={false} className={styles.wordmark}>דפוס<span>.</span></Link>
      <div className={styles.navActions}><ThemeToggle className={styles.themeToggle} /><Link className={styles.navCta} href="/q1#contact" prefetch={false}>שיחת התאמה <ArrowUpLeft size={16} aria-hidden="true" /></Link></div>
    </div></header>
    <main className={`${styles.shell} ${styles.section}`}>
      <p className={styles.kicker}>אתר הדגמה · להמחשה בלבד</p>
      <h1 className={styles.showcaseTitle}>ככה לקוחות יכולים להזמין דפוס.</h1>
      <p className={styles.sub}>קטלוג לדוגמה ומסלול הזמנה שאפשר לנסות. אין כאן סליקה, הזמנה אמיתית או שליחת קבצים.</p>
      <div className={styles.gallery}>
        {gallery.map(([src, name, copy]) => <article className={styles.feature} key={src}>
          <Image src={src} alt="" width={380} height={280} sizes="(max-width: 740px) 88vw, 360px" />
          <h3>{name}</h3><p>{copy}</p>
        </article>)}
      </div>
      <div className={styles.showcaseDemo}><OrderDemo /></div>
      <Link className={styles.outline} href="/q1" prefetch={false}>חזרה לדף המערכת</Link>
    </main>
  </div>;
}
