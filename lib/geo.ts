/**
 * Map geometry for the battle atlas, built on the server from Natural Earth
 * outlines (the world-atlas package) with d3-geo. Only SVG path strings and
 * projected points leave this module, so no map data is sent to the browser.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { geoGraticule, geoMercator, geoNaturalEarth1, geoPath, type GeoProjection } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import type { Feature, FeatureCollection, Geometry, MultiPoint } from "geojson";
import type { Battle } from "./battles";
import type { LonLat } from "./campaigns";
import { activeAt } from "./war/features";
import type { Tone } from "./war/forces";
import { isHq } from "./war/layout";
import type { MapProjection } from "./war/map-items";
import type { FeatureKind, MapFeature } from "./war/types";

const cache = new Map<string, Topology>();
function topology(file: string) {
  let t = cache.get(file);
  if (!t) {
    t = JSON.parse(readFileSync(path.join(process.cwd(), "node_modules", "world-atlas", file), "utf8")) as Topology;
    cache.set(file, t);
  }
  return t;
}

function shapes(file: string, object: string) {
  const t = topology(file);
  return feature(t, t.objects[object] as GeometryCollection) as FeatureCollection<Geometry, { name?: string }>;
}

const round = (d: string | null) => (d ?? "").replace(/(\d+\.\d)\d+/g, "$1");

/* ------------------------------------------------------------ world atlas */

export const WORLD = { w: 1000, h: 520 };

/* --------------------------------------------------------- battle region */

export const REGION = { w: 1000, h: 640 };

export type RegionMap = {
  land: string[];
  graticule: string;
  frame: string;
  lines: { lon: number[]; lat: number[] };
  ticks: { x: { at: number; label: string }[]; y: { at: number; label: string }[] };
  places: { name: string; x: number; y: number; key: boolean }[];
  special: { name: string; x: number; y: number }[];
  phases: { moves: { side: 0 | 1; d: string; label?: string; lx: number; ly: number; angle: number }[]; hqs: ReviewHq[] }[];
  /** The map's Mercator, for the features layer to place and draw on it in the browser. */
  projection: MapProjection;
};

/** A historical HQ on a review's map for one phase, at (x, y) in map units; the features layer draws it and places its label. */
export type ReviewHq = { id: string; name: string; label: string; kind: FeatureKind; x: number; y: number; tone: Tone | null };

/** A feature with its force's tone, as the review map needs it. */
export type ToneFeature = { f: MapFeature; tone: Tone | null };

function step(span: number) {
  for (const s of [10, 5, 2, 1, 0.5, 0.25, 0.1, 0.05, 0.02, 0.01]) if (span / s >= 3) return s;
  return 0.005;
}

function degLabel(v: number, axis: "lat" | "lon") {
  const a = Math.abs(v);
  const d = Math.floor(a + 1e-9);
  const m = Math.round((a - d) * 60);
  const h = axis === "lat" ? (v >= 0 ? "N" : "S") : v >= 0 ? "E" : "W";
  return m ? `${d}°${String(m).padStart(2, "0")}′${h}` : `${d}°${h}`;
}

/**
 * `ownLand`: the coastline of the review's campaign scene, if it has one (lib/war/load.ts).
 * `features`: that scene's historical features; each phase with an ISO date (`on`) shows the HQs in place that day.
 */
