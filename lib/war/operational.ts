/**
 * Operational and command scenes (spec §11): the checks every such scene
 * passes (tests/war.test.ts), which dated markers belong to which phase, and
 * the scene's HQs and bases as features for the map's features layer
 * (components/feature-layer.tsx), so they get the same symbols, tooltips,
 * inset, focus and fan-out as on the battle maps.
 *
 * Pure: safe for client and server code.
 */
import { endOf, isIsoDate, startOf } from "./dates";
import { activeAt, inRegion, km } from "./features";
import type { AirBase, AirCover, AirData, CommandData, FeatureKind, LonLat, MapFeature, NavalData, NavalPort, OperationalData, RecordMeta, Region, Scene, SceneBase, SceneHq, TacticalData } from "./types";

/** The most points one force's ground may have at one phase. */
export const MAX_FRONT_POINTS = 400;

const MIN_SOURCE = 10;

/* -------------------------------------------------------------- phases */

/** The first and last day phase `i` stands for: from its date to the day before the next phase. */
export function phaseSpan(phases: readonly { date: string }[], i: number): [string, string] {
  const from = startOf(phases[i].date);
  const next = phases[i + 1];
  if (!next) return [from, "9999-12-31"];
  const d = new Date(`${startOf(next.date)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return [from, d.toISOString().slice(0, 10)];
}

/** Whether a dated event (one day, or `date` to `to`) falls in phase `i`'s span. */
export function inPhase(e: { date: string; to?: string }, phases: readonly { date: string }[], i: number): boolean {
  const [a, b] = phaseSpan(phases, i);
  return startOf(e.date) <= b && endOf(e.to ?? e.date) >= a;
}

/** The index of the last entry dated on or before `date` (-1 when none is). */
export function lastOnOrBefore(list: readonly { date: string }[], date: string): number {
  let at = -1;
  list.forEach((x, i) => {
    if (startOf(x.date) <= startOf(date)) at = i;
  });
  return at;
}

const addDays = (iso: string, n: number) => {
  const d = new Date(`${startOf(iso)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** How long before its phase a battle may have ended and still be marked on it (Berlin fell on 2 May, the phase is 8 May). */
export const BATTLE_LEAD_DAYS = 45;
/** An operation's arrow may not end this close to civilians marked on the same phase (spec §11: civilians are never a target). */
export const CIVILIAN_CLEARANCE_KM = 20;
/** How far outside its zone's outline (itself approximate) a partisan action may lie. */
export const ZONE_TOLERANCE_KM = 15;
/**
 * The features a phase shows: only those in place on its date (from <= date
 * <= to). An HQ not yet set up on a phase's date is not shown on it, even
 * if it opened days later.
 */
export function phaseFeatures<T extends Pick<MapFeature, "from" | "to">>(features: readonly T[], date: string): T[] {
  return activeAt(features, date);
}

/* ------------------------------------------------------------ features */

const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function hqFeature(h: Omit<SceneHq, "force"> & { force?: string }, kind: FeatureKind, i: number): MapFeature {
  const f: MapFeature = { id: `hq-${i}-${slug(h.unit ?? h.name).slice(0, 40)}`, kind, force: h.force ?? null, name: h.name, at: h.at, from: h.from, to: h.to, source: h.source };
  if (h.unit) f.unit = h.unit;
  if (h.label) f.label = h.label;
  return f;
}

function baseFeature(b: SceneBase, i: number): MapFeature {
  const f: MapFeature = { id: `base-${i}-${slug(b.name).slice(0, 40)}`, kind: b.kind, force: b.force, name: b.name, at: b.at, schematic: true, source: b.source };
  if (b.from) f.from = b.from;
  if (b.to) f.to = b.to;
  if (b.label) f.label = b.label;
  if (b.kind === "depot") f.stocks = ["fuel", "ammunition", "rations"];
  return f;
}

function portFeature(b: NavalPort, i: number): MapFeature {
  const f: MapFeature = { id: `port-${i}-${slug(b.name).slice(0, 40)}`, kind: b.kind ?? "port", force: b.force, name: b.name, at: b.at, schematic: true, source: b.source };
  if (b.from) f.from = b.from;
  if (b.to) f.to = b.to;
  if (b.label) f.label = b.label;
  return f;
}

const AIR_BASE_KIND: Record<AirBase["kind"], FeatureKind> = { fighter: "airfield", bomber: "airfield", radar: "radar", flak: "flak_site" };

function airBaseFeature(b: AirBase, i: number): MapFeature {
  const f: MapFeature = { id: `air-${i}-${slug(b.name).slice(0, 40)}`, kind: AIR_BASE_KIND[b.kind], force: b.force, name: b.name, at: b.at, schematic: true, source: b.source };
  if (b.unit) f.unit = b.unit;
  if (b.from) f.from = b.from;
  if (b.to) f.to = b.to;
  if (b.label) f.label = b.label;
  return f;
}

/**
 * A scene's historical features: a tactical scene's own; an operational
 * scene's HQs (army-group and front HQs, drawn as army HQs; a supreme
 * command's as a command post) and bases; a command scene's HQs as command
 * posts; a naval scene's HQs ashore (command posts) and ports; an air
 * scene's HQs (command posts) and bases (airfields, radar stations, flak
 * sites). Ids are stable for a given scene.
 */
export function sceneFeatures(scene: Pick<Scene, "kind" | "data">): MapFeature[] {
  if (scene.kind === "tactical") return (scene.data as TacticalData).features ?? [];
  if (scene.kind === "operational") {
    const d = scene.data as OperationalData;
    return [...d.hqs.map((h, i) => hqFeature(h, h.kind ?? "army_hq", i)), ...d.bases.map(baseFeature)];
  }
  if (scene.kind === "command") return (scene.data as CommandData).hqs.map((h, i) => hqFeature(h, h.kind ?? "command_post", i));
  if (scene.kind === "naval") {
    const d = scene.data as NavalData;
    return [...(d.hqs ?? []).map((h, i) => hqFeature(h, h.kind ?? "command_post", i)), ...d.ports.map(portFeature)];
  }
  if (scene.kind === "air") {
    const d = scene.data as AirData;
    return [...(d.hqs ?? []).map((h, i) => hqFeature(h, h.kind ?? "command_post", i)), ...d.bases.map(airBaseFeature)];
  }
  return [];
}

/* ---------------------------------------------------------- validation */

const within = (inner: Region, outer: Region) => inner.lon0 >= outer.lon0 && inner.lon1 <= outer.lon1 && inner.lat0 >= outer.lat0 && inner.lat1 <= outer.lat1;

function sourcesProblems(scene: Scene): string[] {
  const p: string[] = [];
  if (scene.sources.length < 2) p.push("the scene needs at least two sources");
  if (!scene.sources.some((s) => s.kind === "published" || s.kind === "official")) p.push("the scene needs a published or official source");
  return p;
}

/**
 * A dated entry's problems: ISO dates, from not after to, and inside the
 * record's dates, so it never shows on a phase the record doesn't have. A
 * month or a year counts when it overlaps them ("1940-07" in a record from
 * 10 July 1940). An entry with only `to` starts with the record.
 */
function datesProblems(name: string, from: string | undefined, to: string | undefined, meta: Pick<RecordMeta, "start" | "end">): string[] {
  const a = from ?? meta.start;
  if (!isIsoDate(a) || (to !== undefined && !isIsoDate(to))) return [`${name}: dates must be ISO`];
  if (to !== undefined && startOf(a) > endOf(to)) return [`${name}: from is later than to`];
  if (endOf(a) < startOf(meta.start) || startOf(to ?? a) > endOf(meta.end)) return [`${name}: dates fall outside the record's dates (${meta.start} to ${meta.end})`];
  return [];
}

/** Dated entries of one HQ (same unit, else same name) must not overlap. */
function overlapProblems(hqs: readonly (Pick<SceneHq, "name" | "unit" | "from" | "to">)[]): string[] {
  const p: string[] = [];
  const byKey = new Map<string, typeof hqs[number][]>();
  for (const h of hqs) {
    const k = h.unit ?? h.name;
    byKey.set(k, [...(byKey.get(k) ?? []), h]);
  }
  for (const [k, list] of byKey)
    for (let i = 0; i < list.length; i++)
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        if (!(endOf(a.to) < startOf(b.from) || endOf(b.to) < startOf(a.from))) p.push(`HQ ${k}: entries "${a.name}" and "${b.name}" overlap in dates`);
      }
  return p;
}

function sourceProblem(what: string, s: string | undefined): string[] {
  return !s || s.trim().length < MIN_SOURCE ? [`${what}: no source (at least ${MIN_SOURCE} characters)`] : [];
}

function pointProblems(what: string, pts: readonly LonLat[], bbox: Region): string[] {
  const bad = pts.find((p) => !inRegion(p, bbox));
  return bad ? [`${what}: point ${bad.join(", ")} lies outside the bbox`] : [];
}

/** Whether two segments cross (touching at an end point does not count). */
function cross(a: LonLat, b: LonLat, c: LonLat, d: LonLat): boolean {
  const o = (p: LonLat, q: LonLat, r: LonLat) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const d1 = o(c, d, a);
  const d2 = o(c, d, b);
  const d3 = o(a, b, c);
  const d4 = o(a, b, d);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

/** Whether `p` lies inside `ring` (even-odd ray cast). */
function insideRing(p: LonLat, ring: readonly LonLat[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/** The distance in km from `p` to the nearest point of a polyline (closed: a ring's edges). */
export function kmToLine(p: LonLat, line: readonly LonLat[], closed = false): number {
  if (line.length === 1) return km(p, line[0]);
  const c = Math.cos((p[1] * Math.PI) / 180);
  const xy = (q: LonLat) => [(q[0] - p[0]) * c * 111.32, (q[1] - p[1]) * 110.57] as const;
  let best = Infinity;
  const n = closed ? line.length : line.length - 1;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = xy(line[i]);
    const [bx, by] = xy(line[(i + 1) % line.length]);
    const dx = bx - ax;
    const dy = by - ay;
    const t = dx || dy ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy))) : 0;
    best = Math.min(best, Math.hypot(ax + dx * t, ay + dy * t));
  }
  return best;
}

/** Whether `p` lies on one of `ring`'s edges. */
function onRing(p: LonLat, ring: readonly LonLat[]): boolean {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const crossz = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    if (Math.abs(crossz) > 1e-9) continue;
    if (p[0] >= Math.min(a[0], b[0]) - 1e-9 && p[0] <= Math.max(a[0], b[0]) + 1e-9 && p[1] >= Math.min(a[1], b[1]) - 1e-9 && p[1] <= Math.max(a[1], b[1]) + 1e-9) return true;
  }
  return false;
}

