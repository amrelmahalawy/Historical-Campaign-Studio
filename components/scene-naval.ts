/*
  The naval renderer (spec §11, "Naval"; plan Task 8c): the war at sea on
  one canvas over the server-drawn map (scene-map.tsx).

  Per frame, at most:
  - each force's air cover over the sea, blended between two phases from
    morphs worked out once per pair (scene-canvas.ts MorphCache), clipped to
    the sea, so the mid-Atlantic gap closes as the phases pass;
  - the convoys at sea in the phase: the route grows as the phase arrives,
    with a file of ships (short dashes) moving along it while it grows;
  - U-boat groups, raiders and battle groups: a dashed track that grows the
    same way, with a small head at its tip;
  - the dotted tracks of HQs that moved (shared with the operational
    renderer).

  Entries on show in both phases of a frame stay put; only those that come
  or go fade (`weightOf`). Ports and HQs are the features layer's; convoys,
  groups and sinkings are focusable markers of their own (scene-theatre.tsx)
  with their own dates and sources. A sinking is a quiet, dated marker
  there: nothing here draws a ship going down, a hit or a fire, and no
  crew's death is animated (spec §11).

  Every path is projected and smoothed once; a frame walks arrays it
  already has and allocates nothing. Loaded on demand from scene-theatre.tsx.
*/
import { toneOf, type Tone } from "@/lib/war/forces";
import { coverAt, inPhase } from "@/lib/war/operational";
import type { LonLat, NavalData, Scene } from "@/lib/war/types";
import type { Frame } from "./scene-clock";
import { MorphCache, StageCanvas, addRings, drawHqTracks, hqTracks, projectorFor, seaPath, smooth, walkTo, weightOf, type Walk } from "./scene-canvas";
import type { Renderer } from "./scene-operational";

type Track = { tone: Tone; walk: Walk; on: boolean[]; kind: "convoy" | "uboats" | "raider" | "carrier" | "battle" };

/** How far along its route an entry is drawn: whole if it was already on show, else growing once the map has arrived. */
const progress = (on: readonly boolean[], f: Frame) => (on[f.a] && on[f.b] ? 1 : on[f.b] ? (f.k < 1 ? 0 : f.grow) : 1);

