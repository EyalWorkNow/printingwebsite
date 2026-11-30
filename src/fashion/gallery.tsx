"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils";
import { track } from "@/lib/track";

// Product photos: one large photo with the others as thumbnails beside it (below it on phones).
// Click the large photo → full-screen viewer: click/tap to zoom ×2.5 at that point (the photo follows the pointer), arrows /
// swipe / keyboard to move between photos, Esc to close. Photos can't be dragged out or right-clicked (see ImageGuard).
export function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const swipe = useSwipe((d) => setI((x) => (x + d + photos.length) % photos.length));
  if (!photos.length) return <div className="aspect-[4/5] rounded-3xl bg-muted" />;

  return (
    <div className="flex flex-col gap-3 md:flex-row-reverse">
      <button type="button" onClick={() => { setOpen(true); track("image_zoom", { photo: i }); }} {...swipe} aria-label={`הגדלת התמונה — ${name}`}
        className="group relative aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-3xl border bg-muted/60 md:flex-1">
        <Image src={photos[i]} alt={name} fill priority sizes="(min-width: 768px) 45vw, 100vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" />
        <span className="absolute end-3 bottom-3 flex items-center gap-1.5 rounded-full bg-background/80 px-3 py-1.5 text-xs font-medium backdrop-blur"><ZoomIn className="h-3.5 w-3.5" /> הגדלה</span>
        {photos.length > 1 && <span className="absolute start-3 bottom-3 rounded-full bg-background/80 px-2.5 py-1 text-xs tabular-nums backdrop-blur md:hidden">{i + 1}/{photos.length}</span>}
      </button>
      {photos.length > 1 && (
        <div className="grid grid-cols-4 gap-2 md:flex md:w-[4.75rem] md:flex-col lg:w-24" role="tablist" aria-label="תמונות המוצר">
          {photos.map((src, k) => (
            <button key={src} type="button" role="tab" aria-selected={i === k} aria-label={`תמונה ${k + 1}`} onClick={() => { setI(k); track("photo_view", { photo: k }); }}
              className={cn("relative aspect-[4/5] overflow-hidden rounded-2xl border-2 bg-muted/60 transition", i === k ? "border-foreground" : "border-transparent opacity-65 hover:opacity-100")}>
              <Image src={src} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      {open && <Viewer photos={photos} name={name} index={i} setIndex={setI} onClose={() => setOpen(false)} />}
    </div>
  );
}

function Viewer({ photos, name, index, setIndex, onClose }: { photos: string[]; name: string; index: number; setIndex: (n: number) => void; onClose: () => void }) {
  const [zoom, setZoom] = useState<{ x: number; y: number }>(); // zoom origin in % of the photo
  const go = useCallback((d: number) => { setZoom(undefined); setIndex((index + d + photos.length) % photos.length); }, [index, photos.length, setIndex]);
  const closeRef = useRef<HTMLButtonElement>(null);
  const swipe = useSwipe((d) => { if (!zoom) go(d); });

  useEffect(() => {
    closeRef.current?.focus();
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowLeft") go(1); if (e.key === "ArrowRight") go(-1); }; // RTL: left = next
    addEventListener("keydown", key);
    return () => { document.body.style.overflow = prev; removeEventListener("keydown", key); };
  }, [go, onClose]);

  const at = (e: React.PointerEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }; };
  return (
    <div role="dialog" aria-modal="true" aria-label={`תמונות — ${name}`} className="fixed inset-0 z-[60] flex flex-col bg-black/92 text-white backdrop-blur-sm">
      <div className="flex items-center justify-between p-3">
        <span className="px-2 text-sm tabular-nums text-white/70" dir="ltr">{index + 1} / {photos.length}</span>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="סגירה" className="rounded-full p-2.5 hover:bg-white/10"><X className="h-6 w-6" /></button>
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden" {...swipe}
        onPointerMove={(e) => { if (zoom && e.pointerType === "mouse") setZoom(at(e)); }}
        onClick={(e) => setZoom(zoom ? undefined : at(e as unknown as React.PointerEvent<HTMLElement>))}>
        <Image src={photos[index]} alt={name} fill sizes="100vw" quality={90}
          className={cn("object-contain transition-transform duration-300", zoom ? "scale-[2.5] cursor-zoom-out" : "cursor-zoom-in")}
          style={zoom ? { transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
        {photos.length > 1 && <>
          <button type="button" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="התמונה הקודמת" className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-white/10 p-3 hover:bg-white/20"><ChevronRight className="h-6 w-6" /></button>
          <button type="button" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="התמונה הבאה" className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-white/10 p-3 hover:bg-white/20"><ChevronLeft className="h-6 w-6" /></button>
        </>}
      </div>
      <div className="flex justify-center gap-2 p-3">
        {photos.map((src, k) => (
          <button key={src} type="button" onClick={() => { setZoom(undefined); setIndex(k); }} aria-label={`תמונה ${k + 1}`} aria-current={k === index || undefined}
            className={cn("relative h-16 w-13 overflow-hidden rounded-xl border-2", k === index ? "border-white" : "border-transparent opacity-50 hover:opacity-100")}>
            <Image src={src} alt="" fill sizes="52px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

/** Horizontal swipe → d = +1 (next) / -1 (previous). RTL: swiping right shows the next photo. */
function useSwipe(on: (d: number) => void) {
  const x0 = useRef<number | null>(null);
  return {
    onTouchStart: (e: React.TouchEvent) => { x0.current = e.touches[0].clientX; },
    onTouchEnd: (e: React.TouchEvent) => {
      if (x0.current === null) return;
      const dx = e.changedTouches[0].clientX - x0.current; x0.current = null;
      if (Math.abs(dx) > 40) { e.preventDefault(); on(dx > 0 ? 1 : -1); } // preventDefault: no click (open/zoom) after a swipe
    },
  };
}

/** Blocks the browser's image context menu / drag inside the fashion store. Deterrent only — a screenshot still works. */
export function ImageGuard() {
  useEffect(() => {
    const stop = (e: Event) => { const t = e.target as HTMLElement; if (t.tagName === "IMG" && t.closest(".fashion-store")) e.preventDefault(); };
    addEventListener("contextmenu", stop); addEventListener("dragstart", stop);
    return () => { removeEventListener("contextmenu", stop); removeEventListener("dragstart", stop); };
  }, []);
  return null;
}
