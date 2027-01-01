/**
 * How a historical feature (spec §6, "Installations in detail") is drawn:
 * its buildings, either the period outlines it carries or, for a feature
 * marked `schematic`, a standard layout for its kind at its sourced
 * bearing and size. Also the scene clock's date, for `activeAt`.
 *
 * Pure: shared by the map (components/feature-layer.tsx), the review maps
 * and the tests.
 */
import { MONTHS } from "@/lib/campaigns";
import type { Building, BuildingKind, FeatureKind, LonLat, MapFeature, TacticalData } from "./types";

/** Kinds that are headquarters or command posts. */
export const HQ_KINDS: readonly FeatureKind[] = ["army_hq", "corps_hq", "division_hq", "command_post"];

export const isHq = (f: Pick<MapFeature, "kind">) => HQ_KINDS.includes(f.kind);

/** The scene clock's date, `minutes` after it opens, as an ISO date ("1944-06-06"). */
export function campaignDate(c: Pick<TacticalData, "date">, minutes = 0): string {
  const d = new Date(Date.UTC(c.date.year, MONTHS.indexOf(c.date.month), c.date.day, c.date.hour, c.date.minute) + Math.floor(minutes) * 60_000);
  return d.toISOString().slice(0, 10);
}

/** What a feature is, in words, for tooltips and the review legend. */
export const FEATURE_KIND_LABEL: Record<FeatureKind, string> = {
  army_hq: "Army headquarters",
  corps_hq: "Corps headquarters",
  division_hq: "Division headquarters",
  command_post: "Command post",
  airfield: "Airfield",
  port: "Port",
  naval_base: "Naval base",
  army_base: "Army base",
  camp: "Camp",
  depot: "Supply depot",
  rail_yard: "Rail yard",
  radar: "Radar station",
  flak_site: "Flak site",
  bunker: "Bunker",
  field_hospital: "Field hospital",
  pow_camp: "Prisoner-of-war camp",
  town: "Town",
  strongpoint: "Strongpoint",
  landmark: "Landmark"
};

/* ------------------------------------------------------------ schematics */

/** A rectangle in the layout's own frame: metres along the main axis (u) and across it (v), centred on (u, v). */
type Box = [kind: BuildingKind, u: number, v: number, length: number, width: number, name?: string];

/** The width a runway is drawn at when its source gives none (metres). */
export const RUNWAY_WIDTH = 45;

/** The usual main dimension of each kind, in metres, when the source gives none. */
const USUAL_SIZE: Partial<Record<FeatureKind, number>> = {
  airfield: 1500,
  port: 600,
  naval_base: 700,
  army_base: 400,
  camp: 300,
  depot: 300,
  rail_yard: 500,
  radar: 80,
  flak_site: 120,
  field_hospital: 160,
  pow_camp: 250,
  strongpoint: 220,
  bunker: 40
};

function ring(kind: BuildingKind, u: number, v: number, r: number, n = 10): { kind: BuildingKind; pts: [number, number][] } {
  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    pts.push([u + Math.cos(a) * r, v + Math.sin(a) * r]);
  }
  return { kind, pts };
}

const rect = ([kind, u, v, l, w, name]: Box) => ({
  kind,
  name,
  pts: [
    [u - l / 2, v - w / 2],
    [u + l / 2, v - w / 2],
    [u + l / 2, v + w / 2],
    [u - l / 2, v + w / 2]
  ] as [number, number][]
});

/**
 * A standard layout for a kind, in metres: u runs along the main axis, v to
 * its left. Sizes follow common wartime practice (runways 45 m wide, blister
 * hangars about 45 by 30 m, Nissen huts 11 by 5 m, bell tents in lines).
 */
