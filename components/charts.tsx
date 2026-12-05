"use client";

import { useId, useRef, useState } from "react";
import { cx } from "./ui";

/*
  Small, quiet charts for the staff dashboard. One hue per chart (the site's
  sea blue), hairline grids, 4px rounded column ends on a square baseline,
  and a tooltip on hover and keyboard focus. Every chart also has a table
  view, so nothing is hidden behind the pointer.
*/

const fmt = new Intl.NumberFormat("en-GB");
const compact = new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 });

function dayLabel(iso: string, withWeekday = false) {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC", ...(withWeekday ? { weekday: "short" } : {}) });
}

function niceMax(v: number) {
  if (v <= 4) return 4;
  const mag = 10 ** Math.floor(Math.log10(v));
  for (const step of [1, 2, 2.5, 5, 10]) if (step * mag >= v) return step * mag;
  return 10 * mag;
}

/** Column path: square at the baseline, 4px rounded at the data end. */
function column(x: number, w: number, y: number, base: number) {
  const h = base - y;
  if (h <= 0) return "";
  const r = Math.min(4, w / 2, h);
  return `M${x},${base}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${base}Z`;
}

export function ColumnChart({
  data,
  label,
  unit,
  height = 200
}: {
  data: { day: string; value: number }[];
  label: string;
  unit: string;
  height?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tableId = useId();
  const W = 720;
  const H = height;
  const padL = 36;
  const padB = 24;
  const padT = 10;
  const max = niceMax(Math.max(0, ...data.map((d) => d.value)));
  const band = (W - padL) / Math.max(1, data.length);
  const bw = Math.max(2, Math.min(24, band - 2));
  const y = (v: number) => padT + (H - padT - padB) * (1 - v / max);
  const base = H - padB;
  const ticks = [0, max / 2, max];
  const xLabels = data.length ? [0, Math.floor((data.length - 1) / 2), data.length - 1] : [];

  const pick = (clientX: number) => {
    const svg = svgRef.current;
    if (!svg || !data.length) return;
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * W - padL;
    setHover(Math.max(0, Math.min(data.length - 1, Math.floor(x / band))));
  };
  const h = hover !== null ? data[hover] : null;
  const total = data.reduce((t, d) => t + d.value, 0);

  return (
    <figure className="m-0">
      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full touch-none select-none outline-none focus-visible:ring-2 focus-visible:ring-sea/50"
          role="img"
          aria-label={`${label}: ${fmt.format(total)} ${unit} over ${data.length} days. Use the arrow keys to read each day.`}
          tabIndex={0}
          onPointerMove={(e) => pick(e.clientX)}
          onPointerLeave={() => setHover(null)}
          onBlur={() => setHover(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setHover((i) => Math.min(data.length - 1, (i ?? -1) + 1));
            else if (e.key === "ArrowLeft") setHover((i) => Math.max(0, (i ?? data.length) - 1));
            else if (e.key === "Escape") setHover(null);
            else return;
            e.preventDefault();
          }}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={padL} x2={W} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
              <text x={padL - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted text-[11px] tabular-nums">
                {t >= 10000 ? compact.format(t) : fmt.format(t)}
              </text>
            </g>
          ))}
          {data.map((d, i) => {
            const x = padL + i * band + (band - bw) / 2;
            return (
              <path
                key={d.day}
                d={column(x, bw, y(d.value), base)}
                fill="var(--sea)"
                opacity={hover === null || hover === i ? 1 : 0.45}
              />
            );
          })}
          {h && hover !== null && (
            <line
              x1={padL + hover * band + band / 2}
              x2={padL + hover * band + band / 2}
              y1={padT}
              y2={base}
              stroke="var(--muted)"
              strokeWidth={1}
              opacity={0.5}
              vectorEffect="non-scaling-stroke"
            />
          )}
          {xLabels.map((i) => (
            <text
              key={i}
              x={padL + i * band + band / 2}
              y={H - 6}
              textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"}
              className="fill-muted text-[11px]"
            >
              {dayLabel(data[i].day)}
            </text>
          ))}
        </svg>
        {h && hover !== null && (
          <div
            role="status"
            className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 rounded-md border border-line bg-raised px-3 py-1.5 text-sm shadow-[0_6px_18px_rgb(0_0_0/0.12)]"
            style={{ left: `${((padL + hover * band + band / 2) / W) * 100}%` }}
          >
            <span className="block text-base font-semibold">
              {fmt.format(h.value)} <span className="text-sm font-normal text-muted">{unit}</span>
            </span>
            <span className="block text-muted">{dayLabel(h.day, true)}</span>
          </div>
        )}
      </div>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-muted hover:text-ink">Show as a table</summary>
        <div className="mt-2 max-h-64 overflow-auto rounded-md border border-line">
          <table id={tableId} className="w-full text-left">
            <thead className="sticky top-0 bg-raised text-muted">
              <tr>
                <th className="px-3 py-1.5 font-medium">Day</th>
                <th className="px-3 py-1.5 text-right font-medium">{label}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line tabular-nums">
              {[...data].reverse().map((d) => (
                <tr key={d.day}>
                  <td className="px-3 py-1">{dayLabel(d.day, true)}</td>
                  <td className="px-3 py-1 text-right">{fmt.format(d.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

/** Trend line for a stat tile: the earlier points muted, the latest in the accent. */
export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  // Bucket long windows to about a dozen points.
  const n = values.length;
  const size = Math.max(1, Math.ceil(n / 12));
  const pts: number[] = [];
  for (let i = 0; i < n; i += size) pts.push(values.slice(i, i + size).reduce((a, b) => a + b, 0));
  if (pts.length < 2) return null;
  const W = 120;
  const H = 32;
  const max = Math.max(1, ...pts);
  const xy = pts.map((v, i) => [(i / (pts.length - 1)) * (W - 8) + 4, H - 4 - (v / max) * (H - 8)] as const);
  const d = xy.map(([x, yy], i) => `${i ? "L" : "M"}${x.toFixed(1)},${yy.toFixed(1)}`).join("");
  const [lx, ly] = xy[xy.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={cx("h-8 w-[7.5rem]", className)} aria-hidden>
      <path d={d} fill="none" stroke="var(--muted)" strokeOpacity={0.55} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lx} cy={ly} r={4} fill="var(--sea)" stroke="var(--raised)" strokeWidth={2} />
    </svg>
  );
}

/** Ranked horizontal bars, one hue, value at the bar's tip. */
export function BarList({
  rows,
  unit
}: {
  rows: { key: string | number; label: string; value: number; note?: string; href?: string }[];
  unit: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.key} className="group">
          <div className="flex items-baseline justify-between gap-3 text-[0.95rem]">
            {r.href ? (
              <a href={r.href} className="truncate hover:text-sea">
                {r.label}
              </a>
            ) : (
              <span className="truncate">{r.label}</span>
            )}
            <span className="shrink-0 tabular-nums">
              {fmt.format(r.value)} <span className="text-sm text-muted">{unit}</span>
            </span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-sea/12" title={`${r.label}: ${fmt.format(r.value)} ${unit}`}>
            <div className="h-full rounded-full bg-sea transition-[width] duration-700" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
          {r.note && <p className="mt-0.5 text-sm text-muted">{r.note}</p>}
        </li>
      ))}
    </ul>
  );
}

/** One whole split into parts (a thin segmented bar) with a legend that carries the numbers. */
export function SegmentBar({ parts }: { parts: { label: string; value: number; color: string }[] }) {
  const total = parts.reduce((t, p) => t + p.value, 0);
  return (
    <div>
      <div
        className="flex h-2 gap-[2px] overflow-hidden rounded-full bg-line/50"
        role="img"
        aria-label={parts.map((p) => `${p.label}: ${p.value}`).join(", ")}
      >
        {total > 0 &&
          parts
            .filter((p) => p.value > 0)
            .map((p) => <div key={p.label} className="h-full first:rounded-l-full last:rounded-r-full" style={{ flex: p.value, background: p.color }} title={`${p.label}: ${p.value}`} />)}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm" style={{ background: p.color }} aria-hidden />
            <span className="text-muted">{p.label}</span>
            <span className="font-medium tabular-nums">{fmt.format(p.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
