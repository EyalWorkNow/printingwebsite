"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CircleHelp, ClipboardList, House, Phone, Tags } from "lucide-react";
import { LiquidNav, type LiquidNavItem } from "@/components/liquid-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import styles from "./sales.module.css";

const items: LiquidNavItem[] = [
  { label: "ראש הדף", href: "#top", icon: <House />, fx: "glow" },
  { label: "איך זה עובד", href: "#workflow", icon: <ClipboardList />, fx: "wave" },
  { label: "מסלולים", href: "#pricing", icon: <Tags />, fx: "pop" },
  { label: "שאלות נפוצות", href: "#faq", icon: <CircleHelp />, fx: "spin" },
];
const callHref = "tel:+972525955501";
const callLabel = "שיחה עם נציג בטלפון 052-5955-501";

export function LandingHeader() {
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
  }, []);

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
          <Link href="/" prefetch={false} className={styles.wordmark} aria-label="דפוס, דף הבית">דפוס<span>.</span></Link>
          <div className={`nv-dock ${styles.liquidNav}`}>
            <LiquidNav items={items} active={active} onPick={setActive} label="ניווט בדף" />
          </div>
          <div className={styles.navActions}>
            <ThemeToggle className={styles.themeToggle} />
            <a ref={topCall} href={callHref} aria-label={callLabel} className={styles.navCta}>
              <Phone size={16} aria-hidden="true" />
              שיחה עם נציג
            </a>
          </div>
        </div>
      </header>
      {showFloatingCall && (
        <a href={callHref} aria-label={callLabel} title={callLabel} className={styles.floatingCall}>
          <Phone size={20} aria-hidden="true" />
        </a>
      )}
    </>
  );
}