export function createRenderer(stage: HTMLElement, canvas: HTMLCanvasElement, scene: Scene, frame: () => Frame): Renderer {
  const d = scene.data as NavalData;
  const project = projectorFor(d.bbox);
  const pts = (ring: readonly LonLat[]) => ring.map(project);
  const toneById = new Map(scene.forces.map((f) => [f.id, toneOf(f)]));
  const phases = d.phases;
  const onPhases = (e: { date: string; to?: string }) => phases.map((_, i) => inPhase(e, phases, i));

  // Each force's air cover at each phase, in map units, and its morphs.
  const coverForces = [...new Set(d.airCover.map((c) => c.force))];
  const cover = new Map(coverForces.map((id) => [id, new MorphCache(phases.map((ph) => coverAt(d.airCover, id, ph.date).map(pts)))]));
  for (const m of cover.values()) m.warm();
  const sea = seaPath(d.bbox, d.land, project);
  const [b0, b1] = [project([d.bbox.lon0, d.bbox.lat1]), project([d.bbox.lon1, d.bbox.lat0])];

  // Convoys and groups at sea, with the phases each is on show in.
  const tracks: Track[] = [
    ...d.convoys.map((c) => ({ tone: toneById.get(c.force) ?? "neutral", walk: smooth(pts(c.route)), on: onPhases(c), kind: "convoy" as const })),
    ...d.groups.map((g) => ({ tone: toneById.get(g.force) ?? "neutral", walk: smooth(pts(g.path)), on: onPhases(g), kind: g.kind }))
  ];
  const hq = hqTracks(scene, project);

  // Dash patterns, rebuilt only when the zoom changes (setLineDash copies them).
  const dash = { u: 0, ships: [0, 0], track: [0, 0], none: [] as number[] };
  const tip = { x: 0, y: 0, dx: 0, dy: 0 };

  const sc = new StageCanvas(stage, canvas, () => draw(frame()));

  function draw(f: Frame) {
    if (!sc.begin()) return;
    const ctx = sc.ctx!;
    const pal = sc.palette;
    const u = sc.px(1);
    if (u !== dash.u) {
      dash.u = u;
      dash.ships[0] = 2.2 * u;
      dash.ships[1] = 5 * u;
      dash.track[0] = 5 * u;
      dash.track[1] = 4 * u;
    }

    // Air cover, over the sea only: a light wash with a firm edge.
    ctx.save();
    ctx.clip(sea, "evenodd");
    for (const id of coverForces) {
      const rings = cover.get(id)!.at(f.a, f.b, f.k);
      const colour = pal.tones[toneById.get(id) ?? "neutral"];
      ctx.beginPath();
      addRings(ctx, rings);
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = colour;
      ctx.fill("evenodd");
      ctx.globalAlpha = 0.75;
      ctx.strokeStyle = colour;
      ctx.lineWidth = 1.4 * u;
      ctx.lineJoin = "round";
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    drawHqTracks(ctx, hq, phases[f.b].date, pal.ink, u);

    // Convoys and groups at sea.
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const t of tracks) {
      const w = weightOf(t.on, f.a, f.b, f.k);
      if (!w) continue;
      const g = progress(t.on, f);
      if (g <= 0) continue;
      const len = t.walk.total * g;
      const colour = pal.tones[t.tone];
      ctx.beginPath();
      walkTo(ctx, t.walk, len, tip);
      if (t.kind === "convoy") {
        // The route sailed, then the file of ships along it: dashes that move while the route grows.
        ctx.setLineDash(dash.none);
        ctx.globalAlpha = 0.45 * w;
        ctx.strokeStyle = colour;
        ctx.lineWidth = 1.2 * u;
        ctx.stroke();
        ctx.setLineDash(dash.ships);
        ctx.lineDashOffset = -g * 60 * u;
        ctx.globalAlpha = 0.95 * w;
        ctx.lineWidth = 3.2 * u;
        ctx.stroke();
      } else {
        // A U-boat group or raider: a dashed track; a battle group or carrier: a firmer one.
        ctx.setLineDash(t.kind === "uboats" || t.kind === "raider" ? dash.track : dash.none);
        ctx.lineDashOffset = 0;
        ctx.globalAlpha = 0.85 * w;
        ctx.strokeStyle = colour;
        ctx.lineWidth = (t.kind === "uboats" || t.kind === "raider" ? 1.8 : 2.4) * u;
        ctx.stroke();
      }
      // The head: a small chevron at the tip, pointing the way it went.
      ctx.setLineDash(dash.none);
      const a = Math.atan2(tip.dy, tip.dx);
      const h = 6 * u;
      ctx.beginPath();
      ctx.moveTo(tip.x + Math.cos(a + 2.5) * h, tip.y + Math.sin(a + 2.5) * h);
      ctx.lineTo(tip.x + Math.cos(a) * h * 0.4, tip.y + Math.sin(a) * h * 0.4);
      ctx.lineTo(tip.x + Math.cos(a - 2.5) * h, tip.y + Math.sin(a - 2.5) * h);
      ctx.globalAlpha = w;
      ctx.lineWidth = 1.8 * u;
      ctx.stroke();
    }
    ctx.setLineDash(dash.none);
    ctx.lineDashOffset = 0;
    ctx.globalAlpha = 1;

    // The sheet's neat line round the map's extent.
    ctx.strokeStyle = pal.ink;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1 * u;
    ctx.strokeRect(b0.x, b0.y, b1.x - b0.x, b1.y - b0.y);
    ctx.globalAlpha = 1;
  }

  return { draw, destroy: () => sc.destroy() };
}
