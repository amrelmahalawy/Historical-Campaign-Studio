/**
 * Small helpers for the batch 8h maps (the Mediterranean, North and East
 * Africa): pieces of line joined into rings, and rings cut to a scene's box.
 * A front ring may run over the sea (the renderer clips the fill to the
 * land); it is cut to the bbox so no point lies outside it.
 */
import type { LonLat, Region } from "../../types";

/** Joins line pieces into one ring, dropping a point repeated where two pieces meet and a last point that closes on the first. */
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

/**
 * A ring cut to a box (Sutherland–Hodgman against each edge). The box is
 * convex, so a ring whose part inside it is one piece comes out one simple
 * ring; use it only on such rings.
 */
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
