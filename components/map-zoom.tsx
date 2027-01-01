"use client";

/*
  Zoom and pan for a map stage: a record's battle map (record-theatre.tsx)
  and a review's situation map (review-stage.tsx) share it.

  - Ctrl or Cmd and the wheel (a trackpad pinch sends the same) zooms about
    the pointer; a plain wheel scrolls the page and shows a short hint.
    At the zoom limits the wheel is left to the browser.
  - Drag pans once the map is zoomed; two fingers pinch (from 1x too).
  - The + and - buttons, and the +, -, 0 and arrow keys on the map.
  - 1x to MAX_ZOOM.

  A zoom is just another fit: screen = k x (base fit) + (ox, oy), kept so
  the map always covers the stage. `apply` writes it wherever the map needs
  it; the stage carries `data-zoom` (the factor) and `data-zoomed` (k > 1,
  which switches touch-action from pan-y to none, globals.css).
*/
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import type { Fit } from "@/lib/campaigns";
import { applyFit } from "@/lib/landing/fit";

export const MAX_ZOOM = 8;
const STEP = 1.6;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Zoom and pan over the fitted map. */
export type Zoom = { k: number; ox: number; oy: number };

export type MapZoom = {
  zoom: number;
  zoomBy: (factor: number | "reset") => void;
  onKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
  /** A plain wheel just went by: show "Hold Ctrl and scroll to zoom". */
  hint: boolean;
  getFit: () => Fit;
};

