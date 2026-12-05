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
import { BATTLES, THEATRES, type Battle, type Theatre } from "./battles";
import { campaignById, type LonLat } from "./campaigns";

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

export type AtlasPin = {
  id: string;
  name: string;
  dates: string;
  year: number;
  theatre: Theatre;
  result: Battle["result"];
  verdict: string;
  x: number;
  y: number;
};

export type View = { x: number; y: number; w: number; h: number };

export function worldAtlas() {
  const projection = geoNaturalEarth1().fitExtent(
    [
      [6, 6],
      [WORLD.w - 6, WORLD.h - 6]
    ],
    { type: "Sphere" }
  );
  const p = geoPath(projection);
  const countries = shapes("countries-110m.json", "countries").features.map((f) => round(p(f)));
  const sphere = round(p({ type: "Sphere" }));
  const graticule = round(p(geoGraticule().step([20, 20])()));
  const pins: AtlasPin[] = BATTLES.map((b) => {
    const [x, y] = projection(b.at)!;
    return { id: b.id, name: b.name, dates: b.dates, year: b.year, theatre: b.theatre, result: b.result, verdict: b.verdict, x, y };
  });
  // A view per theatre that frames its battles with room to spare, in the map's aspect ratio.
  const aspect = WORLD.w / WORLD.h;
  const views: Record<string, View> = { World: { x: 0, y: 0, ...WORLD } };
  for (const t of THEATRES) {
    const ps = pins.filter((q) => q.theatre === t);
    const x0 = Math.min(...ps.map((q) => q.x));
    const x1 = Math.max(...ps.map((q) => q.x));
    const y0 = Math.min(...ps.map((q) => q.y));
    const y1 = Math.max(...ps.map((q) => q.y));
    let w = Math.max(x1 - x0 + 90, 70);
    let h = Math.max(y1 - y0 + 60, 50);
    if (w / h > aspect) h = w / aspect;
    else w = h * aspect;
    views[t] = { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h };
  }
  return { countries, sphere, graticule, pins, views };
}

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
  phases: { moves: { side: 0 | 1; d: string; label?: string; lx: number; ly: number; angle: number }[] }[];
};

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

export function regionMap(b: Battle): RegionMap {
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
  const own = b.campaign ? campaignById(b.campaign) : null;
  let land: string[];
  if (own?.land.length && span < 0.5) {
    // d3-geo wants exterior rings clockwise (north up), or it fills the rest of the globe instead.
    land = own.land.map((ring) => {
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
  const phases = b.phases.map((ph) => ({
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
  return { land, graticule, frame: `M0,0H${REGION.w}V${REGION.h}H0Z`, lines: { lon, lat }, ticks, places, special, phases };
}
