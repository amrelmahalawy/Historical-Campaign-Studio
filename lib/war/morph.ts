/**
 * Morphing one force's controlled ground from one phase to the next
 * (components/scene-operational.ts and scene-command.ts).
 *
 * The work is done once per pair of phases, never per frame: each ring is
 * resampled to the same number of evenly spaced points, wound the same way
 * and turned so its points line up with the ring it becomes. A frame is then
 * a straight blend of two flat arrays (`lerpInto`). Rings pair only with a
 * ring of the same parity (ground with ground, hole with hole) that shares
 * ground with them, cheapest first, where the cost weighs both distance
 * (between area-weighted centres, against the rings' size) and size
 * mismatch (|ln of the area ratio|); so a big front never pairs with a small
 * pocket elsewhere. A ring with no partner grows from (or shrinks to) its
 * own centre, so a pocket appears or closes without anything jumping.
 *
 * Pure: works in any plane units (the scenes use projected map units).
 */

export type P = { x: number; y: number };

/** One ring's morph: `a` at t = 0, `b` at t = 1, as flat x, y pairs of equal length. */
export type RingMorph = { a: Float64Array; b: Float64Array };

/** Signed area of a flat x, y ring (shoelace); positive when wound one way, negative the other. */
export function ringArea(r: ArrayLike<number>): number {
  let s = 0;
  const n = r.length / 2;
  for (let i = 0, j = n - 1; i < n; j = i++) s += r[2 * j] * r[2 * i + 1] - r[2 * i] * r[2 * j + 1];
  return s / 2;
}

const areaOf = (ring: readonly P[]) => {
  let s = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) s += ring[j].x * ring[i].y - ring[i].x * ring[j].y;
  return s / 2;
};

/** The area-weighted centre (centroid) of a ring; the vertex mean for a degenerate one. */
export function centroid(ring: readonly P[]): P {
  let a = 0;
  let x = 0;
  let y = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const c = ring[j].x * ring[i].y - ring[i].x * ring[j].y;
    a += c;
    x += (ring[j].x + ring[i].x) * c;
    y += (ring[j].y + ring[i].y) * c;
  }
  if (Math.abs(a) < 1e-15) {
    for (const p of ring) {
      x += p.x;
      y += p.y;
    }
    return { x: x / ring.length, y: y / ring.length };
  }
  return { x: x / (3 * a), y: y / (3 * a) };
}

/** Whether `p` lies inside `ring` (even-odd ray cast). */
export function inside(p: P, ring: readonly P[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i];
    const b = ring[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
}

/** The share (0..1) of `small`'s perimeter points, and its centre, lying inside `big`. */
export function shareInside(small: readonly P[], big: readonly P[], samples = 32): number {
  const pts = [...resample(small, samples), centroid(small)];
  return pts.filter((p) => inside(p, big)).length / pts.length;
}

/** `n` points evenly spaced along a closed ring's perimeter, starting at its first point. */
export function resample(ring: readonly P[], n: number): P[] {
  const m = ring.length;
  if (m === 0) return [];
  const seg: number[] = [];
  let total = 0;
  for (let i = 0; i < m; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % m];
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    seg.push(d);
    total += d;
  }
  if (total === 0) return Array.from({ length: n }, () => ({ ...ring[0] }));
  const out: P[] = [];
  let i = 0;
  let walked = 0;
  for (let k = 0; k < n; k++) {
    const at = (k / n) * total;
    while (i < m - 1 && walked + seg[i] < at - 1e-12) walked += seg[i++];
    const a = ring[i];
    const b = ring[(i + 1) % m];
    const t = seg[i] ? (at - walked) / seg[i] : 0;
    out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  }
  return out;
}

