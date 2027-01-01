/*
  The operational renderer (spec §11, "Operational"; plan Task 8b): a front
  or theatre on one canvas over the server-drawn map (scene-map.tsx).

  Per frame, at most: each force's controlled ground, blended between two
  phases from morphs worked out once per pair (scene-canvas.ts); the
  phase's operations as arrows that grow along their paths; partisan zones;
  evacuation routes (a zone or route on show in both phases stays put; only
  one that comes or goes fades). Battle markers, partisan actions and
  civilian markers are focusable elements of their own (scene-theatre.tsx),
  and the HQs and bases are the features layer's (feature-layer.tsx), which
  moves them from phase to phase: they are not drawn here, so an HQ is never
  shown twice. An HQ that moved leaves a dotted track (as on a command
  scene's map), so a move shows without a glide.

  Civilians are never a target: nothing here draws anything happening to
  them, only where they were and the route they took.

  Loaded on demand (next/dynamic import from scene-theatre.tsx), never in a
  page's first load.
*/
import { toneOf, type Tone } from "@/lib/war/forces";
import type { P } from "@/lib/war/morph";
import { inPhase } from "@/lib/war/operational";
import type { LonLat, OperationalData, Scene } from "@/lib/war/types";
import type { Frame } from "./scene-clock";
import { MorphCache, StageCanvas, addRings, drawHqTracks, hqTracks, projectorFor, ringsPath, smooth, type Palette, type View } from "./scene-canvas";

export type Renderer = { draw: (f: Frame) => void; destroy: () => void };

type Arrow = { tone: Tone; label: string; pts: P[]; cum: number[]; total: number };

/** Draws `grow` (0..1) of an arrow: a broad stroke with a dark edge and a head at its tip. */
function drawArrow(ctx: CanvasRenderingContext2D, a: Arrow, grow: number, colour: string, edge: string, u: number) {
  const len = a.total * grow;
  if (len <= 0) return;
  ctx.beginPath();
  ctx.moveTo(a.pts[0].x, a.pts[0].y);
  let i = 1;
  for (; i < a.pts.length && a.cum[i] <= len; i++) ctx.lineTo(a.pts[i].x, a.pts[i].y);
  let tip = a.pts[Math.min(i, a.pts.length) - 1];
  let prev = a.pts[Math.max(0, i - 2)];
  if (i < a.pts.length) {
    const p = a.pts[i - 1];
    const q = a.pts[i];
    const t = (len - a.cum[i - 1]) / (a.cum[i] - a.cum[i - 1] || 1);
    prev = p;
    tip = { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t };
    ctx.lineTo(tip.x, tip.y);
  }
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = edge;
  ctx.lineWidth = 7.5 * u;
  ctx.stroke();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 4.5 * u;
  ctx.stroke();
  // The head, along the last stretch.
  const ang = Math.atan2(tip.y - prev.y, tip.x - prev.x);
  const h = 12 * u;
  ctx.beginPath();
  ctx.moveTo(tip.x + Math.cos(ang) * h * 0.55, tip.y + Math.sin(ang) * h * 0.55);
  ctx.lineTo(tip.x + Math.cos(ang + 2.5) * h, tip.y + Math.sin(ang + 2.5) * h);
  ctx.lineTo(tip.x + Math.cos(ang - 2.5) * h, tip.y + Math.sin(ang - 2.5) * h);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.5 * u;
  ctx.fill();
  ctx.stroke();
}

type Name = { lines: string[]; x: number; y: number; w: number; tone: Tone };
type Box = { x0: number; y0: number; x1: number; y1: number };
const LINE = 13;

/** A long name on two lines of about the same length. */
function inLines(name: string): string[] {
  if (name.length <= 26) return [name];
  const gaps = [...name.matchAll(/ /g)].map((m) => m.index);
  const cut = gaps.reduce((best, g) => (Math.abs(g - name.length / 2) < Math.abs(best - name.length / 2) ? g : best), gaps[0] ?? name.length);
  return [name.slice(0, cut), name.slice(cut + 1)].filter(Boolean);
}

const overlap = (a: Box, b: Box) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));

/**
 * Where each operation's name goes, in screen px: beside its arrow, on the map (or, on a narrow map, in the
 * margin beside it), clear of the names already
 * on the page (towns, HQs, battles) and of each other. A name with no clear place is left out; the phase's
 * text tells it.
 */
