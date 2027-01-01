/**
 * What the map's historical-features layer (components/feature-layer.tsx)
 * needs on the client, and the pure geometry it runs on every fit, zoom or
 * pan: which items are in view, and how features stacked on one point fan
 * out so each has its own target. Kept small on purpose: the full feature
 * (name, unit, dates, stocks, source, layout) loads from the scene's chunk
 * when a visitor first hovers, focuses or selects one.
 */
import type { Tone } from "./forces";
import type { FeatureKind, LonLat, Region } from "./types";

/** One feature as the page sends it to the client. */
export type MapItem = {
  id: string;
  kind: FeatureKind;
  /** The map label: the feature's short label, or the scene town's name when it is the same place. */
  name: string;
  /** The force's colour (null for towns and landmarks). */
  tone: Tone | null;
  /** Position in map units (projector(c).project). */
  gx: number;
  gy: number;
  /** The declutter priority of its label: 5 objectives, 3 towns, 1 features. */
  prio: number;
  /** A town feature on one of the scene's own towns: no second dot or name, only the tooltip. */
  onTown?: boolean;
  /** The scene town (its `data-town` id and name) this feature shares a name and place with: one label shows for both. */
  town?: { id: string; name: string };
  /** A layout's main dimension in metres, so the canvas knows when it is worth drawing (installations only). */
  m?: number;
  /** A strongpoint's line of fire, for its symbol (degrees). */
  b?: number;
};

const words = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, " ")
    .trim();

/** A name without its description ("Kitano Point, northern tip of the island" is "Kitano Point"). */
const head = (s: string) => s.split(/,| \(/)[0];

/**
 * Whether a feature and a scene town name the same place: the same name
 * (before any description), or for a landmark, a name that adds a word
 * ("Alam el Halfa ridge" for "Alam el Halfa"). A depot or station named for
 * its town ("Prokhorovka base") is a different place.
 */
export function sameName(feature: { name: string; label?: string; kind: FeatureKind }, town: string): boolean {
  const t = words(town);
  const names = [feature.label, feature.name].filter(Boolean).map((n) => words(head(n!)));
  if (names.some((n) => n === t)) return true;
  if (feature.kind !== "landmark") return false;
  return names.some((n) => n.startsWith(`${t} `) || t.endsWith(` ${n}`) || t.startsWith(`${n} `));
}

export type Pt = { x: number; y: number };

/** Items closer than this on screen (px) count as one point. */
export const STACK_PX = 8;

/**
 * Screen offsets that fan out items sharing a point onto a small ring
 * around it, so each has its own hover target (a hairline leads back to the
 * true point). A town stays on its point; the rest go round it, the first at
 * the top, clockwise. Returns an offset per item, zero for the unstacked.
 *
 * - Items join a group within STACK_PX of its first item, not of any member:
 *   a line of close points (a coast of radar stations at phone width) would
 *   otherwise chain into one group and one wide ring round the whole line.
 * - Groups are formed in order of position, west to east, so the same points
 *   get the same places whatever order they come in.
 * - A ring is turned, if it must be, so that none of its places falls on
 *   another item (or another ring's place): no stack is left behind.
 */
export function fanOut(points: readonly Pt[], keep: readonly boolean[] = []): Pt[] {
  const n = points.length;
  const out = points.map(() => ({ x: 0, y: 0 }));
  const order = points.map((_, i) => i).sort((a, b) => points[a].x - points[b].x || points[a].y - points[b].y);
  const group = new Array<number>(n).fill(-1);
  const groups: number[][] = [];
  for (const i of order) {
    if (group[i] >= 0) continue;
    group[i] = i;
    const members = [i];
    const p = points[i];
    for (const j of order) {
      if (group[j] >= 0) continue;
      if (Math.hypot(points[j].x - p.x, points[j].y - p.y) < STACK_PX) {
        group[j] = i;
        members.push(j);
      }
    }
    if (members.length > 1) groups.push(members);
  }
  // Where each item ends up so far: its own point until its ring is placed.
  const at = points.map((p) => ({ x: p.x, y: p.y }));
  for (const members of groups) {
    const cx = members.reduce((a, k) => a + points[k].x, 0) / members.length;
    const cy = members.reduce((a, k) => a + points[k].y, 0) / members.length;
    const ring = members.filter((k) => !keep[k]);
    if (!ring.length) continue;
    const r = 12 + 3 * ring.length;
    const step = (Math.PI * 2) / ring.length;
    const inRing = new Set(ring);
    const places = (turn: number) => ring.map((_, m) => ({ x: cx + Math.cos(-Math.PI / 2 + turn + m * step) * r, y: cy + Math.sin(-Math.PI / 2 + turn + m * step) * r }));
    // How near the ring's places come to everything outside the ring.
    const clearance = (ps: Pt[]) => {
      let least = Infinity;
      for (let k = 0; k < n; k++) {
        if (inRing.has(k)) continue;
        for (const q of ps) least = Math.min(least, Math.hypot(q.x - at[k].x, q.y - at[k].y));
      }
      return least;
    };
    let best = places(0);
    let room = clearance(best);
    // Unturned unless a place comes within STACK_PX of another item; then the turn (in eighths of a step) with the most room.
    for (let t = 1; t < 8 && room < STACK_PX; t++) {
      const ps = places((t / 8) * step);
      const c = clearance(ps);
      if (c > room) [best, room] = [ps, c];
    }
    ring.forEach((k, m) => {
      out[k] = { x: best[m].x - points[k].x, y: best[m].y - points[k].y };
      at[k] = best[m];
    });
  }
  return out;
}

/** Whether a point is on a W by H stage, with `margin` px to spare. */
export const inView = (p: Pt, W: number, H: number, margin = 8) => p.x >= -margin && p.y >= -margin && p.x <= W + margin && p.y <= H + margin;

/** A round length for a scale bar about a quarter of `span` metres long. */
export function scaleLength(span: number): number {
  const target = span / 4;
  const steps = [10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000];
  return steps.reduce((best, s) => (Math.abs(s - target) < Math.abs(best - target) ? s : best), steps[0]);
}

/** A screen box: left, top, right, bottom (px). */
export type Box = { l: number; t: number; r: number; b: number };

/** One drawn footprint on screen: a building or runway (filled), or a wire or dispersal loop (only its line). */
export type Shape = { pts: readonly Pt[]; filled: boolean };

/** Whether the segment a-b crosses or lies in the box (Liang-Barsky). */
function segmentHits(a: Pt, b: Pt, x: Box): boolean {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  let t0 = 0;
  let t1 = 1;
  for (const [p, q] of [
    [-dx, a.x - x.l],
    [dx, x.r - a.x],
    [-dy, a.y - x.t],
    [dy, x.b - a.y]
  ]) {
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const t = q / p;
    if (p < 0) t0 = Math.max(t0, t);
    else t1 = Math.min(t1, t);
    if (t0 > t1) return false;
  }
  return true;
}

function inside(p: Pt, pts: readonly Pt[]): boolean {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i];
    const b = pts[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) hit = !hit;
  }
  return hit;
}

