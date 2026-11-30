"use client";

import { useEffect, useRef } from "react";

// Pastel mountain range printed in ordered (Bayer) dither, with valley mist drifting across it — the hero backdrop.
// Adapted from the "Ridgeline Dither Footer" (21st.dev) the owner supplied: kept the ridge/mist/dither renderer, the
// back-to-front reveal, pointer parallax and the "lantern" that parts the mist; dropped the footer chrome (columns,
// socials, altimeter, click gust). Fills its positioned parent; pointer is read from that parent.
const TONES = ["#fbf7f4", "#f8e9ef", "#f1d6e4", "#e6c1da", "#d4b0e2", "#bba0dc", "#9d8bd0"];
const LAYERS = 6, MIST = 0.75, RADIUS = 140, SEED = 7;

const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64);
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const pack = ([r, g, b]: number[]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
function hash(x: number, y: number, s: number) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function noise(x: number, y: number, s: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x: number, y: number, s: number, oct: number) {
  let sum = 0, amp = 0.5, norm = 0;
  for (let o = 0; o < oct; o++) { sum += noise(x, y, s + o * 31) * amp; norm += amp; x *= 2.03; y *= 2.03; amp *= 0.5; }
  return sum / norm;
}
const smooth = (e0: number, e1: number, x: number) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const dither = (tone: number, n: number, b: number) => Math.min(n - 1, Math.floor(Math.min(1, Math.max(0, tone)) * (n - 1) + b));

/** Crest row per column of ridge i (0 = farthest); far ridges higher with smaller peaks, near ones lower and broader. */
function ridgeline(cols: number, rows: number, i: number, margin: number) {
  const k = i / (LAYERS - 1), n = cols + margin * 2, out = new Float32Array(n);
  const base = rows * (0.38 + 0.66 * Math.pow(k, 1.4)), amp = rows * (0.2 + 0.24 * k), freq = 6 - 3.8 * k;
  const flankL = rows * 0.5 * k ** 3 * (0.55 + 0.6 * hash(i, 11, SEED)), flankR = rows * 0.5 * k ** 3 * (0.55 + 0.6 * hash(i, 13, SEED));
  const ceil = rows * 0.17, tilt = (hash(i, 7, SEED) - 0.5) * rows * 0.34 * (0.4 + k), s = SEED * 13 + i * 101;
  for (let x = 0; x < n; x++) {
    const u = (x - margin) / cols;
    const r1 = 1 - Math.abs(noise(u * freq + i * 3.7, 0.5, s) * 2 - 1), r2 = 1 - Math.abs(noise(u * freq * 2.3, 3.5, s + 1) * 2 - 1);
    const h = r1 * r1 * 0.62 + r2 * 0.24 + fbm(u * freq * 4.1, 9.5, s + 2, 3) * 0.14;
    const e = Math.min(1.2, Math.abs(u * 2 - 1));
    const y = base - h * amp + tilt * (u - 0.5) * 2 - (u < 0.5 ? flankL : flankR) * e * e * Math.sqrt(e);
    out[x] = y < ceil ? ceil - (ceil - y) * 0.25 : y;
  }
  return out;
}

export function DitherRidges({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, host = canvas?.parentElement, ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pal = new Uint32Array(TONES.map((t) => pack(hex(t)))), nT = pal.length;
    const start = performance.now();
    let PIXEL = 2; // ponytail: 3 px dither cells on wide screens = 2.25× fewer pixels for this per-pixel JS loop; a WebGL port if it's still heavy
    let cols = 1, rows = 1, margin = 2, img: ImageData | null = null, buf = new Uint32Array(0);
    let tops: Float32Array[] = [], pools: Float32Array[] = [], colTop = new Float32Array(0), colSlope = new Float32Array(0), colPool = new Float32Array(0);
    let fog = new Float32Array(0), fw = 1, fh = 1, fadeTo = 1;
    let raf = 0, visible = true, lastTick = start, lastDraw = 0;
    let tx = 0, ty = 0, ex = 0, ey = 0, inside = false, clear = 0, pt = 0, pe = 0;

    const layout = () => {
      const r = host.getBoundingClientRect();
      PIXEL = r.width >= 1024 ? 3 : 2;
      cols = Math.max(8, Math.ceil(r.width / PIXEL)); rows = Math.max(8, Math.ceil(r.height / PIXEL));
      canvas.width = cols; canvas.height = rows; canvas.style.width = cols * PIXEL + "px"; canvas.style.height = rows * PIXEL + "px";
      img = ctx.createImageData(cols, rows); buf = new Uint32Array(img.data.buffer);
      margin = Math.ceil(cols * 0.045) + 3; fadeTo = rows * 0.3;
      tops = []; pools = [];
      for (let i = 0; i < LAYERS; i++) {
        const t = ridgeline(cols, rows, i, margin), pool = new Float32Array(t.length);
        for (let x = 0; x < t.length; x++) pool[x] = 0.45 + 1.1 * fbm(((x - margin) / cols) * 4, i * 5.3, SEED + 9, 2);
        tops.push(t); pools.push(pool);
      }
      colTop = new Float32Array(LAYERS * cols); colSlope = new Float32Array(LAYERS * cols); colPool = new Float32Array(LAYERS * cols);
      fw = (cols >> 2) + 2; fh = (rows >> 2) + 2; fog = new Float32Array(fw * fh); // mist at ¼ res: it is soft anyway, and it was half the frame cost
    };

    const draw = (now: number) => {
      if (!img) return;
      const dt = Math.min(64, now - lastTick); lastTick = now;
      const age = reduced ? 1e9 : now - start;
      const e1 = 1 - Math.pow(0.82, dt / 16.7), e2 = 1 - Math.pow(0.93, dt / 16.7);
      ex += (tx - ex) * e1; ey += (ty - ey) * e1;
      clear += ((inside ? 1 : 0) - clear) * e2; pe += ((reduced ? 0 : pt) - pe) * e2;
      const fogT = reduced ? 0 : (now / 1000) * 0.045;
      const sx = 18 / cols, sy = 8.8 / rows;
      for (let gy = 0; gy < fh; gy++) for (let gx = 0; gx < fw; gx++) {
        const nx = gx * sx + fogT, ny = gy * sy, warp = noise(nx * 0.45 - fogT * 0.6, ny * 0.8, 77) * 0.6;
        fog[gy * fw + gx] = smooth(0.3, 0.74, fbm(nx + warp, ny + warp * 0.4, 31, 3));
      }
      const rev = new Float32Array(LAYERS), k = new Float32Array(LAYERS), toneBase = new Float32Array(LAYERS);
      for (let i = 0; i < LAYERS; i++) {
        k[i] = i / (LAYERS - 1);
        rev[i] = ease((age - 200 - i * 170) / 1300);
        toneBase[i] = 0.16 + 0.76 * Math.pow(k[i], 1.6);
        const depth = rows * (0.08 + 0.42 * k[i]), rise = (1 - rev[i]) * rows * 0.09;
        const shift = Math.round(pe * (0.25 + k[i]) * 0.75 * (margin - 3)), t = tops[i], last = t.length - 1;
        for (let x = 0; x < cols; x++) {
          const at = x + margin + shift;
          colTop[i * cols + x] = t[at] + rise;
          colSlope[i * cols + x] = t[Math.min(last, at + 2)] - t[Math.max(0, at - 2)];
          colPool[i * cols + x] = depth * pools[i][at];
        }
      }
      const lift = 1 - ease((age - 700) / 1800), r2 = (RADIUS / PIXEL) ** 2;
      for (let y = 0; y < rows; y++) {
        const fade = smooth(0, fadeTo, y), frow = (y >> 2) * fw, by = (y & 7) * 8, dyc = (y - ey) * 1.5;
        for (let x = 0; x < cols; x++) {
          let L = -1;
          for (let i = LAYERS - 1; i >= 0; i--) if (y >= colTop[i * cols + x]) { L = i; break; }
          let tone = 0, mk = 0.3;
          if (L >= 0) {
            const kk = k[L], d = y - colTop[L * cols + x], depth = colPool[L * cols + x];
            tone = toneBase[L] * (1 - smooth(0, depth, d) * (0.88 - 0.45 * kk));
            const sl = colSlope[L * cols + x] * 0.06;
            tone += Math.max(-0.2, Math.min(0.2, sl)) * (1 - smooth(0, depth * 0.5, d));
            tone += (hash(x + Math.round(colTop[L * cols + x] * 7), d | 0, L) - 0.5) * 0.07 * kk;
            tone *= rev[L]; mk = 0.95 - 0.5 * kk;
          } else tone = 0.05 * smooth(rows * 0.15, rows * 0.6, y);
          let m = fog[frow + (x >> 2)] * MIST * mk;
          if (clear > 0.01) {
            const dx = x - ex, q = (dx * dx + dyc * dyc) / r2;
            if (q < 4) { const c = clear * Math.exp(-q); m *= 1 - c * 0.92; if (L >= 0) tone += c * 0.16 * rev[L]; }
          }
          m = Math.min(1, m + lift * 0.55);
          tone = (Math.min(0.93, tone) * (1 - m) + 0.09 * m * (1 - lift)) * fade;
          buf[y * cols + x] = pal[dither(tone, nT, BAYER[by + (x & 7)])];
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    // CPU budget (this is a per-pixel JS renderer): full rate only during the 3 s reveal, ~30 fps under the pointer,
    // ~8 fps for the slow idle mist drift. Uncapped it held the main thread at 35% idle / 100%+ on hover.
    const loop = (now: number) => {
      raf = 0;
      if (!visible) return;
      const gap = now - start < 3200 ? 0 : inside || Math.abs(pt - pe) > 0.001 ? 33 : 120;
      if (now - lastDraw >= gap) { draw(now); lastDraw = now; }
      if (!reduced || inside) raf = requestAnimationFrame(loop);
    };
    const wake = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = host.getBoundingClientRect();
      pt = ((e.clientX - r.left) / r.width) * 2 - 1;
      tx = (e.clientX - r.left) / PIXEL; ty = (e.clientY - r.top) / PIXEL;
      if (!inside) { ex = tx; ey = ty; }
      inside = true; wake();
    };
    const onLeave = () => { pt = 0; inside = false; wake(); };

    layout(); draw(performance.now()); wake();
    host.addEventListener("pointermove", onMove); host.addEventListener("pointerleave", onLeave);
    const ro = new ResizeObserver(() => { layout(); draw(performance.now()); wake(); }); ro.observe(host);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) { lastTick = performance.now(); wake(); } }); io.observe(host);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); host.removeEventListener("pointermove", onMove); host.removeEventListener("pointerleave", onLeave); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute bottom-0 left-0 max-w-none [image-rendering:pixelated] ${className ?? ""}`} />;
}