/**
 * Rings the even-odd fill would draw wrongly, named: a ring that crosses
 * itself (it would leave a hole), two rings of the same ground that cross
 * each other, or a ring that lies partly inside another (a pocket must lie
 * wholly inside the ground around it, or wholly outside it).
 */
export function ringProblems(what: string, rings: readonly LonLat[][]): string[] {
  const p: string[] = [];
  rings.forEach((r, k) => {
    const n = r.length;
    for (let i = 0; i < n; i++)
      for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue;
        if (cross(r[i], r[(i + 1) % n], r[j], r[(j + 1) % n])) {
          p.push(`${what}: ring ${k} crosses itself near ${r[i].join(", ")}`);
          return;
        }
      }
  });
  for (let a = 0; a < rings.length; a++)
    for (let b = a + 1; b < rings.length; b++) {
      const [A, B] = [rings[a], rings[b]];
      let crossing: LonLat | null = null;
      for (let i = 0; i < A.length && !crossing; i++)
        for (let j = 0; j < B.length; j++)
          if (cross(A[i], A[(i + 1) % A.length], B[j], B[(j + 1) % B.length])) {
            crossing = A[i];
            break;
          }
      if (crossing) {
        p.push(`${what}: rings ${a} and ${b} cross each other near ${crossing.join(", ")}`);
        continue;
      }
      for (const [x, y, X, Y] of [[a, b, A, B], [b, a, B, A]] as const) {
        // A point on the other ring's edge (a shared corner) is neither in nor out.
        const off = Y.filter((q) => !onRing(q, X));
        const ins = off.filter((q) => insideRing(q, X)).length;
        if (ins > 0 && ins < off.length) p.push(`${what}: ring ${y} lies partly inside ring ${x} (${ins} of ${off.length} points)`);
      }
    }
  return p;
}

