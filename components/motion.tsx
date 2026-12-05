"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { campaignById, fitTo, formatClock, formatLonLat, projector, type CampaignId, type Fit } from "@/lib/campaigns";
import type { PickInfo, Report } from "./theatre";
import { cx } from "./ui";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

/** Fades and lifts its content in the first time it scrolls into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div"
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "section" | "li" | "ul" | "ol";
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.dataset.shown = "";
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    // @ts-expect-error -- ref type differs per tag; all are HTMLElements.
    <Tag ref={ref} className={cx("reveal", className)} style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}>
      {children}
    </Tag>
  );
}

/** Counts a number up from zero when it first appears. Non-numbers render as-is. */
export function CountUp({ value, duration = 1100 }: { value: string | number; duration?: number }) {
  const text = String(value);
  const target = /^\d{1,6}$/.test(text) && !/^(19|20)\d\d$/.test(text) ? Number(text) : null;
  const [n, setN] = useState(target);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (target === null || reduced() || !ref.current) return;
    setN(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / duration);
        setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(ref.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [target, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {target === null ? text : n}
    </span>
  );
}

type Engine = { pick(p: { x: number; y: number }): PickInfo | null; sides: { name: string; color: string }[]; stop(): void };

/**
 * Hides map labels that would collide with each other or with what sits on
 * the map (the headline, the faction markers, the legend, the report). Labels
 * carry their priority in data-label; town names try the other side of their
 * dot before giving up, and keep the dot when their name is hidden.
 */
function declutter(stage: HTMLElement) {
  const labels = [...stage.querySelectorAll<HTMLElement>("[data-label]")];
  for (const l of labels) {
    l.removeAttribute("data-flip");
    l.removeAttribute("data-hidden");
  }
  const stageBox = stage.getBoundingClientRect();
  // Headquarters near the right edge put their name on the left of the pin.
  for (const hq of stage.querySelectorAll<HTMLElement>(".hq")) {
    hq.removeAttribute("data-flip");
    if (hq.getBoundingClientRect().right > stageBox.right - 12) hq.setAttribute("data-flip", "");
  }
  // Text blocks count line by line, so a label can sit beside a short line.
  const lines = (e: Element) => {
    if (e.tagName !== "H1" && e.tagName !== "P") return [e.getBoundingClientRect()];
    const r = document.createRange();
    r.selectNodeContents(e);
    return [...r.getClientRects()];
  };
  const kept = [...stage.querySelectorAll<HTMLElement>(".hero-copy :is(h1, p, li, svg), .hero-copy > div > a, [data-obstacle]")].flatMap(lines);
  const hits = (r: DOMRect) =>
    r.right < stageBox.left || r.left > stageBox.right
      ? false
      : kept.some((k) => r.left < k.right + 4 && r.right > k.left - 4 && r.top < k.bottom + 2 && r.bottom > k.top - 2);
  labels.sort((a, b) => Number(b.dataset.label) - Number(a.dataset.label));
  for (const l of labels) {
    let r = l.getBoundingClientRect();
    if (hits(r) && l.hasAttribute("data-flippable")) {
      l.setAttribute("data-flip", "");
      r = l.getBoundingClientRect();
      if (hits(r)) l.removeAttribute("data-flip");
    }
    if (hits(r)) {
      l.setAttribute("data-hidden", "");
      continue;
    }
    kept.push(r);
  }
}

const REPORT = { w: 304, h: 190, inset: 24 };

/**
 * Which right-hand corner the situation report should take: the one that
 * covers less of what matters on the map (objectives, towns, headquarters,
 * the fleet) at the current size.
 */
function pickCorner(stage: HTMLElement, fleet: { x: number; y: number }[]): "top" | "bottom" {
  const W = stage.clientWidth;
  const H = stage.clientHeight;
  const sb = stage.getBoundingClientRect();
  const pts: [number, number, number][] = fleet.map((p) => [p.x, p.y, 3]);
  for (const l of stage.querySelectorAll<HTMLElement>("[data-label]")) {
    const r = l.getBoundingClientRect();
    pts.push([r.left - sb.left + r.width / 2, r.top - sb.top + r.height / 2, Number(l.dataset.label) || 1]);
  }
  for (const m of stage.querySelectorAll<HTMLElement>("[data-target]")) {
    const r = m.getBoundingClientRect();
    pts.push([r.left - sb.left + 120, r.top - sb.top, 6]);
  }
  const cost = (top: boolean) => {
    const l = W - REPORT.inset - REPORT.w - 20;
    const t = top ? 0 : H - REPORT.inset - REPORT.h - 20;
    const b = top ? REPORT.inset + REPORT.h + 20 : H;
    return pts.reduce((sum, [x, y, w]) => sum + (x > l && y > t && y < b ? w : 0), 0);
  };
  return cost(false) < cost(true) ? "bottom" : "top";
}

/**
 * The campaign map on the home page. Keeps the Normandy map scaled to the
 * open part of the hero (CSS variables --map-s, --map-tx, --map-ty), and on
 * wide screens runs the battle (theatre.ts). Hovering anything on the map
 * shows what it is; a situation report keeps the clock and the score.
 */
export function MapStage({ children, className, campaignId }: { children: ReactNode; className?: string; campaignId: CampaignId }) {
  const campaign = campaignById(campaignId);
  const proj = projector(campaign);
  const DEFAULT_FIT = fitTo(proj, 1440, 640);
  const ref = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLDivElement>(null);
  const groundRef = useRef<HTMLDivElement>(null);
  const airRef = useRef<HTMLDivElement>(null);
  const fitRef = useRef<Fit>(DEFAULT_FIT);
  const engine = useRef<Engine | null>(null);
  const [running, setRunning] = useState(false);
  const [hover, setHover] = useState<{ x: number; y: number; info: PickInfo | null; where: string } | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [held, setHeld] = useState<[number, number]>([0, 0]);
  const [sides, setSides] = useState<{ name: string; color: string }[]>([]);
  const [corner, setCorner] = useState<"top" | "bottom">("top");

  // Scale the map to the stage, and run the battle while there's room for it.
  useEffect(() => {
    const stage = ref.current;
    if (!stage) return;
    let cancelled = false;
    let starting = 0;
    let tidy = 0;
    const apply = () => {
      const f = fitTo(proj, stage.clientWidth, stage.clientHeight);
      fitRef.current = f;
      stage.style.setProperty("--map-s", f.s.toFixed(3));
      stage.style.setProperty("--map-tx", f.tx.toFixed(2));
      stage.style.setProperty("--map-ty", f.ty.toFixed(2));
      cancelAnimationFrame(tidy);
      tidy = requestAnimationFrame(() => {
        const fleet = campaign.fleet
          ? [0, 0.25, 0.5, 0.75, 1].map((t) => {
              const a = proj.project(campaign.fleet!.from);
              const b = proj.project(campaign.fleet!.to);
              return { x: f.tx + (a.x + (b.x - a.x) * t) * f.s, y: f.ty + (a.y + (b.y - a.y) * t) * f.s };
            })
          : [];
        const c = pickCorner(stage, fleet);
        stage.dataset.sitrep = c;
        setCorner(c);
        declutter(stage);
      });
      const wide = stage.clientWidth >= 1024;
      if (wide && !engine.current && !starting && !reduced()) {
        starting = window.setTimeout(async () => {
          const { startTheatre } = await import("./theatre");
          starting = 0;
          if (cancelled || engine.current || !groundRef.current || !airRef.current || !fxRef.current) return;
          engine.current = startTheatre({
            campaign,
            stage,
            ground: groundRef.current,
            air: airRef.current,
            fx: fxRef.current,
            getFit: () => fitRef.current,
            onReport: (r) => setReports((rs) => [r, ...rs].slice(0, 4)),
            onScore: setHeld
          });
          setSides(engine.current.sides);
          setRunning(true);
        }, 1200);
      } else if (!wide && engine.current) {
        engine.current.stop();
        engine.current = null;
        setRunning(false);
      }
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(stage);
    return () => {
      cancelled = true;
      clearTimeout(starting);
      cancelAnimationFrame(tidy);
      ro.disconnect();
      engine.current?.stop();
      engine.current = null;
    };
    // The campaign is fixed for the life of this stage (the page keys it by campaign).
  }, []);

  // Once the situation report is up (or moves), labels under it make way.
  useEffect(() => {
    if (ref.current) declutter(ref.current);
  }, [running, corner]);

  // Hover: identify whatever is under the pointer, or read off the map coordinates.
  useEffect(() => {
    const stage = ref.current;
    if (!stage || !finePointer()) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = stage.getBoundingClientRect();
        const p = { x: e.clientX - r.left, y: e.clientY - r.top };
        const f = fitRef.current;
        const where = formatLonLat(proj.unproject((p.x - f.tx) / f.s, (p.y - f.ty) / f.s), campaign.id === "iwojima");
        const overUi = (e.target as HTMLElement).closest("a, button, .hero-copy, dl, .sitrep");
        setHover(overUi ? null : { ...p, info: engine.current?.pick(p) ?? null, where });
      });
    };
    const onLeave = () => {
      cancelAnimationFrame(raf);
      engine.current?.pick({ x: -999, y: -999 });
      setHover(null);
    };
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const flip = hover && ref.current && hover.x > ref.current.clientWidth - 300;
  const total = held[0] + held[1] || 1;

  return (
    <div
      ref={ref}
      className={cx("map-stage", className)}
      data-terrain={campaign.terrain}
      style={{ "--map-s": DEFAULT_FIT.s, "--map-tx": DEFAULT_FIT.tx, "--map-ty": DEFAULT_FIT.ty } as CSSProperties}
    >
      {children}
      {campaign.weather && <div aria-hidden className="map-weather pointer-events-none absolute inset-0 z-[1]" data-weather={campaign.weather} />}
      <div ref={groundRef} aria-hidden className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" />
      <div ref={fxRef} aria-hidden className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" />
      <div ref={airRef} aria-hidden className="pointer-events-none absolute inset-0 z-[3] overflow-hidden" />

      {running && sides.length >= 2 && (
        <div aria-hidden data-obstacle className={cx("sitrep absolute right-6 z-[4]", corner === "top" ? "top-5" : "bottom-6", "hidden w-[19rem] rounded-md border border-line bg-raised/92 px-4 py-3 shadow-[0_10px_30px_-18px_rgb(18_32_43/0.6)] backdrop-blur lg:block")}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-display text-lg leading-none">Situation report</span>
            <span className="font-record text-[0.72rem] text-muted">{(reports[0]?.time ?? formatClock(campaign)).replace(/ \d{4},/, ",")}</span>
          </div>
          <div className="mt-2.5 flex h-1.5 overflow-hidden rounded-full bg-line">
            <span className="transition-[width] duration-700" style={{ width: `${(held[0] / total) * 100}%`, background: sides[0].color }} />
            <span className="flex-1 transition-[width] duration-700" style={{ background: sides[1].color }} />
          </div>
          <div className="mt-1 flex justify-between text-[0.75rem] text-muted">
            <span>
              {sides[0].name} {held[0]}
            </span>
            <span>
              {held[1]} {sides[1].name}
            </span>
          </div>
          <ol className="mt-2 space-y-1 border-t border-line pt-2 font-record text-[0.74rem] leading-snug">
            {reports.map((r, i) => (
              <li key={`${r.time}${r.text}`} className={cx("sitrep-line flex gap-2", i > 0 && "opacity-60")}>
                <span className="mt-[0.3rem] size-1.5 shrink-0 rounded-full" style={{ background: r.side === null ? "var(--muted)" : sides[r.side].color }} />
                <span>{r.text}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {hover && (
        <div aria-hidden className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
          {hover.info ? (
            <div
              className="map-card absolute w-64 rounded-md border border-line bg-raised/95 px-3.5 py-2.5 shadow-[0_14px_34px_-16px_rgb(18_32_43/0.65)] backdrop-blur"
              style={{ left: flip ? hover.x - 272 : hover.x + 18, top: Math.max(8, hover.y - 20) }}
            >
              <div className="flex items-center gap-2">
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: hover.info.color }} />
                <span className="font-display text-lg leading-tight">{hover.info.title}</span>
              </div>
              <p className="text-[0.8rem] text-muted">{hover.info.subtitle}</p>
              {hover.info.strength !== undefined && (
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-line">
                  <span
                    className="block h-full rounded-full transition-[width] duration-300"
                    style={{
                      width: `${Math.round(hover.info.strength * 100)}%`,
                      background: hover.info.strength > 0.5 ? "var(--ok)" : hover.info.strength > 0.25 ? "var(--signal)" : "var(--alert)"
                    }}
                  />
                </div>
              )}
              {hover.info.control !== undefined && sides.length >= 2 && (
                <div className="mt-2 flex h-1 overflow-hidden rounded-full">
                  <span style={{ width: `${hover.info.control * 100}%`, background: sides[0].color }} />
                  <span className="flex-1" style={{ background: sides[1].color }} />
                </div>
              )}
              <p className="mt-1.5 font-record text-[0.75rem]">{hover.info.status}</p>
              {hover.info.side && <p className="text-[0.72rem] text-muted">{hover.info.side}</p>}
            </div>
          ) : (
            <span className="absolute rounded bg-ink/85 px-1.5 py-0.5 font-record text-[0.68rem] text-paper" style={{ left: hover.x + 14, top: hover.y + 14 }}>
              {hover.where}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/** Gentle 3D tilt with a moving highlight, for game tiles. */
export function Tilt({ children, className, max = 5 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced() || !finePointer()) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--rx", `${((0.5 - py) * max * 2).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((px - 0.5) * max * 2).toFixed(2)}deg`);
      el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
      el.dataset.tilting = "";
    };
    const onLeave = () => {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
      delete el.dataset.tilting;
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [max]);
  return (
    <div ref={ref} className={cx("tilt", className)}>
      {children}
      <span aria-hidden className="tilt-glare" />
    </div>
  );
}

/** Marks the page as scrolled so the sticky header can lift off the map. */
export function ScrollWatcher() {
  useEffect(() => {
    const root = document.documentElement;
    const update = () => {
      if (window.scrollY > 8) root.dataset.scrolled = "";
      else delete root.dataset.scrolled;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return null;
}
