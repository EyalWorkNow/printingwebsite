"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { track } from "@/lib/track";

// Heart (liked / not) on every card and on the product page. One shared store: the visitor's liked ids are fetched once
// per page load (GET /api/like), so a grid of 41 cards makes one request and card ↔ product page stay in sync.
let liked = new Set<string>();
let loaded: Promise<void> | undefined;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
function subscribe(f: () => void) {
  subs.add(f);
  loaded ??= fetch("/api/like").then((r) => r.json()).then((j) => { if (Array.isArray(j.ids)) { liked = new Set(j.ids); emit(); } }).catch(() => {});
  return () => { subs.delete(f); };
}
const useLiked = (id: string) => useSyncExternalStore(subscribe, () => liked.has(id), () => false);

async function toggle(id: string) {
  const was = liked.has(id);
  const set = (on: boolean) => { liked = new Set(liked); if (on) liked.add(id); else liked.delete(id); emit(); };
  set(!was); // optimistic
  track(was ? "unlike" : "like", undefined, { product: id });
  try {
    const j = await (await fetch("/api/like", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) })).json();
    if (typeof j.liked === "boolean") set(j.liked); else set(was);
    return j as { count?: number };
  } catch { set(was); return {}; }
}

/** Round heart button. `count` shows the product's like count beside it (product page). */
export function LikeButton({ productId, count: withCount, className }: { productId: string; count?: boolean; className?: string }) {
  const on = useLiked(productId);
  const [count, setCount] = useState<number>();
  useEffect(() => {
    if (!withCount) return;
    let live = true;
    fetch(`/api/like?id=${encodeURIComponent(productId)}`).then((r) => r.json()).then((j) => { if (live && typeof j.count === "number") setCount(j.count); }).catch(() => {});
    return () => { live = false; };
  }, [productId, withCount]);

  return (
    <button type="button" aria-pressed={on} aria-label={on ? "הסרה מהאהובים" : "הוספה לאהובים"}
      onClick={async (e) => { e.preventDefault(); e.stopPropagation(); const j = await toggle(productId); if (typeof j.count === "number") setCount(j.count); }}
      className={cn("inline-flex items-center gap-1.5 rounded-full bg-background/85 p-2 shadow-sm backdrop-blur transition hover:scale-110 active:scale-95", className)}>
      <Heart className={cn("h-4.5 w-4.5 transition", on ? "scale-110 fill-[#e0457b] stroke-[#e0457b]" : "stroke-foreground/70")} />
      {withCount && count !== undefined && <span className="pe-1 text-sm tabular-nums text-muted-foreground">{count}</span>}
    </button>
  );
}
