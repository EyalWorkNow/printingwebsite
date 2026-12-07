"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CircleHelp, ClipboardList, House, Phone, Tags } from "lucide-react";
import { LiquidNav, type LiquidNavItem } from "@/components/liquid-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { localePath } from "@/i18n/config";
import type { Dict } from "@/i18n/dict/he";
import { campaignCopy, type CampaignLocale } from "./copy";
import styles from "./sales.module.css";

const navItems = (t: typeof campaignCopy.he): LiquidNavItem[] => [
  { label: t.topNav, href: "#top", icon: <House />, fx: "glow" },
  { label: t.workflowNav, href: "#workflow", icon: <ClipboardList />, fx: "wave" },
  { label: t.plansNav, href: "#pricing", icon: <Tags />, fx: "pop" },
  { label: t.faqNav, href: "#faq", icon: <CircleHelp />, fx: "spin" },
];
const callHref = "tel:+972525955501";

export function LandingHeader({ lang, theme }: { lang: CampaignLocale; theme: Dict["theme"] }) {
  const t = campaignCopy[lang];
  const items = useMemo(() => navItems(t), [t]);
  const [active, setActive] = useState(0);
  const [showFloatingCall, setShowFloatingCall] = useState(false);
  const topCall = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    function syncNav() {
      setActive(Math.max(0, items.findIndex(({ href }) => href === location.hash)));
    }

    syncNav();
    window.addEventListener("hashchange", syncNav);
    return () => window.removeEventListener("hashchange", syncNav);
  }, [items]);

  useEffect(() => {
    const link = topCall.current;
    if (!link) return;

    const observer = new IntersectionObserver(([entry]) => {
      setShowFloatingCall(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
    });
    observer.observe(link);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header className={styles.nav}>
        <div className={`${styles.shell} ${styles.landingNav}`}>
          <Link href={localePath(lang, "/")} prefetch={false} className={styles.wordmark} aria-label={t.homeLabel}>{t.brand}<span>.</span></Link>
          <div className={`nv-dock ${styles.liquidNav}`}>
            <LiquidNav items={items} active={active} onPick={setActive} label={t.navLabel} />
          </div>
          <div className={styles.navActions}>
            <ThemeToggle t={theme} className={styles.themeToggle} />
            <a ref={topCall} href={callHref} aria-label={t.callLabel} className={styles.navCta}>
              <Phone size={16} aria-hidden="true" />
              {t.call}
            </a>
          </div>
        </div>
      </header>
      {showFloatingCall && (
        <a href={callHref} aria-label={t.callLabel} title={t.callLabel} className={styles.floatingCall}>
          <Phone size={20} aria-hidden="true" />
        </a>
      )}
    </>
  );
}