function placeNames(ctx: CanvasRenderingContext2D, stage: HTMLElement, arrows: readonly Arrow[], v: View, frame: Box): Name[] {
  const o = stage.getBoundingClientRect();
  const k = o.width / v.W || 1;
  const taken: Box[] = [];
  for (const el of stage.querySelectorAll<HTMLElement>(".nm-town-name, .nm-feature-name, .nm-area-label, .nm-town-dot, .scene-marker-name, .scene-marker-dot")) {
    if (el.closest("[data-hidden]")) continue;
    const r = el.getBoundingClientRect();
    if (r.width) taken.push({ x0: (r.left - o.left) / k, y0: (r.top - o.top) / k, x1: (r.right - o.left) / k, y1: (r.bottom - o.top) / k });
  }
  const names: Name[] = [];
  for (const a of arrows) {
    const lines = inLines(a.label);
    const w = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const h = lines.length * LINE;
    let found: { box: Box; x: number; y: number } | null = null;
    for (const [area, t] of [frame, { x0: 0, y0: 0, x1: v.W, y1: v.H }].flatMap((b) => [0.55, 0.3, 0.8, 0.1].map((t) => [b, t] as const))) {
      const at = a.pts[Math.floor((a.pts.length - 1) * t)];
      const mx = at.x * v.s + v.tx;
      const my = at.y * v.s + v.ty;
      for (const dy of [0, -h / 2 - 8, h / 2 + 8, -h - 12, h + 12]) {
        for (const x of [mx + 10, mx - 10 - w]) {
          const box = { x0: x - 2, y0: my + dy - h / 2, x1: x + w + 2, y1: my + dy + h / 2 };
          if (box.x0 < area.x0 + 4 || box.x1 > area.x1 - 4 || box.y0 < area.y0 + 4 || box.y1 > area.y1 - 4) continue;
          if (taken.some((q) => overlap(q, box) > 0)) continue;
          found = { box, x, y: my + dy };
          break;
        }
        if (found) break;
      }
      if (found) break;
    }
    if (!found) continue;
    taken.push(found.box);
    names.push({ lines, x: found.x, y: found.y, w, tone: a.tone });
  }
  return names;
}