/** `b` turned so its points line up with `a`'s (least total squared distance). Both have the same length. */
function align(a: readonly P[], b: readonly P[]): P[] {
  const n = a.length;
  let best = 0;
  let bestCost = Infinity;
  // Every shift for small rings; a coarse pass then a fine one for big ones.
  const step = n > 64 ? Math.ceil(n / 64) : 1;
  const cost = (s: number) => {
    let c = 0;
    for (let i = 0; i < n; i++) {
      const p = a[i];
      const q = b[(i + s) % n];
      c += (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
    }
    return c;
  };
  for (let s = 0; s < n; s += step) {
    const c = cost(s);
    if (c < bestCost) [best, bestCost] = [s, c];
  }
  if (step > 1)
    for (let s = best - step; s <= best + step; s++) {
      const k = (s + n) % n;
      const c = cost(k);
      if (c < bestCost) [best, bestCost] = [k, c];
    }
  return a.map((_, i) => b[(i + best) % n]);
}

const flat = (ring: readonly P[]) => {
  const out = new Float64Array(ring.length * 2);
  ring.forEach((p, i) => {
    out[2 * i] = p.x;
    out[2 * i + 1] = p.y;
  });
  return out;
};

/** Wound counter-clockwise in the plane (positive shoelace area). */
const wound = (ring: readonly P[]) => (areaOf(ring) < 0 ? [...ring].reverse() : [...ring]);

/** Which rings of a set are holes: those inside an odd number of the set's other rings (even-odd fill). */
export function holes(set: readonly (readonly P[])[]): boolean[] {
  return set.map((r, i) => set.filter((o, j) => j !== i && inside(r[0], o)).length % 2 === 1);
}

/**
 * Which ring of `B` each ring of `A` becomes, as [i, j] pairs (rings of
 * fewer than three points are ignored, keeping their indices). A pair is
 * the same parity (ground or hole) and shares ground, or lies within half
 * the rings' size of each other; the cheapest pairs are taken first, cost =
 * distance between area-weighted centres over the rings' size + |ln of the
 * area ratio|.
 */
export function pairRings(A: readonly (readonly P[])[], B: readonly (readonly P[])[]): [number, number][] {
  const ok = (r: readonly P[]) => r.length >= 3;
  const cA = A.map((r) => (ok(r) ? centroid(r) : { x: 0, y: 0 }));
  const cB = B.map((r) => (ok(r) ? centroid(r) : { x: 0, y: 0 }));
  const area = (r: readonly P[]) => Math.max(Math.abs(areaOf(r)), 1e-18);
  const aA = A.map(area);
  const aB = B.map(area);
  const hA = holes(A);
  const hB = holes(B);
  const cand: [number, number, number][] = [];
  A.forEach((ra, i) =>
    B.forEach((rb, j) => {
      if (!ok(ra) || !ok(rb) || hA[i] !== hB[j]) return;
      const d = Math.hypot(cA[i].x - cB[j].x, cA[i].y - cB[j].y) / (Math.sqrt(aA[i]) + Math.sqrt(aB[j]));
      const [small, big] = aA[i] <= aB[j] ? [ra, rb] : [rb, ra];
      if (d >= 0.5 && shareInside(small, big) === 0) return;
      cand.push([d + Math.abs(Math.log(aA[i] / aB[j])), i, j]);
    })
  );
  cand.sort((x, y) => x[0] - y[0]);
  const usedA = new Set<number>();
  const usedB = new Set<number>();
  const out: [number, number][] = [];
  for (const [, i, j] of cand) {
    if (usedA.has(i) || usedB.has(j)) continue;
    usedA.add(i);
    usedB.add(j);
    out.push([i, j]);
  }
  return out.sort((x, y) => x[0] - y[0]);
}

/**
 * The morph from one phase's rings to the next's, `n` points a ring. Pairs
 * (`pairRings`) come first (in `from` order), then the rings that close,
 * then the rings that open.
 */
export function morphPlan(from: readonly (readonly P[])[], to: readonly (readonly P[])[], n = 160): RingMorph[] {
  const A = from.filter((r) => r.length >= 3).map(wound);
  const B = to.filter((r) => r.length >= 3).map(wound);
  const partner = new Map(pairRings(A, B));
  const taken = new Set(partner.values());
  const plan: RingMorph[] = [];
  A.forEach((ra, i) => {
    const j = partner.get(i);
    if (j === undefined) return;
    const a = resample(ra, n);
    plan.push({ a: flat(a), b: flat(align(a, resample(B[j], n))) });
  });
  const point = (c: P) => flat(Array.from({ length: n }, () => c));
  A.forEach((ra, i) => {
    if (!partner.has(i)) plan.push({ a: flat(resample(ra, n)), b: point(centroid(ra)) });
  });
  B.forEach((rb, j) => {
    if (!taken.has(j)) plan.push({ a: point(centroid(rb)), b: flat(resample(rb, n)) });
  });
  return plan;
}

/** The rings at `t` (0..1) into `out` (one array per ring, the plan's lengths): one multiply-add per number, no allocation. */
export function lerpInto(plan: readonly RingMorph[], t: number, out: Float64Array[]): void {
  for (let r = 0; r < plan.length; r++) {
    const { a, b } = plan[r];
    const o = out[r];
    for (let i = 0; i < a.length; i++) o[i] = a[i] + (b[i] - a[i]) * t;
  }
}
