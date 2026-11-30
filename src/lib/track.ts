"use client";

// First-party, anonymous analytics (both stores). Events queue here and go to /api/track in batches — every few seconds,
// and with sendBeacon when the page is hidden/closed. Identity = random ids only: visitor (localStorage, long-lived)
// and session (sessionStorage, rotates after 30 min idle). No names, emails or IPs are collected.
// Skipped: bots/automation, Global Privacy Control, and browsers the owner opted out ("don't track me" in the admin).
export type StoreId = "print" | "fashion";
type Ev = { type: string; path: string; product?: string; dur?: number; props?: Record<string, unknown>; t: number };

export const NO_TRACK_KEY = "dfus-notrack";
const IDLE = 30 * 60_000;
let store: StoreId = "print";
const queue: Ev[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;

const ls = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
function enabled() {
  if (typeof window === "undefined") return false;
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  return !n.webdriver && !n.globalPrivacyControl && !ls(NO_TRACK_KEY);
}
function ids() {
  let v = ls("dfus-vid");
  if (!v) { v = crypto.randomUUID(); try { localStorage.setItem("dfus-vid", v); } catch { /* private mode: per-tab id */ } }
  let s: { id: string; at: number } | null = null;
  try { s = JSON.parse(sessionStorage.getItem("dfus-sid") ?? "null"); } catch { /* none */ }
  const now = Date.now(), fresh = !s || now - s.at > IDLE;
  if (!s || fresh) s = { id: crypto.randomUUID(), at: now };
  s.at = now;
  try { sessionStorage.setItem("dfus-sid", JSON.stringify(s)); } catch { /* ok */ }
  return { visitor: v, session: s.id, fresh };
}

/** Product id from a shop URL: /p/<id>, /en/p/<id>, /fashion/p/<id>. */
export const productOf = (path: string) => /\/p\/([^/?#]+)/.exec(path)?.[1];

export function setStore(s: StoreId) { store = s; }
export function flush(beacon = false) {
  clearTimeout(timer); timer = undefined;
  if (!queue.length) return;
  const { visitor, session } = ids();
  const body = JSON.stringify({ store, visitor, session, events: queue.splice(0, 50) });
  if (beacon && navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }))) return;
  fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
}

/** Record one user action. `props` = small JSON (labels, ids, values) — never personal data. */
export function track(type: string, props?: Record<string, unknown>, extra?: { dur?: number; path?: string; product?: string }) {
  if (!enabled()) return;
  const path = extra?.path ?? location.pathname;
  queue.push({ type, path, product: extra?.product ?? productOf(path), dur: extra?.dur, props, t: Date.now() });
  if (queue.length >= 40) flush(); else timer ??= setTimeout(flush, 4000);
}

/** true once per new session — the first page view carries the traffic source. */
export const isNewSession = () => enabled() && ids().fresh;