/**
 * Everything wrong with an operational scene, in words; empty when nothing
 * is. `known` holds the ids a battle marker may link to (catalogue records
 * and battle reviews).
 */
export function validateOperational(scene: Scene, meta: RecordMeta, known: ReadonlySet<string>): string[] {
  const d = scene.data as OperationalData;
  const p: string[] = [...sourcesProblems(scene)];
  const forces = new Map(meta.forces.map((f) => [f.id, f]));
  const force = (what: string, id: string) => {
    const f = forces.get(id);
    if (!f) p.push(`${what}: force ${id} is not one of the record's`);
    else if (f.bloc === "civilians") p.push(`${what}: civilians hold no ground and fight no one`);
  };
  if (!within(d.bbox, meta.region)) p.push("the bbox must lie inside the record's region");
  if (d.view && !within(d.view, d.bbox)) p.push("the view must lie inside the bbox");

  // Phases: sorted, the scene's own dates, a map each.
  if (d.phases.length !== scene.phases.length) p.push("data phases and scene phases differ in number");
  d.phases.forEach((ph, i) => {
    if (!isIsoDate(ph.date)) p.push(`phase ${i}: date ${ph.date} is not ISO`);
    if (i > 0 && startOf(ph.date) <= startOf(d.phases[i - 1].date)) p.push(`phase ${i}: phases must be sorted by date`);
    if (scene.phases[i] && scene.phases[i].date !== ph.date) p.push(`phase ${i}: date ${ph.date} differs from the scene phase's ${scene.phases[i].date}`);
    p.push(...sourceProblem(`phase ${ph.date} front map`, ph.source));
    for (const [id, rings] of Object.entries(ph.front)) {
      force(`phase ${ph.date} front`, id);
      const n = rings.reduce((s, r) => s + r.length, 0);
      if (n > MAX_FRONT_POINTS) p.push(`phase ${ph.date}: ${id}'s ground has ${n} points (at most ${MAX_FRONT_POINTS})`);
      for (const r of rings) p.push(...pointProblems(`phase ${ph.date} front ${id}`, r, d.bbox));
      p.push(...ringProblems(`phase ${ph.date} front ${id}`, rings));
    }
    for (const m of ph.moves) {
      force(`phase ${ph.date} move ${m.formation}`, m.force);
      if (m.path.length < 2) p.push(`phase ${ph.date} move ${m.formation}: a path needs two points`);
      p.push(...pointProblems(`phase ${ph.date} move ${m.formation}`, m.path, d.bbox));
    }
    const [from, to] = phaseSpan(d.phases, i);
    for (const b of ph.battles) {
      p.push(...pointProblems(`phase ${ph.date} battle ${b.name}`, [b.at], d.bbox));
      if (b.ref && !known.has(b.ref)) p.push(`phase ${ph.date} battle ${b.name}: links to ${b.ref}, which is no record or review`);
      if (b.text && (b.source ?? "").trim().length < 10) p.push(`phase ${ph.date} battle ${b.name}: has text but no source`);
      if (!b.date || !isIsoDate(b.date) || (b.to && !isIsoDate(b.to))) p.push(`phase ${ph.date} battle ${b.name}: needs its own ISO date`);
      else if (b.to && startOf(b.date) > endOf(b.to)) p.push(`phase ${ph.date} battle ${b.name}: from is later than to`);
      else if (startOf(b.date) > to || endOf(b.to ?? b.date) < addDays(from, -BATTLE_LEAD_DAYS)) p.push(`phase ${ph.date} battle ${b.name}: its dates fall outside the phase (${from} to ${to})`);
    }
    // No operation's arrow ends on civilians marked in the same phase.
    const civ = (d.civilians ?? []).filter((c) => inPhase(c, d.phases, i));
    for (const m of ph.moves) {
      const end = m.path[m.path.length - 1];
      for (const c of civ) {
        const route = (Array.isArray(c.at[0]) ? c.at : [c.at]) as LonLat[];
        if (end && kmToLine(end, route) < CIVILIAN_CLEARANCE_KM) p.push(`phase ${ph.date} move ${m.formation}: ends within ${CIVILIAN_CLEARANCE_KM} km of the civilians at ${c.name}`);
      }
    }
  });

  d.hqs.forEach((h) => {
    force(`HQ ${h.name}`, h.force);
    p.push(...datesProblems(`HQ ${h.name}`, h.from, h.to, meta), ...sourceProblem(`HQ ${h.name}`, h.source), ...pointProblems(`HQ ${h.name}`, [h.at], d.bbox));
  });
  p.push(...overlapProblems(d.hqs));
  d.bases.forEach((b) => {
    force(`base ${b.name}`, b.force);
    if (b.from || b.to) p.push(...datesProblems(`base ${b.name}`, b.from, b.to, meta));
    p.push(...sourceProblem(`base ${b.name}`, b.source), ...pointProblems(`base ${b.name}`, [b.at], d.bbox));
  });
  for (const z of d.partisans ?? []) {
    force(`partisans ${z.name}`, z.force);
    if (forces.get(z.force) && forces.get(z.force)!.bloc !== "resistance") p.push(`partisans ${z.name}: force ${z.force} is not a resistance force`);
    p.push(...datesProblems(`partisan zone ${z.name}`, z.from, z.to, meta), ...sourceProblem(`partisan zone ${z.name}`, z.source), ...pointProblems(`partisan zone ${z.name}`, z.region ?? [], d.bbox));
    for (const a of z.actions) {
      if (!isIsoDate(a.date) || (a.to && !isIsoDate(a.to))) {
        p.push(`partisan action ${a.name}: dates must be ISO`);
        continue;
      }
      p.push(...sourceProblem(`partisan action ${a.name}`, a.source), ...pointProblems(`partisan action ${a.name}`, [a.at], d.bbox));
      // Each action lies in its zone (or near its approximate outline) and within the zone's dates.
      if (z.region && !insideRing(a.at, z.region) && kmToLine(a.at, z.region, true) > ZONE_TOLERANCE_KM)
        p.push(`partisan action ${a.name}: lies ${Math.round(kmToLine(a.at, z.region, true))} km outside its zone ${z.name}`);
      if (startOf(a.date) < startOf(z.from) || endOf(a.to ?? a.date) > endOf(z.to)) p.push(`partisan action ${a.name}: falls outside its zone's dates (${z.from} to ${z.to})`);
    }
  }
  for (const c of d.civilians ?? []) {
    if (!isIsoDate(c.date) || (c.to && !isIsoDate(c.to))) p.push(`civilians ${c.name}: dates must be ISO`);
    if (!c.text.trim()) p.push(`civilians ${c.name}: needs its text`);
    const pts = (Array.isArray(c.at[0]) ? c.at : [c.at]) as LonLat[];
    p.push(...sourceProblem(`civilians ${c.name}`, c.source), ...pointProblems(`civilians ${c.name}`, pts, d.bbox));
  }
  p.push(...pointProblems("cities", d.cities.map((c) => c.at), d.bbox), ...pointProblems("labels", d.labels.map((l) => l.at), d.bbox));
  return p;
}