export function useMapZoom(
  ref: RefObject<HTMLElement | null>,
  opts: {
    /** The unzoomed fit for the stage at its present size. */
    base: (el: HTMLElement) => Fit;
    /** Called after each change, with the zoomed fit already written onto the stage's CSS variables. */
    apply?: (el: HTMLElement, fit: Fit, z: Zoom) => void;
    /** Refit (as on a resize) when this changes. */
    key?: unknown;
  }
): MapZoom {
  const optsRef = useRef(opts);
  useLayoutEffect(() => {
    optsRef.current = opts;
  });
  const baseRef = useRef<Fit>({ s: 1, tx: 0, ty: 0 });
  const fitRef = useRef<Fit>({ s: 1, tx: 0, ty: 0 });
  const zoomRef = useRef<Zoom>({ k: 1, ox: 0, oy: 0 });
  const [zoom, setZoom] = useState(1);
  const [hint, setHint] = useState(false);
  const glide = useRef(0);
  const glideTimer = useRef(0);
  const hintTimer = useRef(0);

  /** Writes the zoomed fit (kept on the map) onto the stage; true if the view changed. */
  const show = useCallback(() => {
    const el = ref.current;
    if (!el) return false;
    const b = baseRef.current;
    const z = zoomRef.current;
    const W = el.clientWidth;
    const H = el.clientHeight;
    z.k = clamp(z.k, 1, MAX_ZOOM);
    z.ox = clamp(z.ox, W * (1 - z.k), 0);
    z.oy = clamp(z.oy, H * (1 - z.k), 0);
    const f = { s: b.s * z.k, tx: b.tx * z.k + z.ox, ty: b.ty * z.k + z.oy };
    const old = fitRef.current;
    const changed = Math.abs(f.s - old.s) > 1e-6 || Math.abs(f.tx - old.tx) > 0.05 || Math.abs(f.ty - old.ty) > 0.05;
    // Nothing moved (a drag at 1x, a pan against the edge): no writes, no redraw, no new label placement.
    if (!changed && el.dataset.zoom) return false;
    fitRef.current = f;
    el.dataset.zoom = z.k.toFixed(3);
    el.toggleAttribute("data-zoomed", z.k > 1 + 1e-3);
    applyFit(el, f);
    setZoom(z.k);
    optsRef.current.apply?.(el, f, { ...z });
    return changed;
  }, [ref]);

  /** Zooms by `factor` about a point on the stage (px); true if the view changed. */
  const zoomAt = useCallback(
    (factor: number, mx: number, my: number) => {
      const z = zoomRef.current;
      const k = clamp(z.k * factor, 1, MAX_ZOOM);
      z.ox = mx - ((mx - z.ox) * k) / z.k;
      z.oy = my - ((my - z.oy) * k) / z.k;
      z.k = k;
      return show();
    },
    [show]
  );

  /** The buttons and keys: a short glide, or a jump when the visitor prefers reduced motion. */
  const zoomBy = useCallback(
    (factor: number | "reset") => {
      const el = ref.current;
      if (!el) return;
      const z = zoomRef.current;
      const from = { ...z };
      let to: Zoom = { k: 1, ox: 0, oy: 0 };
      if (factor !== "reset") {
        const k = clamp(z.k * factor, 1, MAX_ZOOM);
        const mx = el.clientWidth / 2;
        const my = el.clientHeight / 2;
        to = { k, ox: mx - ((mx - z.ox) * k) / z.k, oy: my - ((my - z.oy) * k) / z.k };
      }
      cancelAnimationFrame(glide.current);
      clearTimeout(glideTimer.current);
      const finish = () => {
        Object.assign(z, to);
        show();
      };
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / 180);
        if (t >= 1) return finish();
        const e = 1 - (1 - t) ** 3;
        z.k = from.k + (to.k - from.k) * e;
        z.ox = from.ox + (to.ox - from.ox) * e;
        z.oy = from.oy + (to.oy - from.oy) * e;
        show();
        glide.current = requestAnimationFrame(step);
      };
      glide.current = requestAnimationFrame(step);
      // A background tab never runs the frames: land on the new zoom anyway.
      glideTimer.current = window.setTimeout(() => {
        cancelAnimationFrame(glide.current);
        if (z.k !== to.k || z.ox !== to.ox || z.oy !== to.oy) finish();
      }, 260);
    },
    [ref, show]
  );

  // Fit to the stage now, on every resize, and when the key changes.
  const key = opts.key;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const refit = () => {
      baseRef.current = optsRef.current.base(el);
      show();
    };
    refit();
    const ro = new ResizeObserver(refit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, show, key]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const local = (e: { clientX: number; clientY: number }) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    // Wheel: zoom only with Ctrl or Cmd held, as embedded maps do; a plain wheel is the page's.
    const wheel = (e: WheelEvent) => {
      if ((e.target as Element).closest(".nm-inset")) return;
      if (!e.ctrlKey && !e.metaKey) {
        if (!e.deltaY && !e.deltaX) return;
        setHint(true);
        clearTimeout(hintTimer.current);
        hintTimer.current = window.setTimeout(() => setHint(false), 1400);
        return;
      }
      const z = zoomRef.current;
      const factor = Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0015));
      // At a limit the wheel is the browser's again (its own page zoom).
      if (Math.abs(clamp(z.k * factor, 1, MAX_ZOOM) - z.k) < 1e-6) return;
      e.preventDefault();
      setHint(false);
      const p = local(e);
      zoomAt(factor, p.x, p.y);
    };
    el.addEventListener("wheel", wheel, { passive: false });

    // Drag to pan, two fingers to pinch. A gesture that moved the map is not a click.
    type Pt = { x: number; y: number };
    const pts = new Map<number, { at: Pt; start: Pt }>();
    let dragging = false;
    let moved = false;
    let pinch: { d: number; mx: number; my: number } | null = null;
    const pair = () => {
      const [a, b] = [...pts.values()].map((p) => p.at);
      return { d: Math.hypot(b.x - a.x, b.y - a.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if ((e.target as Element).closest(".map-zoom, .nm-inset")) return;
      if (pts.size === 0) {
        moved = false;
        dragging = false;
      }
      const p = local(e);
      pts.set(e.pointerId, { at: p, start: p });
      if (pts.size === 2) pinch = pair();
    };
    const move = (e: PointerEvent) => {
      const own = pts.get(e.pointerId);
      if (!own) return;
      const p = local(e);
      const z = zoomRef.current;
      if (pts.size >= 2 && pinch) {
        own.at = p;
        const now = pair();
        z.ox += now.mx - pinch.mx;
        z.oy += now.my - pinch.my;
        if (zoomAt(now.d / pinch.d, now.mx, now.my)) moved = true;
        pinch = now;
        return;
      }
      // A finger wobbles more than a mouse before it means to drag.
      const threshold = e.pointerType === "mouse" ? 4 : 10;
      if (!dragging && Math.hypot(p.x - own.start.x, p.y - own.start.y) < threshold) return;
      dragging = true;
      z.ox += p.x - own.at.x;
      z.oy += p.y - own.at.y;
      own.at = p;
      if (show() && !moved) {
        moved = true;
        el.setPointerCapture?.(e.pointerId);
      }
    };
    const up = (e: PointerEvent) => {
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
    };
    // A gesture that moved the map ends in a click on whatever is under it: swallow that one.
    const click = (e: MouseEvent) => {
      if (!moved) return;
      moved = false;
      e.stopPropagation();
      e.preventDefault();
    };
    // Under touch-action pan-y (an unzoomed map) the browser could take a two-finger gesture
    // for a scroll. One finger never waits on us: touchstart is passive, and only while a second
    // finger is down does a blocking touchmove claim the gesture, so the pinch reaches us.
    let claiming = false;
    const claim = (e: TouchEvent) => {
      if (e.touches.length >= 2 && e.cancelable) e.preventDefault();
    };
    const fingers = (e: TouchEvent) => {
      const two = e.touches.length >= 2 && !(e.target as Element).closest(".nm-inset");
      if (two && !claiming) el.addEventListener("touchmove", claim, { passive: false });
      if (!two && claiming) el.removeEventListener("touchmove", claim);
      claiming = two;
    };
    // Printing shows the whole map: unzoomed while the page prints, as it was afterwards.
    let saved: Zoom | null = null;
    const beforePrint = () => {
      saved = { ...zoomRef.current };
      Object.assign(zoomRef.current, { k: 1, ox: 0, oy: 0 });
      show();
    };
    const afterPrint = () => {
      if (!saved) return;
      Object.assign(zoomRef.current, saved);
      saved = null;
      show();
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    el.addEventListener("touchstart", fingers, { passive: true });
    el.addEventListener("touchend", fingers, { passive: true });
    el.addEventListener("touchcancel", fingers, { passive: true });
    window.addEventListener("beforeprint", beforePrint);
    window.addEventListener("afterprint", afterPrint);
    return () => {
      cancelAnimationFrame(glide.current);
      clearTimeout(glideTimer.current);
      clearTimeout(hintTimer.current);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
      el.removeEventListener("touchstart", fingers);
      el.removeEventListener("touchend", fingers);
      el.removeEventListener("touchcancel", fingers);
      el.removeEventListener("touchmove", claim);
      window.removeEventListener("beforeprint", beforePrint);
      window.removeEventListener("afterprint", afterPrint);
    };
  }, [ref, show, zoomAt]);

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLElement>) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "+" || e.key === "=") zoomBy(STEP);
      else if (e.key === "-" || e.key === "_") zoomBy(1 / STEP);
      else if (e.key === "0") zoomBy("reset");
      else if (e.target === e.currentTarget && e.key.startsWith("Arrow")) {
        const z = zoomRef.current;
        const step = 60;
        if (e.key === "ArrowLeft") z.ox += step;
        if (e.key === "ArrowRight") z.ox -= step;
        if (e.key === "ArrowUp") z.oy += step;
        if (e.key === "ArrowDown") z.oy -= step;
        show();
      } else return;
      e.preventDefault();
    },
    [show, zoomBy]
  );

  const getFit = useCallback(() => fitRef.current, []);
  return { zoom, zoomBy, onKeyDown, hint, getFit };
}

