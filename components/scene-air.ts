/*
  The air renderer (spec §11, "Air"; plan Task 8c): the war in the air on
  one canvas over the server-drawn map (scene-map.tsx).

  Per frame, at most:
  - the radar chain: the stations in place on the phase's date, joined in
    the order the data lists them (along the coast), as a dotted line;
  - the raids of the phase as bomber streams from their bases to their
    targets: the stream grows as the phase arrives, as a band as wide as
    the raid was big, with a file of aircraft (short dashes) moving along
    it while it grows;
  - the dotted tracks of HQs that moved (shared with the other renderers).

  A raid on a city shows the stream and its date, and stops at the city:
  nothing here draws a bomb, a flash, a fire or a shaking map, and no one's
  death is animated (spec §11). The damage and the civilian dead are the
  target marker's sourced text (scene-theatre.tsx). Bases and HQs are the
  features layer's.

  Every path is projected and smoothed once; a frame walks arrays it
  already has and allocates nothing. Loaded on demand from scene-theatre.tsx.
*/
import { activeAt } from "@/lib/war/features";
import { toneOf, type Tone } from "@/lib/war/forces";
import type { P } from "@/lib/war/morph";
import { inPhase } from "@/lib/war/operational";
import type { AirData, LonLat, Scene } from "@/lib/war/types";
import type { Frame } from "./scene-clock";
import { StageCanvas, drawHqTracks, hqTracks, projectorFor, smooth, walkTo, weightOf, type Walk } from "./scene-canvas";
import type { Renderer } from "./scene-operational";

type Stream = { tone: Tone; walk: Walk; on: boolean[]; width: number };

export function createRenderer(stage: HTMLElement, canvas: HTMLCanvasElement, scene: Scene, frame: () => Frame): Renderer {
  const d = scene.data as AirData;
  const project = projectorFor(d.bbox);
  const pts = (ring: readonly LonLat[]) => ring.map(project);
  const toneById = new Map(scene.forces.map((f) => [f.id, toneOf(f)]));
  const phases = d.phases;
  const [b0, b1] = [project([d.bbox.lon0, d.bbox.lat1]), project([d.bbox.lon1, d.bbox.lat0])];

  // The radar chain on each phase's date: its stations in place, in the data's order, per force.
  const radar = d.bases.filter((b) => b.kind === "radar");
  const chains: { tone: Tone; pts: P[] }[][] = phases.map((ph) => {
    const on = activeAt(radar, ph.date);
    return [...new Set(on.map((b) => b.force))].map((force) => ({ tone: toneById.get(force) ?? "neutral", pts: pts(on.filter((b) => b.force === force).map((b) => b.at)) }));
  });

  // Each raid as a stream: wider the more aircraft it sent.
  const streams: Stream[] = d.raids.map((r) => ({
    tone: toneById.get(r.force) ?? "neutral",
    walk: smooth(pts(r.route)),
    on: phases.map((_, i) => inPhase(r, phases, i)),
    width: 1 + Math.sqrt(r.aircraft) / 4
  }));
  const hq = hqTracks(scene, project);

  const dash = { u: 0, file: [0, 0], chain: [0, 0], none: [] as number[] };
  const tip = { x: 0, y: 0, dx: 0, dy: 0 };

  const sc = new StageCanvas(stage, canvas, () => draw(frame()));

  function draw(f: Frame) {
    if (!sc.begin()) return;
    const ctx = sc.ctx!;
    const pal = sc.palette;
    const u = sc.px(1);
    if (u !== dash.u) {
      dash.u = u;
      dash.file[0] = 2 * u;
      dash.file[1] = 6 * u;
      dash.chain[0] = 1.5 * u;
      dash.chain[1] = 3.5 * u;
    }
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // The radar chain of the phase arriving (stations added or lost show at once: they are dated places, not moves).
    ctx.setLineDash(dash.chain);
    ctx.lineWidth = 1.6 * u;
    ctx.globalAlpha = 0.8;
    for (const c of chains[f.b]) {
      if (c.pts.length < 2) continue;
      ctx.strokeStyle = pal.tones[c.tone];
      ctx.beginPath();
      ctx.moveTo(c.pts[0].x, c.pts[0].y);
      for (let i = 1; i < c.pts.length; i++) ctx.lineTo(c.pts[i].x, c.pts[i].y);
      ctx.stroke();
    }
    ctx.setLineDash(dash.none);
    ctx.globalAlpha = 1;

    drawHqTracks(ctx, hq, phases[f.b].date, pal.ink, u);

    // The raids: a band for the stream, then the file of aircraft along it, then a small head at its tip.
    for (const s of streams) {
      const w = weightOf(s.on, f.a, f.b, f.k);
      if (!w) continue;
      const g = s.on[f.a] && s.on[f.b] ? 1 : s.on[f.b] ? (f.k < 1 ? 0 : f.grow) : 1;
      if (g <= 0) continue;
      const colour = pal.tones[s.tone];
      ctx.beginPath();
      walkTo(ctx, s.walk, s.walk.total * g, tip);
      ctx.strokeStyle = colour;
      ctx.globalAlpha = 0.28 * w;
      ctx.lineWidth = s.width * 2.2 * u;
      ctx.stroke();
      ctx.setLineDash(dash.file);
      ctx.lineDashOffset = -g * 80 * u;
      ctx.globalAlpha = 0.95 * w;
      ctx.lineWidth = Math.max(1.6, s.width * 0.8) * u;
      ctx.stroke();
      ctx.setLineDash(dash.none);
      const a = Math.atan2(tip.dy, tip.dx);
      const h = (4 + s.width) * u;
      ctx.beginPath();
      ctx.moveTo(tip.x + Math.cos(a + 2.5) * h, tip.y + Math.sin(a + 2.5) * h);
      ctx.lineTo(tip.x + Math.cos(a) * h * 0.4, tip.y + Math.sin(a) * h * 0.4);
      ctx.lineTo(tip.x + Math.cos(a - 2.5) * h, tip.y + Math.sin(a - 2.5) * h);
      ctx.globalAlpha = w;
      ctx.lineWidth = 1.8 * u;
      ctx.stroke();
    }
    ctx.lineDashOffset = 0;
    ctx.globalAlpha = 1;

    ctx.strokeStyle = pal.ink;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1 * u;
    ctx.strokeRect(b0.x, b0.y, b1.x - b0.x, b1.y - b0.y);
    ctx.globalAlpha = 1;
  }

  return { draw, destroy: () => sc.destroy() };
}
