import Link from "next/link";
import { GlowCard } from "@/components/glow-card";
import type { StoreId } from "@/lib/recs";

// Small building blocks shared by the analytics, tags and newsletter admin screens.
export const storeOf = (s?: string): StoreId => (s === "fashion" ? "fashion" : "print");
export const daysOf = (s?: string) => ([1, 7, 30, 90].includes(Number(s)) ? Number(s) : 30);
export const STORE_NAME: Record<StoreId, string> = { print: "דפוס", fashion: "Atelier · אופנה" };
export const fmtN = (n: number) => Math.round(n ?? 0).toLocaleString("he-IL");
export const pct = (x: number) => `${Math.round((x || 0) * 100)}%`;

export function Ms({ ms }: { ms: number }) {
  const s = Math.round((ms || 0) / 1000);
  return <span className="tabular-nums">{s < 60 ? `${s} שנ׳` : s < 3600 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} דק׳` : `${(s / 3600).toFixed(1)} שע׳`}</span>;
}

const chip = (on: boolean) => `rounded-full border px-3 py-1 text-sm ${on ? "border-foreground text-foreground" : "text-muted-foreground hover:text-foreground"}`;
export function StorePicker({ base, store, days }: { base: string; store: StoreId; days?: number }) {
  const q = (s: StoreId, d?: number) => `${base}?${new URLSearchParams({ store: s, ...(d && { days: String(d) }) })}`;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {(["print", "fashion"] as const).map((s) => <Link key={s} href={q(s, days)} className={chip(s === store)}>{STORE_NAME[s]}</Link>)}
      {days !== undefined && <span className="mx-1 h-5 w-px bg-border" />}
      {days !== undefined && [1, 7, 30, 90].map((d) => <Link key={d} href={q(store, d)} className={chip(d === days)}>{d === 1 ? "24 שעות" : `${d} ימים`}</Link>)}
    </div>
  );
}

export function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return <GlowCard className="h-auto" inner="space-y-3 p-4 md:p-5"><h2 className="font-semibold">{title}</h2>{children}</GlowCard>;
}

export function Table({ head, rows, empty }: { head: string[]; rows: React.ReactNode[][]; empty: string }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">{empty}</p>;
  return (
    <div className="max-h-[32rem] overflow-auto">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-card"><tr className="border-b">{head.map((h, i) => <th key={i} className="px-2 py-2 text-start text-xs font-medium whitespace-nowrap text-muted-foreground">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i} className="border-b last:border-0">{r.map((c, j) => <td key={j} className="px-2 py-1.5 tabular-nums">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

/** Two-series daily bars (a = tall/light, b = overlaid/dark). */
export function Bars({ rows, legend }: { rows: { label: string; a: number; b: number }[]; legend: [string, string] }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">אין נתונים</p>;
  const max = Math.max(1, ...rows.map((r) => r.a));
  return (
    <div className="space-y-2">
      <div className="flex h-40 items-end gap-[3px]" dir="ltr">
        {rows.map((r) => (
          <div key={r.label} className="relative flex-1" style={{ height: "100%" }} title={`${r.label}: ${legend[0]} ${r.a} · ${legend[1]} ${r.b}`}>
            <div className="absolute inset-x-0 bottom-0 rounded-t bg-[#f0a6cf]/60" style={{ height: `${(r.a / max) * 100}%` }} />
            <div className="absolute inset-x-[20%] bottom-0 rounded-t bg-[#b23d8a]" style={{ height: `${(r.b / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-muted-foreground" dir="ltr"><span>{rows[0].label}</span><span>{rows.at(-1)!.label}</span></div>
      <p className="flex gap-4 text-xs text-muted-foreground"><span><i className="me-1 inline-block h-2 w-2 rounded-full bg-[#f0a6cf]" />{legend[0]}</span><span><i className="me-1 inline-block h-2 w-2 rounded-full bg-[#b23d8a]" />{legend[1]}</span></p>
    </div>
  );
}
