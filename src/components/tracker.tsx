"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { flush, isNewSession, productOf, setStore, track, type StoreId } from "@/lib/track";

// Mounted once per store layout. Automatic events:
// page_view (+ traffic source on a session's first page) · page_leave (visible time on the page, max scroll %) ·
// click (every link/button: its label + target) · copy · image_save_attempt (right-click on a photo) · js_error.
// Feature events (add_to_cart, like, coupon, checkout, zoom…) are sent where they happen via track().
const device = () => (innerWidth < 768 ? "mobile" : innerWidth < 1024 ? "tablet" : "desktop");
const label = (el: Element) => (el.getAttribute("aria-label") || (el as HTMLElement).innerText || el.getAttribute("title") || "").replace(/\s+/g, " ").trim().slice(0, 60);

export function Tracker({ store }: { store: StoreId }) {
  const path = usePathname();
  const page = useRef({ path: "", visible: 0, since: 0, scroll: 0 });

  useEffect(() => { setStore(store); }, [store]);

  // page view / leave
  useEffect(() => {
    const p = page.current;
    const leave = () => {
      if (!p.path) return;
      if (p.since) p.visible += Date.now() - p.since;
      track("page_leave", { scroll: p.scroll }, { dur: Math.min(p.visible, 2 * 3600_000), path: p.path });
      p.path = "";
    };
    leave(); // the previous page (client-side navigation)
    Object.assign(p, { path, visible: 0, since: document.visibilityState === "visible" ? Date.now() : 0, scroll: 0 });
    const props: Record<string, unknown> = { device: device(), title: document.title.slice(0, 80) };
    if (location.search) props.q = location.search.slice(0, 200);
    if (isNewSession()) {
      const sp = new URLSearchParams(location.search);
      let ref = "";
      try { ref = document.referrer ? new URL(document.referrer).host : ""; } catch { /* bad referrer */ }
      if (ref && ref !== location.host) props.ref = ref;
      for (const k of ["utm_source", "utm_medium", "utm_campaign"]) if (sp.get(k)) props[k] = sp.get(k)!.slice(0, 80);
      props.lang = navigator.language; props.entry = true;
    }
    track("page_view", props, { product: productOf(path) });
    return leave;
  }, [path]);

  // listeners that live for the whole visit
  useEffect(() => {
    const p = page.current;
    const vis = () => {
      if (document.visibilityState === "hidden") { if (p.since) { p.visible += Date.now() - p.since; p.since = 0; } flush(true); }
      else p.since = Date.now();
    };
    const hide = () => {
      if (p.path) { if (p.since) p.visible += Date.now() - p.since; p.since = 0; track("page_leave", { scroll: p.scroll }, { dur: p.visible, path: p.path }); p.path = ""; }
      flush(true);
    };
    const scroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const pct = max > 0 ? Math.round((scrollY / max) * 100) : 100;
      if (pct > p.scroll) p.scroll = Math.min(100, pct);
    };
    const click = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.("a,button,summary,select,[role=button],[role=tab],input[type=checkbox],input[type=radio]");
      if (!el) return;
      const href = el.getAttribute("href");
      track("click", { label: label(el), el: el.tagName.toLowerCase(), ...(href && { href: href.slice(0, 120) }) });
    };
    const copy = () => track("copy", { chars: String(getSelection() ?? "").length });
    const ctx = (e: MouseEvent) => { if ((e.target as Element).tagName === "IMG") track("image_save_attempt"); };
    const err = (e: ErrorEvent) => track("js_error", { msg: String(e.message).slice(0, 160) });
    document.addEventListener("visibilitychange", vis);
    addEventListener("pagehide", hide);
    addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("click", click, true);
    document.addEventListener("copy", copy);
    document.addEventListener("contextmenu", ctx);
    addEventListener("error", err);
    return () => {
      document.removeEventListener("visibilitychange", vis); removeEventListener("pagehide", hide); removeEventListener("scroll", scroll);
      document.removeEventListener("click", click, true); document.removeEventListener("copy", copy); document.removeEventListener("contextmenu", ctx); removeEventListener("error", err);
    };
  }, []);
  return null;
}