export function regionMap(b: Battle, ownLand?: LonLat[][], features: ToneFeature[] = []): RegionMap {
  const { lon0, lon1, lat0, lat1 } = b.region;
  const corners: MultiPoint = {
    type: "MultiPoint",
    coordinates: [
      [lon0, lat0],
      [lon1, lat1],
      [lon0, lat1],
      [lon1, lat0]
    ]
  };
  const projection: GeoProjection = geoMercator()
    .fitExtent(
      [
        [40, 30],
        [REGION.w - 40, REGION.h - 30]
      ],
      corners
    )
    .clipExtent([
      [0, 0],
      [REGION.w, REGION.h]
    ]);
  const p = geoPath(projection);
  const span = Math.max(lon1 - lon0, lat1 - lat0);

  // Fine outlines for small areas; a campaign's own coastline where it has one.
  let land: string[];
  if (ownLand?.length && span < 0.5) {
    // d3-geo wants exterior rings clockwise (north up), or it fills the rest of the globe instead.
    land = ownLand.map((ring) => {
      let area = 0;
      for (let i = 0; i < ring.length; i++) {
        const [x1, y1] = ring[i];
        const [x2, y2] = ring[(i + 1) % ring.length];
        area += x1 * y2 - x2 * y1;
      }
      const closed = [...ring, ring[0]];
      return round(p({ type: "Polygon", coordinates: [area > 0 ? closed.reverse() : closed] }));
    });
  } else {
    const file = span < 4 ? "land-10m.json" : "land-50m.json";
    // Only the polygons near the battle. This also keeps Antarctica, which
    // Mercator cannot draw around the pole, from flooding the frame.
    const pad = Math.max(span * 2, 3);
    const near = (ring: number[][]) => {
      let a = Infinity, z = -Infinity, c = Infinity, e = -Infinity;
      for (const [x, y] of ring) {
        a = Math.min(a, x);
        z = Math.max(z, x);
        c = Math.min(c, y);
        e = Math.max(e, y);
      }
      return a < lon1 + pad && z > lon0 - pad && c < lat1 + pad && e > lat0 - pad && c > -85;
    };
    const polygons: number[][][][] = [];
    for (const f of shapes(file, "land").features as Feature[]) {
      const g = f.geometry;
      if (g.type === "Polygon") polygons.push(g.coordinates);
      else if (g.type === "MultiPolygon") polygons.push(...g.coordinates);
    }
    land = polygons.filter((poly) => near(poly[0])).map((poly) => round(p({ type: "Polygon", coordinates: poly })));
  }

  const s = step(span);
  const ext = [lon0 - span, lon1 + span, lat0 - span, lat1 + span];
  const graticule = round(
    p(
      geoGraticule()
        .extent([
          [ext[0], ext[2]],
          [ext[1], ext[3]]
        ])
        .step([s, s])()
    )
  );
  const lon: number[] = [];
  const lat: number[] = [];
  for (let v = Math.ceil(ext[0] / s) * s; v <= ext[1]; v += s) lon.push(+v.toFixed(4));
  for (let v = Math.ceil(ext[2] / s) * s; v <= ext[3]; v += s) lat.push(+v.toFixed(4));
  const xOf = (v: number) => projection([v, (lat0 + lat1) / 2])![0];
  const yOf = (v: number) => projection([(lon0 + lon1) / 2, v])![1];
  const ticks = {
    x: lon.map((v) => ({ at: xOf(v), label: degLabel(v, "lon") })).filter((t) => t.at > 30 && t.at < REGION.w - 30),
    y: lat.map((v) => ({ at: yOf(v), label: degLabel(v, "lat") })).filter((t) => t.at > 20 && t.at < REGION.h - 20)
  };

  const pt = (ll: LonLat) => projection(ll)!;
  const places = b.places.map((q) => {
    const [x, y] = pt(q.at);
    return { name: q.name, x, y, key: !!q.key };
  });
  const special = b.special
    .filter((q) => q.at)
    .map((q) => {
      const [x, y] = pt(q.at!);
      return { name: q.name, x, y };
    });
  const hqs = features.filter((t) => isHq(t.f));
  const rank = ["army_hq", "corps_hq", "division_hq", "command_post"];
  const phaseHqs = (on?: string): ReviewHq[] => {
    if (!on) return [];
    return activeAt(
      hqs.map((t) => ({ ...t, from: t.f.from, to: t.f.to })),
      on
    )
      .map((t) => ({ t, at: pt(t.f.at) }))
      .filter(({ at: [x, y] }) => x > 8 && x < REGION.w - 8 && y > 8 && y < REGION.h - 8)
      .sort((a, z) => rank.indexOf(a.t.f.kind) - rank.indexOf(z.t.f.kind))
      .map(({ t, at: [x, y] }) => ({ id: t.f.id, name: t.f.name, label: t.f.label ?? t.f.name, kind: t.f.kind, x, y, tone: t.tone }));
  };
  const phases = b.phases.map((ph) => ({
    hqs: phaseHqs(ph.on),
    moves: ph.moves.map((m) => {
      const pts = m.path.map(pt);
      const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("");
      // Label beside the middle of the arrow.
      const mid = Math.floor((pts.length - 1) / 2);
      const [ax, ay] = pts[mid];
      const [bx, by] = pts[mid + 1] ?? pts[mid];
      const angle = Math.atan2(by - ay, bx - ax);
      return { side: m.side, d, label: m.label, lx: (ax + bx) / 2, ly: (ay + by) / 2, angle };
    })
  }));
  const [k, [x, y]] = [projection.scale(), projection.translate()];
  return {
    land,
    graticule,
    frame: `M0,0H${REGION.w}V${REGION.h}H0Z`,
    lines: { lon, lat },
    ticks,
    places,
    special,
    phases,
    projection: { kind: "mercator", k, x, y, mid: [(lon0 + lon1) / 2, (lat0 + lat1) / 2] }
  };
}

/* ------------------------------------------------------- the whole war */

export type WarMark = { id: string; x: number; y: number };

/** The /battles world map's projection: the whole globe, fitted to WORLD. */
function worldProjection() {
  return geoNaturalEarth1().fitExtent(
    [
      [6, 6],
      [WORLD.w - 6, WORLD.h - 6]
    ],
    { type: "Sphere" }
  );
}

/** Where each catalogue record sits on the /battles world map. */
export function warMarks(records: readonly { id: string; at: LonLat }[]): WarMark[] {
  const projection = worldProjection();
  return records.map((r) => {
    const [x, y] = projection(r.at)!;
    return { id: r.id, x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  });
}

/** Element ids in the world map's static SVG (/war-land.svg), drawn by the page with <use>. */
export const WAR_LAND = { href: "/war-land.svg", sphere: "sphere", graticule: "graticule", land: "land" } as const;

/**
 * The /battles world map's static layers as one SVG document: the globe, a
 * graticule and the land (land only: borders moved too much between 1931 and
 * 1950 to draw today's). Served once and cached (app/war-land.svg/route.ts),
 * so the page itself carries only the marks. The paths set no fill or
 * stroke: they take the page's colours from the <use> elements that draw them.
 */
export function warLandSvg(): string {
  const p = geoPath(worldProjection());
  // Whole pixels are plenty at this size, and keep the file light.
  const whole = (d: string | null) =>
    (d ?? "").replace(/-?\d+\.\d+/g, (n) => String(Math.round(Number(n)))).replace(/(L-?\d+,-?\d+)\1+/g, "$1");
  const land = shapes("land-110m.json", "land").features.map((f) => whole(p(f))).join("");
  const sphere = whole(p({ type: "Sphere" }));
  const graticule = whole(p(geoGraticule().step([20, 20])()));
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WORLD.w} ${WORLD.h}">` +
    `<path id="${WAR_LAND.sphere}" d="${sphere}"/>` +
    `<path id="${WAR_LAND.graticule}" d="${graticule}"/>` +
    `<path id="${WAR_LAND.land}" d="${land}"/>` +
    `</svg>`
  );
}