function standardLayout(kind: FeatureKind, L: number): { kind: BuildingKind; name?: string; pts: [number, number][] }[] {
  const out: { kind: BuildingKind; name?: string; pts: [number, number][] }[] = [];
  const box = (b: Box) => out.push(rect(b));
  switch (kind) {
    case "airfield": {
      box(["runway", 0, 0, L, RUNWAY_WIDTH, "Main runway"]);
      box(["runway", L * 0.05, 0, L * 0.62, 40, "Second runway"]);
      // The second runway crosses the first at an angle: rotate it about the centre.
      const second = out[1];
      second.pts = second.pts.map(([u, v]) => [u * Math.cos(1.05) - v * Math.sin(1.05), u * Math.sin(1.05) + v * Math.cos(1.05)]);
      box(["taxiway", 0, -150, L * 0.86, 18, "Perimeter taxiway"]);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) out.push(ring("dispersal", s * (L * 0.43 - i * 55), -205, 16, 8));
      for (let i = 0; i < 3; i++) box(["hangar", -L * 0.12 + i * 70, -255, 45, 30, "Hangar"]);
      box(["control_tower", L * 0.14, -225, 14, 14, "Control tower"]);
      box(["fuel_store", -L * 0.32, -300, 30, 18, "Fuel store"]);
      box(["bomb_store", L * 0.33, -330, 36, 24, "Bomb store"]);
      for (let i = 0; i < 4; i++) box(["hut", -L * 0.05 + i * 22, -320, 11, 5]);
      break;
    }
    case "port":
    case "naval_base": {
      box(["quay", 0, 0, L, 24, "Quay"]);
      for (const u of [-L * 0.3, L * 0.05, L * 0.35]) box(["dock", u, -90, 18, 160, "Jetty"]);
      for (let i = 0; i < 3; i++) box(["warehouse", -L * 0.3 + i * L * 0.28, 50, Math.min(90, L * 0.2), 28, "Warehouse"]);
      for (let i = 0; i < 3; i++) out.push(ring("fuel_tank", L * 0.32 + i * 38, 120, 14, 12));
      if (kind === "naval_base") box(["slipway", -L * 0.45, -40, 25, 90, "Slipway"]);
      break;
    }
    case "army_base":
    case "camp": {
      const hut: BuildingKind = kind === "camp" ? "tent_lines" : "barracks";
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) box([hut, -L * 0.3 + i * L * 0.16, -L * 0.18 + r * 32, L * 0.12, kind === "camp" ? 6 : 10]);
      box(["parade_ground", L * 0.28, -L * 0.1, 70, 50, "Parade ground"]);
      box(["motor_pool", -L * 0.2, L * 0.22, 70, 40, "Motor pool"]);
      box(["workshop", L * 0.12, L * 0.22, 32, 18, "Workshop"]);
      break;
    }
    case "depot": {
      for (let i = 0; i < 3; i++) box(["shed", -L * 0.3 + i * L * 0.3, -L * 0.22, 40, 15, "Shed"]);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) box(["stack", -L * 0.36 + i * L * 0.18, r * 30, 12, 12, "Stack"]);
      box(["rail_siding", 0, L * 0.3, L, 4, "Siding"]);
      break;
    }
    case "rail_yard": {
      for (let i = 0; i < 4; i++) box(["rail_siding", 0, -18 + i * 12, L, 3]);
      box(["station", -L * 0.25, -40, 40, 12, "Station"]);
      box(["warehouse", L * 0.2, -42, 60, 18, "Goods shed"]);
      break;
    }
    case "radar":
      box(["radar_mast", 0, 0, 8, 8, "Radar"]);
      box(["hut", 0, -30, 14, 7]);
      break;
    case "flak_site":
      for (let i = 0; i < 4; i++) out.push(ring("gun_pit", Math.cos((i * Math.PI) / 2) * L * 0.3, Math.sin((i * Math.PI) / 2) * L * 0.3, 7, 8));
      box(["hut", 0, 0, 10, 6, "Command post"]);
      break;
    case "field_hospital":
      for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) box(["hospital_ward", -L * 0.32 + i * L * 0.22, -16 + r * 32, L * 0.16, 8]);
      box(["hut", L * 0.42, 0, 12, 8, "Receiving tent"]);
      break;
    case "pow_camp": {
      const h = L / 2;
      out.push({
        kind: "wire",
        name: "Wire",
        pts: [
          [-h, -h * 0.7],
          [h, -h * 0.7],
          [h, h * 0.7],
          [-h, h * 0.7]
        ]
      });
      for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) box(["hut", -h * 0.6 + i * h * 0.4, -h * 0.25 + r * h * 0.5, h * 0.28, 6]);
      break;
    }
    case "strongpoint":
      for (let i = 0; i < 4; i++) box(["casemate", -L * 0.36 + i * L * 0.24, 0, 16, 12, "Casemate"]);
      for (let i = 0; i < 3; i++) out.push(ring("gun_pit", -L * 0.24 + i * L * 0.24, -40, 6, 8));
      out.push({
        kind: "wire",
        name: "Wire",
        pts: [
          [-L / 2, 25],
          [L / 2, 25],
          [L / 2, -70],
          [-L / 2, -70]
        ]
      });
      break;
    case "bunker":
      box(["casemate", 0, 0, L * 0.5, L * 0.4, "Bunker"]);
      break;
    default:
      break;
  }
  return out;
}

/** Metres east and north of a point, as a position. */
export function offset([lon, lat]: LonLat, east: number, north: number): LonLat {
  return [lon + east / (111_320 * Math.cos((lat * Math.PI) / 180)), lat + north / 110_540];
}

/** Whether a kind has a standard layout (towns, landmarks and HQs are drawn as markers only). */
export function hasLayout(kind: FeatureKind): boolean {
  return USUAL_SIZE[kind] !== undefined;
}

/** A schematic layout's main dimension in metres. */
export function layoutSize(f: Pick<MapFeature, "kind" | "size">): number {
  return f.size ?? USUAL_SIZE[f.kind] ?? 0;
}

/**
 * The buildings to draw for a feature: its period outlines when it has
 * them, otherwise (when `schematic`) the standard layout for its kind,
 * turned to its `bearing` (east–west when absent) and scaled to its `size`.
 */
export function layoutFor(f: MapFeature): Building[] {
  if (f.buildings?.length) return f.buildings;
  if (!f.schematic || !hasLayout(f.kind)) return [];
  const L = layoutSize(f);
  const turned = (at: LonLat, bearing: number) => {
    // Bearing clockwise from north; u points along it, v to its left.
    const b = ((bearing % 360) * Math.PI) / 180;
    const ue = Math.sin(b);
    const un = Math.cos(b);
    return ([u, v]: [number, number]) => offset(at, u * ue - v * un, u * un + v * ue);
  };
  const frame = turned(f.at, f.bearing ?? 90);
  const sourced = f.kind === "airfield" && f.runways?.length ? f.runways : null;
  const rest = standardLayout(f.kind, L)
    // An airfield whose runways are sourced gets those, not the standard two.
    .filter((s) => !(sourced && s.kind === "runway"))
    .map((s) => ({ kind: s.kind, name: s.name, outline: s.pts.map(frame) }));
  if (!sourced) return rest;
  const runways: Building[] = sourced.map((r) => {
    const centre = r.offset ? offset(f.at, r.offset[0], r.offset[1]) : f.at;
    return { kind: "runway", name: `Runway, ${r.note}`, outline: rect(["runway", 0, 0, r.length, r.width ?? RUNWAY_WIDTH]).pts.map(turned(centre, r.heading)) };
  });
  return [...runways, ...rest];
}
