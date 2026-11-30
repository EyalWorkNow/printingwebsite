"use client";

import { useEffect, useState } from "react";

// Like button with a real per-product count (api/like). The two numbers slide: "one" = count without my like, "two" = with it.
export function LikeButton({ productId }: { productId: string }) {
  const [s, setS] = useState<{ count: number; liked: boolean }>();
  useEffect(() => {
    let live = true;
    fetch(`/api/like?id=${encodeURIComponent(productId)}`).then((r) => r.json()).then((j) => { if (live && typeof j.count === "number") setS(j); }).catch(() => {});
    return () => { live = false; };
  }, [productId]);

  async function toggle() {
    if (!s) return;
    const next = { liked: !s.liked, count: s.count + (s.liked ? -1 : 1) };
    setS(next); // optimistic
    try {
      const j = await (await fetch("/api/like", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: productId }) })).json();
      if (typeof j.count === "number") setS(j); else setS(s);
    } catch { setS(s); }
  }

  const base = s ? s.count - (s.liked ? 1 : 0) : 0;
  return (
    <div className="lk" dir="ltr">
      <input id={`lk-${productId}`} type="checkbox" checked={!!s?.liked} onChange={toggle} disabled={!s} aria-label={s?.liked ? "הסרת לייק" : "לייק למוצר"} />
      <label htmlFor={`lk-${productId}`}>
        <svg className="lk-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m11.645 20.91-.007-.003-.022-.012a15.247 15.247 0 0 1-.383-.218 25.18 25.18 0 0 1-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0 1 12 5.052 5.5 5.5 0 0 1 16.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 0 1-4.244 3.17 15.247 15.247 0 0 1-.383.219l-.022.012-.007.004-.003.001a.752.752 0 0 1-.704 0l-.003-.001Z" /></svg>
        <span className="lk-text">אהבתי</span>
      </label>
      <span className="lk-count one" aria-hidden="true">{base}</span>
      <span className="lk-count two" aria-hidden="true">{base + 1}</span>
    </div>
  );
}