/** Everything wrong with a command scene, in words; empty when nothing is. `known` holds the catalogue ids. */
export function validateCommand(scene: Scene, meta: RecordMeta, known: ReadonlySet<string>): string[] {
  const d = scene.data as CommandData;
  const p: string[] = [...sourcesProblems(scene)];
  if (!within(d.bbox, meta.region)) p.push("the bbox must lie inside the record's region");
  if (d.view && !within(d.view, d.bbox)) p.push("the view must lie inside the bbox");
  if (!d.areas.length) p.push("a command scene needs its area");
  d.areas.forEach((a, i) => {
    if (!isIsoDate(a.date)) p.push(`area ${i}: date ${a.date} is not ISO`);
    if (i > 0 && startOf(a.date) <= startOf(d.areas[i - 1].date)) p.push(`area ${i}: areas must be sorted by date`);
    p.push(...sourceProblem(`area ${a.date} map`, a.source));
    const n = a.area.reduce((s, r) => s + r.length, 0);
    if (n > MAX_FRONT_POINTS) p.push(`area ${a.date}: ${n} points (at most ${MAX_FRONT_POINTS})`);
    for (const r of a.area) p.push(...pointProblems(`area ${a.date}`, r, d.bbox));
    p.push(...ringProblems(`area ${a.date}`, a.area));
  });
  for (let i = 1; i < scene.phases.length; i++) if (startOf(scene.phases[i].date) <= startOf(scene.phases[i - 1].date)) p.push(`phase ${i}: phases must be sorted by date`);
  d.hqs.forEach((h) => {
    if (h.force && !meta.forces.some((f) => f.id === h.force)) p.push(`HQ ${h.name}: force ${h.force} is not one of the record's`);
    p.push(...datesProblems(`HQ ${h.name}`, h.from, h.to, meta), ...sourceProblem(`HQ ${h.name}`, h.source), ...pointProblems(`HQ ${h.name}`, [h.at], d.bbox));
  });
  p.push(...overlapProblems(d.hqs));
  for (const id of d.subordinate) if (!known.has(id)) p.push(`subordinate ${id} is no catalogue record`);
  p.push(...pointProblems("labels", d.labels.map((l) => l.at), d.bbox), ...pointProblems("cities", (d.cities ?? []).map((c) => c.at), d.bbox));
  return p;
}

