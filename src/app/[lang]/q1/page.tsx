import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpLeft, Check, ClipboardList, ImageUp, MessageCircle, Sparkles, Tags } from "lucide-react";
import { notFound } from "next/navigation";
import { FaqList } from "@/components/faq-list";
import { GlowCard } from "@/components/glow-card";
import { PrintHeroAccent } from "@/components/print-hero-accent";
import { LOCALE_META } from "@/i18n/config";
import { pageMeta } from "@/lib/seo";
import { getI18n } from "@/i18n/server";
import { CampaignTracking } from "./campaign-tracking";
import { OrderDemo, SavingsCalculator } from "./interactive";
import { LeadForm } from "./lead-form";
import { LandingHeader } from "./landing-header";
import { campaignPlans } from "./plans";
import { campaignCopy, campaignLocales, campaignPath, isCampaignLocale, type CampaignLocale } from "./copy";
import styles from "./sales.module.css";

const demo = "/q1/showcase";

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getI18n();
  if (!isCampaignLocale(lang)) notFound();
  const t = campaignCopy[lang];
  const metadata = pageMeta(lang, "/q1", { title: t.metaTitle, description: t.metaDescription });
  return {
    ...metadata,
    alternates: {
      canonical: campaignPath(lang),
      languages: { ...Object.fromEntries(campaignLocales.map((locale) => [locale, campaignPath(locale)])), "x-default": campaignPath("he") },
    },
    openGraph: {
      ...metadata.openGraph,
      title: t.ogTitle,
      images: [{ url: "/img/set-flatlay.webp", alt: t.imageAlt }],
      alternateLocale: campaignLocales.filter((locale) => locale !== lang).map((locale) => LOCALE_META[locale].og),
    },
  };
}

function content(lang: CampaignLocale) {
  const t = campaignCopy[lang];
  const features = [
    { icon: Tags, title: t.feature1, copy: t.feature1Copy },
    { icon: ImageUp, title: t.feature2, copy: t.feature2Copy },
    { icon: ClipboardList, title: t.feature3, copy: t.feature3Copy },
    { icon: Sparkles, title: t.feature4, copy: t.feature4Copy },
  ];

  const products = [
    ["/img/hoodie.webp", t.hoodie],
    ["/img/sticker.webp", t.stickers],
    ["/img/mug.webp", t.mug],
    ["/img/rollup.webp", t.rollup],
    ["/img/tote.webp", t.tote],
    ["/img/business-card.webp", t.cards],
  ];

  const steps = [
    [t.step1, t.step1Copy],
    [t.step2, t.step2Copy],
    [t.step3, t.step3Copy],
  ];

  const setup = [
    [t.setup1, t.setup1Copy],
    [t.setup2, t.setup2Copy],
    [t.setup3, t.setup3Copy],
    [t.setup4, t.setup4Copy],
  ];

  const faq = [
    [t.faq1, t.faq1Copy],
    [t.faq2, t.faq2Copy],
    [t.faq3, t.faq3Copy],
    [t.faq4, t.faq4Copy],
    [t.faq5, t.faq5Copy],
    [t.faq6, t.faq6Copy],
    [t.faq7, t.faq7Copy],
  ];

  return { features, products, steps, setup, faq };
}

