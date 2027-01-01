/*
  What the operational and command renderers (scene-operational.ts,
  scene-command.ts) share: one canvas over the stage that follows the
  stage's fit, zoom and pan, the map's colours, and morphs of controlled
  ground cached per pair of phases.

  No layout is read per frame. The view (the stage's --map-* variables and
  size) is read only when a MutationObserver or ResizeObserver says it
  changed, and the colours only then too.
*/
import { projector } from "@/lib/campaigns";
import type { Tone } from "@/lib/war/forces";
import { lerpInto, morphPlan, type P, type RingMorph } from "@/lib/war/morph";
import { sceneFeatures } from "@/lib/war/operational";
import type { LonLat, Region, Scene } from "@/lib/war/types";

export type View = { s: number; tx: number; ty: number; W: number; H: number; dpr: number };

export type Palette = { ink: string; land: string; tones: Record<Tone, string>; font: string };

const TONES: Tone[] = ["allied", "axis", "resistance", "civilian", "neutral", "violet", "ochre"];

function cssColor(probe: HTMLElement, value: string, fallback: string): string {
  probe.style.color = fallback;
  if (value) probe.style.color = value;
  return getComputedStyle(probe).color || fallback;
}

export function readPalette(stage: HTMLElement): Palette {
  const probe = document.createElement("span");
  probe.style.display = "none";
  stage.appendChild(probe);
  const cs = getComputedStyle(stage);
  const v = (n: string) => cs.getPropertyValue(n).trim();
  const dark = stage.closest('[data-theme="dark"]') !== null;
  const p: Palette = {
    ink: cssColor(probe, v("--nm-ink"), dark ? "#9fb3b5" : "#3a3a3a"),
    land: cssColor(probe, v("--nm-land"), dark ? "#1a2a2a" : "#e4dfc8"),
    tones: Object.fromEntries(TONES.map((t) => [t, cssColor(probe, v(`--tone-${t}`), dark ? "#ccc" : "#555")])) as Record<Tone, string>,
    font: cs.fontFamily || "sans-serif"
  };
  probe.remove();
  return p;
}

/** Projects lon/lat into the map units the server's map and the features layer use (the battle engine's projector). */
export function projectorFor(bbox: Region): (ll: LonLat) => P {
  const p = projector({ bbox } as Parameters<typeof projector>[0]);
  return (ll) => p.project(ll);
}

/**
 * The canvas, kept the stage's size and following its view. `onChange` runs
 * after the view or the colours change (the frame should be drawn again).
 */
export class StageCanvas {
  view: View = { s: 1, tx: 0, ty: 0, W: 0, H: 0, dpr: 1 };
  palette: Palette;
  readonly ctx: CanvasRenderingContext2D | null;
  private mo: MutationObserver;
  private ro: ResizeObserver;
  private themeMo: MutationObserver;

  constructor(
    private stage: HTMLElement,
    private canvas: HTMLCanvasElement,
    private onChange: () => void
  ) {
    this.ctx = canvas.getContext("2d");
    this.palette = readPalette(stage);
    this.read(stage.clientWidth, stage.clientHeight);
    this.mo = new MutationObserver(() => {
      this.read(this.view.W, this.view.H);
      this.onChange();
    });
    this.mo.observe(stage, { attributes: true, attributeFilter: ["style", "data-zoom"] });
    this.ro = new ResizeObserver((es) => {
      const r = es[es.length - 1].contentRect;
      this.read(Math.round(r.width), Math.round(r.height));
      this.onChange();
    });
    this.ro.observe(stage);
    // The site's light/dark switch changes the colours.
    this.themeMo = new MutationObserver(() => {
      this.palette = readPalette(stage);
      this.onChange();
    });
    this.themeMo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
  }

  private read(W: number, H: number) {
    const st = this.stage.style;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const v: View = {
      s: parseFloat(st.getPropertyValue("--map-s")) || 1,
      tx: parseFloat(st.getPropertyValue("--map-tx")) || 0,
      ty: parseFloat(st.getPropertyValue("--map-ty")) || 0,
      W,
      H,
      dpr
    };
    if (v.W !== this.view.W || v.H !== this.view.H || v.dpr !== this.view.dpr) {
      this.canvas.width = Math.round(W * dpr);
      this.canvas.height = Math.round(H * dpr);
      this.canvas.style.width = `${W}px`;
      this.canvas.style.height = `${H}px`;
    }
    this.view = v;
  }

  /** Clears the canvas and sets the transform to map units; returns false when there is nothing to draw on. */
  begin(): boolean {
    const { ctx, view: v } = this;
    if (!ctx || !v.W || !v.H) return false;
    ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
    ctx.clearRect(0, 0, v.W, v.H);
    ctx.setTransform(v.dpr * v.s, 0, 0, v.dpr * v.s, v.dpr * v.tx, v.dpr * v.ty);
    return true;
  }

  /** A length in screen px, in map units at the current view. */
  px(n: number) {
    return n / this.view.s;
  }

  destroy() {
    this.mo.disconnect();
    this.ro.disconnect();
    this.themeMo.disconnect();
  }
}

/** Adds flat x, y rings to the current path. */
export function addRings(ctx: CanvasRenderingContext2D, rings: readonly Float64Array[]) {
  for (const r of rings) {
    if (r.length < 6) continue;
    ctx.moveTo(r[0], r[1]);
    for (let i = 2; i < r.length; i += 2) ctx.lineTo(r[i], r[i + 1]);
    ctx.closePath();
  }
}

/** A Path2D of lon/lat rings in map units (the land, a partisan zone): built once. */
export function ringsPath(rings: readonly LonLat[][], project: (ll: LonLat) => P): Path2D {
  const path = new Path2D();
  for (const r of rings) {
    r.forEach((ll, i) => {
      const q = project(ll);
      if (i) path.lineTo(q.x, q.y);
      else path.moveTo(q.x, q.y);
    });
    path.closePath();
  }
  return path;
}

