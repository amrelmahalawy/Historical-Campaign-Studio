"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { RESULT_LABEL } from "@/lib/battles";
import type { AtlasPin, View } from "@/lib/geo";
import { cx } from "./ui";

type Props = {
  countries: string[];
  sphere: string;
  graticule: string;
  pins: AtlasPin[];
  views: Record<string, View>;
  size: { w: number; h: number };
};

// Which names win when labels would collide: the battles people look for first.
const RANK = ["stalingrad", "normandy", "midway", "el-alamein", "pearl-harbor", "kursk", "berlin", "britain", "ardennes", "dunkirk", "iwo-jima", "okinawa", "bagration", "market-garden", "sicily", "crusader"];
const rank = (id: string) => (RANK.indexOf(id) + 1 || 99);


const overlap = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/**
 * The world at war as a situation map: a pin for every battle, coloured by who
 * won. The theatre buttons zoom the map to a theatre; names that would
 * collide at the current zoom are hidden, most-looked-for first.
 */
export function BattleAtlas({ countries, sphere, graticule, pins, views, size }: Props) {
  const [view, setView] = useState("World");
  const [vb, setVb] = useState<View>(views.World);
  const [hover, setHover] = useState<string | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const vbRef = useRef(vb);
  vbRef.current = vb;

  // Ease the view box to the chosen theatre.
  useEffect(() => {
    const to = views[view];
    const from = vbRef.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVb(to);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / 650);
      const e = 1 - Math.pow(1 - t, 3);
      setVb(t >= 1 ? to : { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e });
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [view, views]);

  // Hide or flip names that would collide once the view settles.
  const settled = vb === views[view];
  useLayoutEffect(() => {
    const root = stage.current;
    if (!root) return;
    const run = () => {
      const box = root.getBoundingClientRect();
      const els = [...root.querySelectorAll<HTMLElement>("[data-pin]")].sort((a, b) => rank(a.dataset.pin!) - rank(b.dataset.pin!));
      const dots = els.map((el) => el.querySelector<HTMLElement>(".atlas-dot")!.getBoundingClientRect());
      const placed: DOMRect[] = [];
      for (const el of els) {
        const label = el.querySelector<HTMLElement>(".atlas-name")!;
        el.removeAttribute("data-flip");
        el.removeAttribute("data-hidden");
        let r = label.getBoundingClientRect();
        const bad = (q: DOMRect) =>
          q.left < box.left + 4 || q.right > box.right - 4 || q.top < box.top || q.bottom > box.bottom || placed.some((p) => overlap(p, q)) || dots.some((d) => d !== dots[els.indexOf(el)] && overlap(d, q));
        if (bad(r)) {
          el.setAttribute("data-flip", "");
          r = label.getBoundingClientRect();
          if (bad(r)) {
            el.removeAttribute("data-flip");
            el.setAttribute("data-hidden", "");
            continue;
          }
        }
        placed.push(r);
      }
    };
    run();
    const ro = new ResizeObserver(run);
    ro.observe(root);
    return () => ro.disconnect();
  }, [settled, view]);

  const at = (p: AtlasPin) => ({ left: `${((p.x - vb.x) / vb.w) * 100}%`, top: `${((p.y - vb.y) / vb.h) * 100}%` });
  const shown = pins.find((p) => p.id === hover);
  const zoom = size.w / vb.w;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Zoom to a theatre" className="flex flex-wrap gap-1.5">
          {Object.keys(views).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cx(
                "rounded-md border px-3 py-1.5 text-sm transition-colors",
                view === v ? "border-ink bg-ink text-paper" : "border-line bg-raised text-ink hover:border-ink/40"
              )}
            >
              {v === "World" ? "Whole world" : v}
            </button>
          ))}
        </div>
        <dl className="flex items-center gap-4 text-sm text-muted">
          {(["allied", "axis"] as const).map((r) => (
            <div key={r} className="flex items-center gap-2">
              <dt className="atlas-key" data-result={r} aria-hidden />
              <dd>{RESULT_LABEL[r]}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div ref={stage} className="atlas map-stage relative mt-4 overflow-hidden rounded-xl border border-line" style={{ aspectRatio: `${size.w} / ${size.h}` }}>
        <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} className="absolute inset-0 h-full w-full" aria-hidden focusable="false">
          <rect x={-size.w} y={-size.h} width={size.w * 3} height={size.h * 3} className="atlas-void" />
          <path d={sphere} className="atlas-sphere" />
          <path d={graticule} className="atlas-grid" vectorEffect="non-scaling-stroke" />
          {countries.map((d, i) => (
            <path key={i} d={d} className="atlas-country" vectorEffect="non-scaling-stroke" />
          ))}
        </svg>

        {pins.map((p) => (
          <Link
            key={p.id}
            href={`/battles/${p.id}`}
            data-pin={p.id}
            data-result={p.result}
            className="atlas-pin"
            style={at(p)}
            onPointerEnter={() => setHover(p.id)}
            onPointerLeave={() => setHover((h) => (h === p.id ? null : h))}
            onFocus={() => setHover(p.id)}
            onBlur={() => setHover((h) => (h === p.id ? null : h))}
            aria-label={`${p.name}, ${p.dates}. ${RESULT_LABEL[p.result]}.`}
          >
            <span className="atlas-dot" />
            <span className="atlas-name">{p.name}</span>
          </Link>
        ))}

        {shown && (
          <div
            className="atlas-card pointer-events-none absolute z-10 w-72 rounded-lg border border-line bg-raised p-4 shadow-[0_14px_40px_rgb(0_0_0/0.22)]"
            style={{
              left: `clamp(8px, calc(${((shown.x - vb.x) / vb.w) * 100}% - 9rem), calc(100% - 18.5rem))`,
              top: `calc(${((shown.y - vb.y) / vb.h) * 100}% + ${(shown.y - vb.y) / vb.h > 0.55 ? "-12.5rem" : "1.1rem"})`
            }}
          >
            <p className="text-xs text-muted">
              {shown.theatre}, {shown.dates}
            </p>
            <p className="mt-1 font-display text-2xl leading-tight">{shown.name}</p>
            <p className="mt-2 flex items-center gap-2 text-sm font-medium">
              <span className="atlas-key" data-result={shown.result} aria-hidden />
              {RESULT_LABEL[shown.result]}
            </p>
            <p className="mt-1 text-sm text-muted">{shown.verdict}</p>
          </div>
        )}
        <p className="pointer-events-none absolute bottom-2 left-3 text-xs text-muted">{zoom > 1.5 ? "Select a pin to review the battle" : "Zoom to a theatre to see every name"}</p>
      </div>
    </div>
  );
}
