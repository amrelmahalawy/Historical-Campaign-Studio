/*
  The command renderer (spec §11, "Command"; plan Task 8b): a
  headquarters' area of command growing over time, and its HQs moving.

  Per frame: the area, blended between the dates of two phases from morphs
  worked out once per pair (scene-canvas.ts); the track of each HQ's moves
  so far as a dotted line. The HQs themselves are the features layer's
  (feature-layer.tsx), with their tooltips and sources: not drawn here, so
  an HQ is never shown twice while the map moves.

  Loaded on demand (next/dynamic import from scene-theatre.tsx).
*/
import { lastOnOrBefore } from "@/lib/war/operational";
import type { CommandData, Scene } from "@/lib/war/types";
import type { Frame } from "./scene-clock";
import { MorphCache, StageCanvas, addRings, drawHqTracks, hqTracks, projectorFor, ringsPath } from "./scene-canvas";
import type { Renderer } from "./scene-operational";

export function createRenderer(stage: HTMLElement, canvas: HTMLCanvasElement, scene: Scene, frame: () => Frame): Renderer {
  const d = scene.data as CommandData;
  const project = projectorFor(d.bbox);
  const land = ringsPath(d.land, project);
  const areas = new MorphCache(d.areas.map((a) => a.area.map((r) => r.map(project))));
  areas.warm();
  // The area on show at each phase: the last dated on or before it.
  const areaOf = scene.phases.map((p) => lastOnOrBefore(d.areas, p.date));
  const [b0, b1] = [project([d.bbox.lon0, d.bbox.lat1]), project([d.bbox.lon1, d.bbox.lat0])];

  // Each HQ's moves, as tracks drawn up to the phase on show (scene-canvas.ts, shared with the operational renderer).
  const tracks = hqTracks(scene, project);

  const sc = new StageCanvas(stage, canvas, () => draw(frame()));

  function draw(f: Frame) {
    if (!sc.begin()) return;
    const ctx = sc.ctx!;
    const pal = sc.palette;
    const u = sc.px(1);
    const colour = pal.tones.allied;

    // The area under command, on the land only.
    const ia = Math.max(0, areaOf[f.a]);
    const ib = Math.max(0, areaOf[f.b]);
    const shown = areaOf[f.b] >= 0 || areaOf[f.a] >= 0;
    if (shown) {
      // Before the first dated area there is none: it grows from its centre.
      const rings = areaOf[f.a] < 0 ? areas.at(ib, ib, 1).map((r) => r) : areas.at(ia, ib, f.k);
      ctx.save();
      ctx.clip(land, "evenodd");
      ctx.beginPath();
      addRings(ctx, rings);
      ctx.globalAlpha = areaOf[f.a] < 0 ? 0.26 * f.k : areaOf[f.b] < 0 ? 0.26 * (1 - f.k) : 0.26;
      ctx.fillStyle = colour;
      ctx.fill("evenodd");
      ctx.globalAlpha = Math.min(1, ctx.globalAlpha * 3.5);
      ctx.strokeStyle = colour;
      ctx.lineWidth = 1.8 * u;
      ctx.lineJoin = "round";
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    // Each HQ's moves so far, as a dotted track.
    drawHqTracks(ctx, tracks, scene.phases[f.b].date, pal.ink, u);

    ctx.strokeStyle = pal.ink;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1 * u;
    ctx.strokeRect(b0.x, b0.y, b1.x - b0.x, b1.y - b0.y);
    ctx.globalAlpha = 1;
  }

  return { draw, destroy: () => sc.destroy() };
}