/** The + / - / reset buttons and the zoom level, over the map's top-left corner. */
export function ZoomControls({ zoom, zoomBy }: Pick<MapZoom, "zoom" | "zoomBy">) {
  return (
    <div className="map-zoom" role="group" aria-label="Zoom">
      <button type="button" onClick={() => zoomBy(STEP)} disabled={zoom >= MAX_ZOOM - 1e-3} aria-label="Zoom in">
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
          <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.8" fill="none" />
        </svg>
      </button>
      <button type="button" onClick={() => zoomBy(1 / STEP)} disabled={zoom <= 1 + 1e-3} aria-label="Zoom out">
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
          <path d="M3 8h10" stroke="currentColor" strokeWidth="1.8" fill="none" />
        </svg>
      </button>
      <button type="button" onClick={() => zoomBy("reset")} disabled={zoom <= 1 + 1e-3} aria-label="Reset zoom">
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden>
          <path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" stroke="currentColor" strokeWidth="1.6" fill="none" />
        </svg>
      </button>
      <span className="map-zoom-level" aria-live="polite">
        {zoom > 1.01 ? `${zoom.toFixed(1)}×` : ""}
      </span>
    </div>
  );
}

/** "Hold Ctrl and scroll to zoom" (⌘ on a Mac), briefly, after a plain wheel over the map. */
export function ZoomHint({ show }: { show: boolean }) {
  const [mac, setMac] = useState(false);
  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
  }, []);
  return (
    <div className="map-zoom-hint" data-show={show ? "" : undefined} aria-hidden>
      <span>{mac ? "Hold ⌘ and scroll to zoom" : "Hold Ctrl and scroll to zoom"}</span>
    </div>
  );
}

/** Help for the stage's aria-describedby. */
export const ZOOM_HELP =
  "Use the zoom buttons, the plus and minus keys, Ctrl or Command with the wheel, or a pinch to zoom; 0 resets. Drag a zoomed map to move it; on the map itself the arrow keys move it too.";
