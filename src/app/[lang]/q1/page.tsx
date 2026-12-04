import type { Metadata } from "next";
import { ArrowUpLeft, Check } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale } from "@/i18n/server";
import { LeadForm } from "./lead-form";
import { plans } from "./plans";

const title = "אתר לעסקי הדפסה ושילוט";
const description = "חנות לעסקי הדפסה ושילוט עם דומיין ומייל עסקי, קטלוג פתיחה וחיבור לסליקה. בחרו בין ניהול עצמי לשירות מנוהל.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://dfus.tevel.space/q1" },
  openGraph: { title, description, url: "https://dfus.tevel.space/q1", type: "website", locale: "he_IL" },
};

const linkStyle = "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";

export default async function LandingPage() {
  if (await getLocale() !== "he") notFound();

  return (
    <main className="mx-auto max-w-5xl space-y-10 px-4 pb-14 pt-10 sm:space-y-14 sm:px-8 sm:py-16">
      <header className="mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">לקבוצות הוואטסאפ ״הדפסה ושילוט בישראל״</p>
        <h1 className="mt-3 text-balance text-4xl font-bold leading-tight tracking-tight sm:text-6xl">{title}</h1>
        <p className="mx-auto mt-4 max-w-lg text-pretty text-lg leading-relaxed text-muted-foreground">
          אנחנו מקימים עבורכם חנות אונליין עם דומיין, מייל עסקי וקטלוג פתיחה. את ההזמנה הראשונה נבדוק יחד לפני ההשקה.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href="#contact" className={`${linkStyle} bg-foreground text-background hover:opacity-90`}>השאירו פרטים</a>
          <Link href="/" prefetch={false} className={`${linkStyle} border border-border hover:bg-muted`}>
            התנסו באתר ההדמיה <ArrowUpLeft aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </header>

      <section aria-labelledby="pricing-heading" className="space-y-4">
        <h2 id="pricing-heading" className="text-2xl font-bold">מחירון</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {plans.map(({ id, name, price, period, details }) => (
            <article key={id} className="rounded-2xl border border-border bg-card p-5 sm:p-7">
              <h3 className="text-xl font-semibold">{name}</h3>
              <p className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <bdi className="text-4xl font-bold tracking-tight">{price}</bdi>
                <span className="text-sm font-medium text-muted-foreground">{period}</span>
              </p>
              <ul className="mt-5 space-y-3 border-t border-border pt-5">
                {details.map((detail) => (
                  <li key={detail} className="flex gap-2.5 leading-relaxed">
                    <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-emerald-700 dark:text-emerald-300" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="setup-heading" className="space-y-4">
        <h2 id="setup-heading" className="text-2xl font-bold">מה אנחנו מסדרים לכם לפני ההשקה?</h2>
        <dl className="grid gap-x-10 gap-y-5 rounded-2xl bg-muted p-5 leading-relaxed sm:px-7 md:grid-cols-2">
          <div>
            <dt className="font-semibold">דומיין ותיבת מייל לעסק</dt>
            <dd className="mt-1 text-muted-foreground">נרשום דומיין סטנדרטי על שם העסק ונגדיר עליו תיבת מייל עסקית אחת. ההטבה כלולה לפי תקופת השירות המצוינת במחירון.</dd>
          </div>
          <div>
            <dt className="font-semibold">קטלוג פתיחה והזמנת ניסיון</dt>
            <dd className="mt-1 text-muted-foreground">נקים את המוצרים הראשונים מתוך המחירון שלכם, עם אפשרויות כמו חומר, מידה וגימור. לפני ההשקה נבדוק יחד הזמנה מלאה מהנייד.</dd>
          </div>
          <div>
            <dt className="font-semibold">סליקה ומשלוחים לפי בחירתכם</dt>
            <dd className="mt-1 text-muted-foreground">נחבר את ספק הסליקה שלכם או ספק שאנחנו עובדים איתו. אם תרצו, נחבר גם שירות משלוחים.</dd>
          </div>
          <div>
            <dt className="font-semibold">אחריות על תנאי שימוש ונגישות</dt>
            <dd className="mt-1 text-muted-foreground">אנחנו אחראים להכנה ולהטמעה של תנאי שימוש מותאמים לעסק, לביצוע התאמות נגישות ולפרסום הצהרת נגישות בעת המסירה. היקף האחריות לתיקונים ולעדכונים מפורט בהסכם השירות.</dd>
          </div>
        </dl>
        <div className="rounded-2xl border border-border bg-card p-5 leading-relaxed sm:px-7">
          <h3 className="font-semibold">אחסון ענן לקבצים בתשלום נוסף</h3>
          <p className="mt-1 text-muted-foreground">אפשר להוסיף אחסון בענן לקובצי גרפיקה והפקה לפי נפח האחסון שהעסק צריך.</p>
        </div>
      </section>

      <section id="contact" aria-labelledby="contact-heading" className="mx-auto max-w-2xl scroll-mt-5 rounded-2xl border border-border bg-card p-5 sm:p-8">
        <h2 id="contact-heading" className="text-2xl font-bold">רוצים שנחזור אליכם?</h2>
        <p className="mb-5 mt-2 text-muted-foreground">השאירו שם וטלפון ובחרו את המסלול שמעניין אתכם.</p>
        <LeadForm />
      </section>
    </main>
  );
}
