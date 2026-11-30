"use client";

import { useSyncExternalStore } from "react";
import { NO_TRACK_KEY } from "@/lib/track";

// "Don't count my own visits": a flag in this browser's localStorage that lib/track.ts checks.
const subs = new Set<() => void>();
const get = () => { try { return !!localStorage.getItem(NO_TRACK_KEY); } catch { return false; } };

export function NoTrackToggle() {
  const off = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, get, () => false);
  const flip = () => { try { if (off) localStorage.removeItem(NO_TRACK_KEY); else localStorage.setItem(NO_TRACK_KEY, "1"); } catch { /* blocked storage */ } subs.forEach((f) => f()); };
  return (
    <label className="flex items-center gap-2 text-foreground">
      <input type="checkbox" checked={off} onChange={flip} className="h-4 w-4" />
      לא לספור את הביקורים שלי מהדפדפן הזה
    </label>
  );
}
