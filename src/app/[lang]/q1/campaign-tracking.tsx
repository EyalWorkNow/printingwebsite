"use client";

import { useEffect } from "react";
import { flush, NO_TRACK_KEY, track } from "@/lib/track";

const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

function attribution() {
  const query = new URLSearchParams(location.search);
  const values: Record<string, string> = {};
  for (const key of keys) {
    const value = query.get(key);
    if (value && /^[\p{L}\p{N}_.~-]{1,80}$/u.test(value)) values[key] = value;
  }
  if (!values.utm_source && query.has("fbclid")) values.utm_source = "facebook";
  return values;
}

function trackingAllowed() {
  try { return !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl && !localStorage.getItem(NO_TRACK_KEY); }
  catch { return false; }
}

export function campaignEvent(event: string, label: string, immediate = false) {
  if (!trackingAllowed() || document.querySelector('[data-q1-preview="true"]')) return;
  const fields = { label, ...attribution() };
  track(event, fields);
  if (immediate) flush(true);
  // Public integration hook only. This page does not load Meta or GTM.
  const layer = (window as Window & { dataLayer?: Record<string, unknown>[] }).dataLayer;
  if (Array.isArray(layer)) layer.push({ event, ...fields });
}

export function CampaignTracking() {
  useEffect(() => {
    campaignEvent("campaign_view", "q1");
    function click(e: MouseEvent) {
      if (!(e.target instanceof Element)) return;
      const el = e.target.closest<HTMLElement>("[data-q1-event][data-q1-label]");
      if (el?.dataset.q1Plan) {
        const plan = document.querySelector<HTMLSelectElement>("#contact select[name=plan]");
        if (plan) plan.value = el.dataset.q1Plan;
      }
      if (el?.dataset.q1Event && el.dataset.q1Label) campaignEvent(el.dataset.q1Event, el.dataset.q1Label, true);
    }
    function visibility() { if (document.visibilityState === "hidden") flush(true); }
    document.addEventListener("click", click);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      document.removeEventListener("click", click);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  return null;
}