/* ------------------------------------------------- naval and air (8c) */

/** One force's air cover on `date`: the rings of every entry in place on it (from <= date <= to). */
export function coverAt(cover: readonly AirCover[], force: string, date: string): LonLat[][] {
  return activeAt(cover.filter((c) => c.force === force), date).flatMap((c) => c.area);
}

/** What naval and air scenes share: sources, the bbox, the phases (the scene's own, sorted, in the record's dates), forces, HQs, labels. */
function wideProblems(scene: Scene, meta: RecordMeta, d: NavalData | AirData) {
  const p: string[] = [...sourcesProblems(scene)];
  const forces = new Map(meta.forces.map((f) => [f.id, f]));
  const force = (what: string, id: string) => {
    const f = forces.get(id);
    if (!f) p.push(`${what}: force ${id} is not one of the record's`);
    else if (f.bloc === "civilians") p.push(`${what}: civilians are no force at sea or in the air, and never a target`);
  };
  const [start, end] = [startOf(meta.start), endOf(meta.end)];
  /** ISO dates, from before to, inside the record's dates. */
  const dated = (what: string, from: string, to?: string) => p.push(...datesProblems(what, from, to, meta));
  if (!within(d.bbox, meta.region)) p.push("the bbox must lie inside the record's region");
  if (d.view && !within(d.view, d.bbox)) p.push("the view must lie inside the bbox");
  if (d.phases.length !== scene.phases.length) p.push("data phases and scene phases differ in number");
  d.phases.forEach((ph, i) => {
    if (!isIsoDate(ph.date)) return p.push(`phase ${i}: date ${ph.date} is not ISO`);
    if (i > 0 && startOf(ph.date) <= startOf(d.phases[i - 1].date)) p.push(`phase ${i}: phases must be sorted by date`);
    const own = scene.phases[i];
    if (own && (own.date !== ph.date || own.title !== ph.title)) p.push(`phase ${i}: ${ph.date} "${ph.title}" differs from the scene phase's ${own.date} "${own.title}"`);
    if (startOf(ph.date) < start || startOf(ph.date) > end) p.push(`phase ${ph.date}: outside the record's dates (${meta.start} to ${meta.end})`);
  });
  for (const h of d.hqs ?? []) {
    force(`HQ ${h.name}`, h.force);
    p.push(...datesProblems(`HQ ${h.name}`, h.from, h.to, meta), ...sourceProblem(`HQ ${h.name}`, h.source), ...pointProblems(`HQ ${h.name}`, [h.at], d.bbox));
  }
  p.push(...overlapProblems(d.hqs ?? []));
  p.push(...pointProblems("labels", d.labels.map((l) => l.at), d.bbox), ...pointProblems("cities", (d.cities ?? []).map((c) => c.at), d.bbox));
  return { p, force, dated };
}