export default async function LandingPage() {
  const { lang, href, d } = await getI18n();
  if (!isCampaignLocale(lang)) notFound();
  const t = campaignCopy[lang];
  const { features, products, steps, setup, faq } = content(lang);
  const whatsapp = "https://wa.me/972539328311?text=" + encodeURIComponent(t.whatsappMessage);
  const preview = process.env.VERCEL_ENV === "preview";

  return (
    <div id="top" className={styles.page} dir={LOCALE_META[lang].dir} data-q1-preview={preview ? "true" : undefined}>
      <CampaignTracking />
      <a className={styles.skip} href="#main">{t.skip}</a>
      <LandingHeader lang={lang} theme={d.theme} />
      <nav className={styles.languages} aria-label={t.language}>
        {campaignLocales.map((locale) => (
          <Link key={locale} href={campaignPath(locale)} lang={locale} hrefLang={locale} translate="no"
            aria-current={locale === lang ? "page" : undefined} prefetch={false}>
            {LOCALE_META[locale].name}
          </Link>
        ))}
      </nav>

      <main id="main">
        <section className={styles.hero} aria-labelledby="headline">
          <div className={styles.shell}>
            <p className={styles.eyebrow}>{t.eyebrow}</p>
            <h1 id="headline">{t.headline}<br /><PrintHeroAccent>{t.headlineAccent}</PrintHeroAccent></h1>
            <p className={styles.intro}>{t.intro}</p>
            <div className={styles.buttons}>
              <a className={styles.primary} href="#contact" data-q1-event="campaign_cta" data-q1-label="hero_contact">{t.heroContact} <ArrowUpLeft className={styles.inlineArrow} size={17} aria-hidden="true" /></a>
              <a className={styles.secondary} href="#workflow" data-q1-event="campaign_cta" data-q1-label="hero_demo">{t.heroDemo} <ArrowDown size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <div className={styles.productStrip} dir="ltr" aria-hidden="true">
            {products.map(([src, name]) => (
              <div className={styles.heroProduct} key={src}>
                <Image src={src} alt="" fill sizes="(max-width: 740px) 135px, 220px" />
                <span dir={LOCALE_META[lang].dir}>{name}</span>
              </div>
            ))}
          </div>
        </section>

        <section id="workflow" className={`${styles.shell} ${styles.section} ${styles.workflowGrid}`} aria-labelledby="workflow-heading">
          <div>
            <h2 id="workflow-heading">{t.workflow}</h2>
            <ol className={styles.steps}>
              {steps.map(([name, copy], i) => (
                <li key={name}><span aria-hidden="true">0{i + 1}</span><div><h3>{name}</h3><p>{copy}</p></div></li>
              ))}
            </ol>
            <Link href={href("/")} prefetch={false} className={styles.textButton} data-q1-event="campaign_demo" data-q1-label="live_catalog">{t.catalog} <ArrowUpLeft className={styles.inlineArrow} size={16} aria-hidden="true" /></Link>
          </div>
          <GlowCard inner="p-0"><OrderDemo lang={lang} /></GlowCard>
        </section>

        <section className={styles.shell + " " + styles.section} aria-labelledby="feature-heading">
          <h2 id="feature-heading">{t.featureHeading}</h2>
          <div className={styles.features}>
            {features.map(({ icon: Icon, title, copy }) => (
              <GlowCard key={title} inner={styles.feature}>
                <Icon size={22} aria-hidden="true" /><h3>{title}</h3><p>{copy}</p>
              </GlowCard>
            ))}
          </div>
          <Link className={styles.textButton} href={demo} hrefLang="he" prefetch={false} data-q1-event="campaign_demo" data-q1-label="storefront">{t.showcase} <ArrowUpLeft className={styles.inlineArrow} size={16} aria-hidden="true" /></Link>
        </section>

        <section className={styles.shell + " " + styles.section} aria-labelledby="calculator-heading">
          <SavingsCalculator lang={lang} />
        </section>

        <section id="pricing" className={styles.workflow} aria-labelledby="pricing-heading">
          <div className={styles.shell + " " + styles.section}>
            <h2 id="pricing-heading">{t.pricing}</h2>
            <p className={styles.sub}>{t.pricingCopy}</p>
            <div className={styles.planGrid}>
              {campaignPlans(lang).map(({ id, name, price, period, details }) => {
                const managed = id === "managed";
                return <GlowCard key={id} inner={styles.plan}>
                  <p className={styles.planLabel}>{managed ? t.managedLabel : t.selfLabel}</p>
                  <h3>{name}</h3>
                  <p className={styles.price}><bdi>{price}</bdi> <span>{period}</span></p>
                  <ul>{details.map((detail) => <li key={detail}><Check size={17} aria-hidden="true" />{detail}</li>)}</ul>
                  <a className={managed ? styles.primary : styles.outline} href="#contact" data-q1-event="campaign_cta" data-q1-label={`plan_${id}`} data-q1-plan={id}>{managed ? t.managedCta : t.selfCta}<ArrowUpLeft className={styles.inlineArrow} size={16} aria-hidden="true" /></a>
                </GlowCard>;
              })}
            </div>
            <div className={styles.setup}>
              <h3>{t.setupHeading}</h3>
              <dl>{setup.map(([term, copy]) => <div key={term}><dt>{term}</dt><dd>{copy}</dd></div>)}</dl>
              <p><strong>{t.storage}</strong> {t.storageCopy}</p>
            </div>
          </div>
        </section>

        <section id="faq" className={styles.shell + " " + styles.section + " " + styles.faq} aria-labelledby="faq-heading">
          <h2 id="faq-heading">{t.faq}</h2>
          <FaqList items={faq.map(([q, a]) => ({ q, a }))} />
        </section>

        <section id="contact" className={styles.contact} aria-labelledby="contact-heading">
          <div className={styles.shell + " " + styles.section + " " + styles.contactGrid}>
            <div>
              <h2 id="contact-heading">{t.contact}</h2>
              <p>{t.contactCopy}</p>
              <a className={styles.secondary} href={whatsapp} target="_blank" rel="noopener noreferrer" data-q1-event="campaign_whatsapp" data-q1-label="contact_whatsapp"><MessageCircle size={19} aria-hidden="true" /> {t.whatsappCta}<span className="sr-only"> ({t.newTab})</span></a>
            </div>
            <GlowCard inner={styles.formBox}>
              <h3>{t.formHeading}</h3>
              <LeadForm lang={lang} preview={preview} />
              <p className={styles.formNote}>{t.privacyCopy} <a href="https://www.tevel.space/legal/privacy">{t.privacy}</a></p>
            </GlowCard>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.shell}>
          <span>{t.footerBrand}</span>
          <nav aria-label={t.footerLinks}>
            <Link href={href("/accessibility")} prefetch={false}>{d.a11y.statement}</Link>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" data-q1-event="campaign_whatsapp" data-q1-label="footer_whatsapp">{t.whatsapp} <ArrowUpLeft className={styles.inlineArrow} size={14} aria-hidden="true" /><span className="sr-only"> ({t.newTab})</span></a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
