"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// "Add to bag" with the cart animation: the cart races in, a pastel box drops into it, the cart zooms out, then "done".
// onAdd returns false when nothing was added (e.g. no size picked) — then the button doesn't animate.
type Stage = "idle" | "racing-in" | "box-drop" | "zoom-out" | "done";

export function AnimatedCartButton({ onAdd, label = "הוספה לסל", doneLabel = "נוסף לסל", className }: { onAdd: () => boolean; label?: string; doneLabel?: string; className?: string }) {
  const [stage, setStage] = useState<Stage>("idle");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function click() {
    if (stage !== "idle" || !onAdd()) return;
    timers.current.forEach(clearTimeout);
    setStage("racing-in");
    timers.current = ([[220, "box-drop"], [520, "zoom-out"], [820, "done"], [2200, "idle"]] as const).map(([ms, s]) => setTimeout(() => setStage(s), ms));
  }
  const done = stage === "done", moving = stage === "racing-in" || stage === "zoom-out";

  return (
    <button type="button" onClick={click} aria-disabled={stage !== "idle"} dir="ltr" aria-live="polite"
      className={cn(`group relative h-14 w-full select-none overflow-hidden rounded-2xl border bg-gradient-to-b from-[#1c1c21] to-[#111113] text-base font-semibold tracking-wide text-[#f4f4f5] outline-none transition-all duration-300 ease-out focus-visible:ring-2 focus-visible:ring-[#c4b5fd]`,
        stage === "idle" ? "cursor-pointer border-[#2e2e36] hover:border-[#c4b5fd]/50 hover:from-[#24242b] hover:to-[#16161a] hover:shadow-[0_10px_28px_-8px_rgba(196,181,253,0.28)] active:scale-95" : "cursor-default",
        stage === "racing-in" && "scale-95 border-[#fdba74]/40",
        (stage === "box-drop" || stage === "zoom-out") && "border-[#c4b5fd]/50",
        done ? "scale-[1.02] border-[#86efac]/70 shadow-[0_0_26px_-4px_rgba(134,239,172,0.38)]" : "shadow-[0_8px_22px_-6px_rgba(0,0,0,0.45)]", className)}>
      {stage === "idle" && <span className="pointer-events-none absolute inset-0 -translate-x-full skew-x-12 bg-gradient-to-r from-transparent via-[#c4b5fd]/15 to-transparent transition-transform duration-700 ease-in-out group-hover:translate-x-full" />}
      <span className={cn("pointer-events-none absolute inset-0 bg-gradient-to-r from-[#86efac]/15 via-[#a7f3d0]/10 to-[#c4b5fd]/15 transition-opacity duration-300", done ? "opacity-100" : "opacity-0")} />

      <span className={cn("absolute inset-0 z-30 flex items-center justify-center gap-2 transition-all duration-250 ease-[cubic-bezier(0.34,1.56,0.64,1)]", stage === "idle" ? "translate-y-0 scale-100 opacity-100" : "-translate-y-7 scale-75 opacity-0")}>{label}</span>
      <span className={cn("absolute inset-0 z-30 flex items-center justify-center gap-2 font-bold text-[#a7f3d0] transition-all duration-350 ease-[cubic-bezier(0.34,1.56,0.64,1)]", done ? "translate-y-0 scale-100 opacity-100" : "translate-y-6 scale-50 opacity-0")}>
        <svg fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="#86efac" className="h-5 w-5" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" strokeOpacity="0.3" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.5 12.5l2.3 2.3 4.7-5" className={done ? "acb-check-path" : ""} />
        </svg>
        <span>{doneLabel}</span>
      </span>

      {/* speed lines */}
      <div className={cn("pointer-events-none absolute inset-0 z-10 flex flex-col justify-center gap-1.5 pl-5 transition-opacity duration-150", moving ? "opacity-100" : "opacity-0")}>
        <span className="acb-line-1 h-[2px] w-8 rounded-full bg-[#c4b5fd]/60" />
        <span className="acb-line-2 h-[2px] w-14 rounded-full bg-[#86efac]/70" />
        <span className="acb-line-3 h-[2px] w-6 rounded-full bg-[#fdba74]/50" />
      </div>
      {/* sparks when the box lands */}
      {stage === "box-drop" && (
        <div className="pointer-events-none absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2">
          <span className="acb-spark-a absolute -top-4 -left-3 h-1.5 w-1.5 rounded-full bg-[#fdba74]" />
          <span className="acb-spark-b absolute -top-5 right-0 h-1.5 w-1.5 rounded-full bg-[#86efac]" />
          <span className="acb-spark-c absolute -top-3 left-3 h-1.5 w-1.5 rounded-full bg-[#c4b5fd]" />
        </div>
      )}
      {/* the box */}
      <div className={cn("pointer-events-none absolute left-1/2 z-20 -translate-x-1/2",
        (stage === "idle" || stage === "racing-in") && "-top-7 -rotate-12 scale-75 opacity-0 transition-none",
        stage === "box-drop" && "top-[20%] rotate-0 scale-100 opacity-100 transition-all duration-250 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
        stage === "zoom-out" && "top-[24%] left-[124%] rotate-12 scale-90 opacity-0 transition-all duration-300 ease-[cubic-bezier(0.55,0.06,0.68,0.19)]",
        done && "-top-7 opacity-0 transition-none")}>
        <svg viewBox="0 0 448 512" className="h-4 w-4 drop-shadow-[0_2px_6px_rgba(253,186,116,0.45)]" aria-hidden="true">
          <path fill="#fdba74" d="M50.7 58.5L0 160l208 0 0-128L93.7 32C75.5 32 58.9 42.3 50.7 58.5zM240 160l208 0L397.3 58.5C389.1 42.3 372.5 32 354.3 32L240 32l0 128zm208 32L0 192 0 416c0 35.3 28.7 64 64 64l320 0c35.3 0 64-28.7 64-64l0-224z" />
          <rect x="206" y="32" width="36" height="128" fill="#c4b5fd" />
        </svg>
      </div>
      {/* the cart */}
      <div className={cn("pointer-events-none absolute top-1/2 z-20 -translate-x-1/2 -translate-y-1/2",
        stage === "idle" && "left-[-18%] rotate-0 scale-100 opacity-0 transition-none",
        stage === "racing-in" && "left-1/2 -rotate-12 scale-110 opacity-100 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
        stage === "box-drop" && "top-[55%] left-1/2 rotate-0 scale-x-110 scale-y-90 opacity-100 transition-all duration-180 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
        stage === "zoom-out" && "top-1/2 left-[122%] rotate-12 scale-105 opacity-0 transition-all duration-300 ease-[cubic-bezier(0.55,0.06,0.68,0.19)]",
        done && "left-[-18%] opacity-0 transition-none")}>
        <svg fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="#f4f4f5" className="h-8 w-8 drop-shadow-[0_3px_8px_rgba(0,0,0,0.5)]" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272" />
          <circle cx="6" cy="20.25" r="1.25" fill="#c4b5fd" stroke="none" />
          <circle cx="18.75" cy="20.25" r="1.25" fill="#86efac" stroke="none" />
        </svg>
      </div>
      {done && <span className="acb-progress pointer-events-none absolute right-0 bottom-0 left-0 h-[2.5px] bg-gradient-to-r from-[#86efac] via-[#c4b5fd] to-[#fdba74]" />}
    </button>
  );
}