/**
 * Morphs of one series of ring sets (a force's ground at each phase, a
 * command's area at each date), computed the first time a pair is shown and
 * kept: a frame only blends two arrays it already has.
 */
export class MorphCache {
  private plans = new Map<string, { plan: RingMorph[]; out: Float64Array[] }>();
  constructor(
    /** Ring sets in map units, by index. */
    private sets: readonly (readonly P[][])[],
    private n = 200
  ) {}

  /** The rings `k` (0..1) of the way from set `a` to set `b`. */
  at(a: number, b: number, k: number): Float64Array[] {
    const key = `${a}>${b}`;
    let e = this.plans.get(key);
    if (!e) {
      const plan = morphPlan(this.sets[a] ?? [], this.sets[b] ?? [], this.n);
      e = { plan, out: plan.map((p) => new Float64Array(p.a.length)) };
      this.plans.set(key, e);
    }
    lerpInto(e.plan, a === b ? 1 : k, e.out);
    return e.out;
  }

  /** Works out the morphs between neighbouring sets ahead of time. */
  warm() {
    for (let i = 0; i + 1 < this.sets.length; i++) this.at(i, i + 1, 0);
  }
}

/** One HQ's places in date order (an HQ that moved: several entries sharing a `unit`), in map units. */
export type HqTrack = { from: string; at: P }[];

/** The scene's HQs that moved, as tracks: each unit's successive places, oldest first. */
export function hqTracks(scene: Pick<Scene, "kind" | "data">, project: (ll: LonLat) => P): HqTrack[] {
  const hqs = sceneFeatures(scene).filter((f) => f.kind === "army_hq" || f.kind === "command_post");
  const units = [...new Set(hqs.map((f) => f.unit ?? f.name))];
  return units
    .map((u) =>
      hqs
        .filter((f) => (f.unit ?? f.name) === u)
        .sort((x, y) => (x.from ?? "").localeCompare(y.from ?? ""))
        .map((f) => ({ from: f.from ?? "0000", at: project(f.at) }))
    )
    .filter((t) => t.length > 1);
}

/** Each HQ's moves up to `date` (ISO; places taken up on or before it), as a dotted line: a move shows without a glide. */
export function drawHqTracks(ctx: CanvasRenderingContext2D, tracks: readonly HqTrack[], date: string, ink: string, u: number) {
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = 1.4 * u;
  ctx.setLineDash([1.5 * u, 4 * u]);
  ctx.lineCap = "round";
  for (const t of tracks) {
    const past = t.filter((s) => s.from <= date);
    if (past.length < 2) continue;
    ctx.beginPath();
    past.forEach((s, i) => (i ? ctx.lineTo(s.at.x, s.at.y) : ctx.moveTo(s.at.x, s.at.y)));
    ctx.stroke();
  }
  ctx.restore();
}

/* ------------------------------------------- paths that grow (8b, 8c) */

/** A path as a smooth polyline (Catmull–Rom through its points), with the length walked to each point. */
export function smooth(pts: P[]): { pts: P[]; cum: number[]; total: number } {
  const out: P[] = [];
  if (pts.length < 3) out.push(...pts);
  else
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8;
        const t2 = t * t;
        const t3 = t2 * t;
        const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        out.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) });
      }
    }
  if (pts.length >= 3) out.push(pts[pts.length - 1]);
  const cum = [0];
  for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i].x - out[i - 1].x, out[i].y - out[i - 1].y));
  return { pts: out, cum, total: cum[cum.length - 1] };
}

/** A smoothed path in map units with the length walked to each point (scene-operational's arrows, the naval and air streams). */
export type Walk = { pts: P[]; cum: number[]; total: number };

/**
 * Adds to the current path the first `len` (map units) of a walk; its tip
 * and heading are left in `tip`, so a frame allocates nothing.
 */
export function walkTo(ctx: CanvasRenderingContext2D, w: Walk, len: number, tip: { x: number; y: number; dx: number; dy: number }): void {
  const { pts, cum } = w;
  ctx.moveTo(pts[0].x, pts[0].y);
  let i = 1;
  for (; i < pts.length && cum[i] <= len; i++) ctx.lineTo(pts[i].x, pts[i].y);
  const a = pts[Math.max(0, i - 1)];
  if (i < pts.length) {
    const b = pts[i];
    const t = (len - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
    tip.x = a.x + (b.x - a.x) * t;
    tip.y = a.y + (b.y - a.y) * t;
    tip.dx = b.x - a.x;
    tip.dy = b.y - a.y;
    ctx.lineTo(tip.x, tip.y);
  } else {
    const z = pts[Math.max(0, pts.length - 2)];
    tip.x = a.x;
    tip.y = a.y;
    tip.dx = a.x - z.x;
    tip.dy = a.y - z.y;
  }
}

/** The sea of a map: its extent with the land cut out (even-odd), to clip what is drawn over the sea only (air cover). */
export function seaPath(bbox: Region, land: readonly LonLat[][], project: (ll: LonLat) => P): Path2D {
  const path = ringsPath([[[bbox.lon0, bbox.lat1], [bbox.lon1, bbox.lat1], [bbox.lon1, bbox.lat0], [bbox.lon0, bbox.lat0]]], project);
  path.addPath(ringsPath(land, project));
  return path;
}

/** How strongly an entry on show in some phases is drawn: whole if on both phases of the frame, fading in or out if on one. */
export function weightOf(on: readonly boolean[], a: number, b: number, k: number): number {
  return on[a] && on[b] ? 1 : on[b] ? k : on[a] ? 1 - k : 0;
}