/** Everything wrong with a naval scene, in words; empty when nothing is. */
export function validateNaval(scene: Scene, meta: RecordMeta): string[] {
  const d = scene.data as NavalData;
  const { p, force, dated } = wideProblems(scene, meta, d);
  for (const port of d.ports) {
    force(`port ${port.name}`, port.force);
    if (port.from || port.to) p.push(...datesProblems(`port ${port.name}`, port.from, port.to, meta));
    p.push(...sourceProblem(`port ${port.name}`, port.source), ...pointProblems(`port ${port.name}`, [port.at], d.bbox));
  }
  d.airCover.forEach((c, i) => {
    const what = `air cover ${i} (${c.force}, ${c.from} to ${c.to})`;
    force(what, c.force);
    p.push(...datesProblems(what, c.from, c.to, meta), ...sourceProblem(what, c.source));
    for (const r of c.area) p.push(...pointProblems(what, r, d.bbox));
  });
  // A force's cover on any date it changes or a phase shows it: light, and rings that the even-odd fill draws rightly.
  for (const id of new Set(d.airCover.map((c) => c.force))) {
    const dates = [...new Set([...d.phases.map((ph) => ph.date), ...d.airCover.filter((c) => c.force === id).map((c) => c.from)])].filter(isIsoDate).sort();
    const seen = new Set<string>();
    for (const date of dates) {
      const rings = coverAt(d.airCover, id, date);
      const n = rings.reduce((s, r) => s + r.length, 0);
      if (n > MAX_FRONT_POINTS) p.push(`air cover of ${id} on ${date}: ${n} points (at most ${MAX_FRONT_POINTS})`);
      for (const problem of ringProblems(`air cover of ${id} on ${date}`, rings)) {
        const key = problem.replace(/ on \S+:/, ":");
        if (!seen.has(key)) p.push(problem);
        seen.add(key);
      }
    }
  }
  for (const c of d.convoys) {
    const what = `convoy ${c.name}`;
    force(what, c.force);
    dated(what, c.date, c.to);
    if (!Number.isInteger(c.ships) || c.ships < 1 || !Number.isInteger(c.lost) || c.lost < 0) p.push(`${what}: ships and lost must be whole numbers, ships at least one`);
    else if (c.lost > c.ships) p.push(`${what}: lost ${c.lost} of ${c.ships} ships`);
    if (!c.escorts.length) p.push(`${what}: name its escorts`);
    if (c.route.length < 2) p.push(`${what}: a route needs two points`);
    p.push(...sourceProblem(what, c.source), ...pointProblems(what, c.at ? [...c.route, c.at] : c.route, d.bbox));
  }
  for (const g of d.groups) {
    const what = `group ${g.name}`;
    force(what, g.force);
    dated(what, g.date, g.to);
    if (g.path.length < 2) p.push(`${what}: a path needs two points`);
    p.push(...sourceProblem(what, g.source), ...pointProblems(what, g.at ? [...g.path, g.at] : g.path, d.bbox));
  }
  for (const s of d.sinkings) {
    const what = `sinking ${s.name}`;
    force(what, s.force);
    dated(what, s.date);
    if (!s.text.trim()) p.push(`${what}: needs its text`);
    p.push(...sourceProblem(what, s.source), ...pointProblems(what, [s.at], d.bbox));
  }
  return p;
}

