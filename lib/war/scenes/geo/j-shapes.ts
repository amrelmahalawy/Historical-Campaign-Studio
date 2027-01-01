/**
 * Helpers for the batch 8j maps (the Pacific and Asia), copied from
 * f-shapes.ts so this batch imports nothing from another batch's files:
 * pieces of line joined into rings, rings cut to a box, and boxes.
 *
 * A ring may run over the sea, where nothing is drawn (the renderers clip
 * fills to the land), so the outlines here are drawn coarsely over water
 * and closely only where they cross land.
 *
 * Pacific maps use one longitude convention, 0–360 (Pearl Harbor at 202.05,
 * not -157.95): the projector in lib/campaigns.ts is linear in longitude.
 */
import type { LonLat, Region } from "../../types";

/** Joins line pieces into one ring, dropping a point repeated where two pieces meet. */
export function ring(...parts: LonLat[][]): LonLat[] {
  const out: LonLat[] = [];
  for (const part of parts)
    for (const p of part) {
      const last = out[out.length - 1];
      if (!last || last[0] !== p[0] || last[1] !== p[1]) out.push(p);
    }
  if (out.length > 1 && out[0][0] === out[out.length - 1][0] && out[0][1] === out[out.length - 1][1]) out.pop();
  return out;
}

/** A piece walked the other way. */
export const rev = (p: LonLat[]): LonLat[] => [...p].reverse();

const r3 = (v: number) => Math.round(v * 1000) / 1000;

/** A ring cut to a box (Sutherland–Hodgman against each edge). */
export function clip(r: LonLat[], b: Region): LonLat[] {
  const edges: [(p: LonLat) => boolean, (a: LonLat, c: LonLat) => LonLat][] = [
    [(p) => p[0] >= b.lon0, (a, c) => [b.lon0, a[1] + ((c[1] - a[1]) * (b.lon0 - a[0])) / (c[0] - a[0])]],
    [(p) => p[0] <= b.lon1, (a, c) => [b.lon1, a[1] + ((c[1] - a[1]) * (b.lon1 - a[0])) / (c[0] - a[0])]],
    [(p) => p[1] >= b.lat0, (a, c) => [a[0] + ((c[0] - a[0]) * (b.lat0 - a[1])) / (c[1] - a[1]), b.lat0]],
    [(p) => p[1] <= b.lat1, (a, c) => [a[0] + ((c[0] - a[0]) * (b.lat1 - a[1])) / (c[1] - a[1]), b.lat1]],
  ];
  let out = r;
  for (const [inside, cut] of edges) {
    const inp = out;
    out = [];
    if (!inp.length) break;
    let s = inp[inp.length - 1];
    for (const e of inp) {
      if (inside(e)) {
        if (!inside(s)) out.push(cut(s, e));
        out.push(e);
      } else if (inside(s)) out.push(cut(s, e));
      s = e;
    }
  }
  return ring(out.map(([x, y]) => [r3(x), r3(y)] as LonLat));
}

/** Rings cut to a box; rings wholly outside it are dropped. */
export const clipAll = (rings: LonLat[][], b: Region): LonLat[][] => rings.map((r) => clip(r, b)).filter((r) => r.length >= 3);

/** A box ring, west-south corner first. */
export const box = (lon0: number, lat0: number, lon1: number, lat1: number): LonLat[] => [[lon0, lat0], [lon1, lat0], [lon1, lat1], [lon0, lat1]];