export function createRenderer(stage: HTMLElement, canvas: HTMLCanvasElement, scene: Scene, frame: () => Frame): Renderer {
  const d = scene.data as OperationalData;
  const project = projectorFor(d.bbox);
  const pts = (ring: readonly LonLat[]) => ring.map(project);
  const toneById = new Map(scene.forces.map((f) => [f.id, toneOf(f)]));

  // Each force's ground at each phase, in map units, and its morphs.
  const forceIds = [...new Set(d.phases.flatMap((ph) => Object.keys(ph.front)))];
  const morphs = new Map(forceIds.map((id) => [id, new MorphCache(d.phases.map((ph) => (ph.front[id] ?? []).map(pts)))]));
  for (const m of morphs.values()) m.warm();
  const land = ringsPath(d.land, project);
  // Partisan zones with an outline, and on which phases each is shown.
  const zones = (d.partisans ?? [])
    .filter((z) => z.region)
    .map((z) => ({ z, path: ringsPath([z.region!], project), on: d.phases.map((_, i) => inPhase({ date: z.from, to: z.to }, d.phases, i)) }));
  const [b0, b1] = [project([d.bbox.lon0, d.bbox.lat1]), project([d.bbox.lon1, d.bbox.lat0])];

  // Each phase's operations as arrows.
  const arrows: Arrow[][] = d.phases.map((ph) =>
    ph.moves.map((m) => ({ tone: toneById.get(m.force) ?? "neutral", label: m.formation, ...smooth(pts(m.path)) }))
  );

  // HQs that moved, as dotted tracks up to the phase on show (shared with the command renderer).
  const tracks = hqTracks(scene, project);

  // Evacuation and refugee routes, and on which phases each is shown.
  const routes = (d.civilians ?? [])
    .filter((c) => Array.isArray(c.at[0]))
    .map((c) => ({ pts: pts(c.at as LonLat[]), on: d.phases.map((_, i) => inPhase(c, d.phases, i)) }));
  /** How strongly an entry shown on some phases is drawn on this frame: whole if on both phases, fading in or out if on one. */
  const weight = (on: boolean[], f: Frame) => (on[f.a] && on[f.b] ? 1 : on[f.b] ? f.k : on[f.a] ? 1 - f.k : 0);

  const sc = new StageCanvas(stage, canvas, () => draw(frame()));


  let placed: { key: string; at: number; names: Name[] } | null = null;
  /**
   * The operations' names. In screen px, not map units: a map unit can be many px, and browsers lay text out
   * wrongly at the tiny font sizes that would need. Places are kept while the view stands still, and looked
   * up again at most every half second (the page's own labels may just have moved).
   */
  function drawNames(ctx: CanvasRenderingContext2D, phase: number, pal: Palette) {
    const v = sc.view;
    ctx.save();
    ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
    ctx.font = `600 11px ${pal.font}`;
    ctx.textBaseline = "middle";
    const key = [phase, v.s, v.tx, v.ty, v.W, v.H].join();
    const now = performance.now();
    if (!placed || placed.key !== key || now - placed.at > 500) {
      const frame = {
        x0: Math.max(0, b0.x * v.s + v.tx),
        y0: Math.max(0, b0.y * v.s + v.ty),
        x1: Math.min(v.W, b1.x * v.s + v.tx),
        y1: Math.min(v.H, b1.y * v.s + v.ty)
      };
      placed = { key, at: now, names: placeNames(ctx, stage, arrows[phase], v, frame) };
    }
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.strokeStyle = pal.land;
    for (const n of placed.names) {
      ctx.fillStyle = pal.tones[n.tone];
      n.lines.forEach((l, i) => {
        const y = n.y + (i - (n.lines.length - 1) / 2) * LINE;
        ctx.strokeText(l, n.x, y);
        ctx.fillText(l, n.x, y);
      });
    }
    ctx.restore();
  }

  function draw(f: Frame) {
    if (!sc.begin()) return;
    const ctx = sc.ctx!;
    const pal = sc.palette;
    const u = sc.px(1);

    // Controlled ground, on the land only.
    ctx.save();
    ctx.clip(land, "evenodd");
    for (const id of forceIds) {
      const rings = morphs.get(id)!.at(f.a, f.b, f.k);
      const colour = pal.tones[toneById.get(id) ?? "neutral"];
      ctx.beginPath();
      addRings(ctx, rings);
      ctx.globalAlpha = 0.24;
      ctx.fillStyle = colour;
      ctx.fill("evenodd");
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = colour;
      ctx.lineWidth = 1.8 * u;
      ctx.lineJoin = "round";
      ctx.stroke();
    }
    // Partisan zones of the phase on show: a dashed outline over a light wash.
    for (const { z, path, on } of zones) {
      const w = weight(on, f);
      if (!w) continue;
      const colour = pal.tones[toneById.get(z.force) ?? "resistance"];
      ctx.globalAlpha = 0.2 * w;
      ctx.fillStyle = colour;
      ctx.fill(path);
      ctx.globalAlpha = 0.85 * w;
      ctx.setLineDash([4 * u, 3 * u]);
      ctx.strokeStyle = colour;
      ctx.lineWidth = 1.2 * u;
      ctx.stroke(path);
      ctx.setLineDash([]);
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    // Evacuation routes of the phase on show: civilians moving away, never under fire.
    ctx.save();
    ctx.strokeStyle = pal.tones.civilian;
    ctx.lineWidth = 2 * u;
    ctx.setLineDash([2 * u, 4 * u]);
    ctx.lineCap = "round";
    for (const r of routes) {
      const w = weight(r.on, f);
      if (!w) continue;
      ctx.globalAlpha = 0.8 * w;
      ctx.beginPath();
      r.pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
    }
    ctx.restore();

    // Each HQ's moves so far: the features layer moves the HQ itself, the track shows where it came from.
    drawHqTracks(ctx, tracks, d.phases[f.b].date, pal.ink, u);

    // Operations: the arriving phase's grow; the last phase's fade as the map moves on.
    const edge = pal.land;
    if (f.k < 1 && f.a !== f.b) {
      ctx.globalAlpha = 1 - f.k;
      for (const a of arrows[f.a]) drawArrow(ctx, a, 1, pal.tones[a.tone], edge, u);
      ctx.globalAlpha = 1;
    } else {
      for (const a of arrows[f.b]) drawArrow(ctx, a, f.grow, pal.tones[a.tone], edge, u);
      // Names once grown, beside the arrow's middle, on a halo (not on a phone-sized map, where they would bury the towns).
      if (f.grow >= 0.98 && sc.view.W >= 640) drawNames(ctx, f.b, pal);
    }

    // The sheet's neat line round the map's extent.
    ctx.strokeStyle = pal.ink;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1 * u;
    ctx.strokeRect(b0.x, b0.y, b1.x - b0.x, b1.y - b0.y);
    ctx.globalAlpha = 1;
  }

  return { draw, destroy: () => sc.destroy() };
}