/** Everything wrong with an air scene, in words; empty when nothing is. */
export function validateAir(scene: Scene, meta: RecordMeta): string[] {
  const d = scene.data as AirData;
  const { p, force, dated } = wideProblems(scene, meta, d);
  for (const b of d.bases) {
    force(`base ${b.name}`, b.force);
    if (b.from || b.to) p.push(...datesProblems(`base ${b.name}`, b.from, b.to, meta));
    p.push(...sourceProblem(`base ${b.name}`, b.source), ...pointProblems(`base ${b.name}`, [b.at], d.bbox));
  }
  const names = new Set(d.targets.map((t) => t.name));
  if (names.size !== d.targets.length) p.push("targets: names must be unique");
  for (const t of d.targets) {
    p.push(...sourceProblem(`target ${t.name}`, t.source), ...pointProblems(`target ${t.name}`, [t.at], d.bbox));
    if (!d.raids.some((r) => r.target === t.name)) p.push(`target ${t.name}: no raid on it, so it never shows`);
    if (t.kind === "city" && !t.civilians?.trim()) p.push(`target ${t.name}: a city needs its civilians text (what the raids cost them, in words)`);
  }
  const places = new Set([...names, ...d.bases.map((b) => b.name)]);
  // Two raids on one place on one day read alike unless their times differ.
  const alike = new Map<string, number>();
  for (const r of d.raids) alike.set(`${r.target}|${r.date}|${r.time ?? ""}`, (alike.get(`${r.target}|${r.date}|${r.time ?? ""}`) ?? 0) + 1);
  for (const [k, n] of alike) {
    const [target, date] = k.split("|");
    if (n > 1) p.push(`raid on ${target}, ${date}: two raids on one place on one day need their times (morning, midday, afternoon or night), each its own`);
  }
  for (const r of d.raids) {
    const what = `raid on ${r.target}, ${r.date}`;
    force(what, r.force);
    dated(what, r.date);
    if (!places.has(r.target)) p.push(`${what}: ${r.target} is no target or base of the scene`);
    // A base or radar station is raided only while it is there (Ventnor until 12 August, Poling out from 18 August to 1 September).
    const base = d.bases.filter((b) => b.name === r.target);
    if (base.length && isIsoDate(r.date) && !activeAt(base, r.date).length) p.push(`${what}: ${r.target} is not in place on that date`);
    if (!r.from.trim()) p.push(`${what}: say where it came from`);
    if (!Number.isInteger(r.aircraft) || r.aircraft < 1 || !Number.isInteger(r.lost) || r.lost < 0) p.push(`${what}: aircraft and lost must be whole numbers, aircraft at least one`);
    else if (r.lost > r.aircraft) p.push(`${what}: lost ${r.lost} of ${r.aircraft} aircraft`);
    if (r.route.length < 2) p.push(`${what}: a route needs two points`);
    p.push(...sourceProblem(what, r.source), ...pointProblems(what, r.route, d.bbox));
  }
  return p;
}
