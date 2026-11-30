"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/track";

// "You may also like": the server renders a card for every product (cards) and a fallback order (same category);
// after mount the order comes from /api/recs — co-interest, tags, this visitor's taste, popularity (lib/recs.ts).
export function Recs({ store, product, cards, fallback, n, title, grid, itemClass }: {
  store: "print" | "fashion"; product: string; cards: Record<string, React.ReactNode>; fallback: string[]; n: number; title: string; grid: string; itemClass?: Record<number, string>; // per position, e.g. { 3: "md:max-lg:hidden" }
}) {
  const [ids, setIds] = useState(fallback);
  useEffect(() => {
    let live = true;
    let visitor = "";
    try { visitor = localStorage.getItem("dfus-vid") ?? ""; } catch { /* none */ }
    fetch(`/api/recs?${new URLSearchParams({ store, product, ...(visitor && { visitor }) })}`).then((r) => r.json())
      .then((j) => { if (live && Array.isArray(j.ids) && j.ids.length) setIds(j.ids); }).catch(() => {});
    return () => { live = false; };
  }, [store, product]);
  const shown = ids.filter((id) => cards[id]).slice(0, n);
  if (!shown.length) return null;
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className={grid}>
        {shown.map((id, i) => <li key={id} className={itemClass?.[i]} onClickCapture={() => track("rec_click", { from: product, pos: i }, { product: id })}>{cards[id]}</li>)}
      </ul>
    </section>
  );
}