/**
 * Whether a label's box, grown by `pad` px, touches a drawn footprint: any of
 * its edges, or (for a filled one) its inside. A label inside a wire
 * perimeter but clear of the wire does not touch it.
 */
export function boxHitsShape(box: Box, s: Shape, pad = 0): boolean {
  const x = { l: box.l - pad, t: box.t - pad, r: box.r + pad, b: box.b + pad };
  const { pts } = s;
  if (pts.length < 2) return false;
  let l = Infinity;
  let t = Infinity;
  let r = -Infinity;
  let b = -Infinity;
  for (const p of pts) {
    l = Math.min(l, p.x);
    t = Math.min(t, p.y);
    r = Math.max(r, p.x);
    b = Math.max(b, p.y);
  }
  if (r < x.l || l > x.r || b < x.t || t > x.b) return false;
  for (let i = 0; i < pts.length; i++) if (segmentHits(pts[i], pts[(i + 1) % pts.length], x)) return true;
  return s.filled && inside({ x: x.l, y: x.t }, pts);
}

/**
 * How a map turns lon/lat into its map units, in a form the server can hand
 * to the client: a campaign scene's own projector (lib/campaigns.ts, from its
 * bbox), or the Mercator a review's situation map is fitted with (lib/geo.ts:
 * x = x0 + k * lon, y = y0 - k * ln tan(pi/4 + lat/2), radians), with `mid`
 * a point at the map's middle for measuring metres there.
 */
export type MapProjection = { kind: "campaign"; bbox: Region } | { kind: "mercator"; k: number; x: number; y: number; mid: LonLat };

export function mercatorProject(p: { k: number; x: number; y: number }, [lon, lat]: LonLat): Pt {
  const r = Math.PI / 180;
  return { x: p.x + p.k * lon * r, y: p.y - p.k * Math.log(Math.tan(Math.PI / 4 + (lat * r) / 2)) };
}

/**
 * Where a supply truck from `depot` comes onto the map (`box`, in map units)
 * on its way to `goal`: the depot itself when it lies on the map, otherwise
 * just inside the point where the line from depot to goal crosses the edge.
 * Null when that line never touches the map (both ends off it): no truck.
 */
export function entryPoint(depot: Pt, goal: Pt, box: { x0: number; x1: number; y0: number; y1: number }): Pt | null {
  const { x0, x1, y0, y1 } = box;
  if (depot.x >= x0 && depot.x <= x1 && depot.y >= y0 && depot.y <= y1) return depot;
  const dx = goal.x - depot.x;
  const dy = goal.y - depot.y;
  let t0 = 0;
  let t1 = 1;
  for (const [p, q] of [
    [-dx, depot.x - x0],
    [dx, x1 - depot.x],
    [-dy, depot.y - y0],
    [dy, y1 - depot.y]
  ]) {
    if (p === 0) {
      if (q < 0) return null;
      continue;
    }
    const r = q / p;
    if (p < 0) t0 = Math.max(t0, r);
    else t1 = Math.min(t1, r);
  }
  if (t0 > t1) return null;
  // Just inside the edge, so the truck is on the map from its first frame.
  const t = Math.min(t1, t0 + 0.01);
  return { x: depot.x + dx * t, y: depot.y + dy * t };
}
