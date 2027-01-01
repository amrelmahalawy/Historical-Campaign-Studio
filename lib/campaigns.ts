/**
 * Map helpers for the battle engine's tactical scenes: projection, fitting,
 * graticule and clock. The scenes themselves (and their types) live in
 * lib/war: each record's scene is its own module in lib/war/scenes, loaded
 * with import() where it is shown (lib/war/load.ts).
 *
 * Map units: every campaign is projected so its battle area is 0.85 units
 * wide, which keeps speeds and ranges in the simulation comparable.
 */
import type { LonLat, TacticalData } from "./war/types";

export type { Armour, Battery, Beach, Entry, ForceId, Infantry, LonLat, Raid, Start, Supply, Town, Train, Vessel } from "./war/types";
/** The battle engine's campaign: a tactical scene's data. */
export type Campaign = TacticalData;

/** The five battlefields the engine has played since before the catalogue, by their engine id. */
export type CampaignId = "normandy" | "alamein" | "kursk" | "ardennes" | "iwojima";

/** The catalogue record whose scene plays each of the five battlefields. */
export const CAMPAIGN_RECORD: Record<CampaignId, string> = {
  normandy: "battle-of-normandy",
  alamein: "western-desert",
  kursk: "kursk-1943",
  ardennes: "siegfried-line",
  iwojima: "volcano-ryukyu"
};

/** The five battlefields by name, for settings that still name one. */
export const CAMPAIGN_LIST: { id: CampaignId; name: string; year: number; operation: string }[] = [
  { id: "normandy", name: "Normandy", year: 1944, operation: "Operation Overlord" },
  { id: "alamein", name: "El Alamein", year: 1942, operation: "Operation Lightfoot" },
  { id: "kursk", name: "Kursk", year: 1943, operation: "Battle of Prokhorovka" },
  { id: "ardennes", name: "Ardennes", year: 1944, operation: "Battle of the Bulge" },
  { id: "iwojima", name: "Iwo Jima", year: 1945, operation: "Operation Detachment" }
];

/* --------------------------------------------------------------- projection */

export type Projector = {
  project(ll: LonLat): { x: number; y: number };
  unproject(x: number, y: number): LonLat;
  /** Battle area in map units. */
  box: { x0: number; x1: number; y0: number; y1: number };
};

export function projector(c: Campaign): Projector {
  const { lon0, lon1, lat0, lat1 } = c.bbox;
  const lonC = (lon0 + lon1) / 2;
  const latC = (lat0 + lat1) / 2;
  const cos = Math.cos((latC * Math.PI) / 180);
  const k = 0.85 / ((lon1 - lon0) * cos);
  const project = ([lon, lat]: LonLat) => ({ x: (lon - lonC) * cos * k, y: (latC - lat) * k });
  const h = ((lat1 - lat0) * k) / 2;
  return {
    project,
    unproject: (x, y) => [x / (cos * k) + lonC, latC - y / k],
    box: { x0: -0.425, x1: 0.425, y0: -h, y1: h }
  };
}

export type Fit = { s: number; tx: number; ty: number };

/** Scale and offset so the battle area fills the open part of the hero. */
export function fitTo(p: Projector, W: number, H: number): Fit {
  const wide = W >= 1024;
  const left = wide ? Math.max(0, (W - 1280) / 2) + 32 + 544 + 40 : 12;
  const right = W - (wide ? 28 : 12);
  const top = wide ? 20 : 12;
  const bottom = H - (wide ? 20 : 12);
  const { x0, x1, y0, y1 } = p.box;
  const s = Math.min((right - left) / (x1 - x0), (bottom - top) / (y1 - y0));
  return { s, tx: (left + right) / 2 - ((x0 + x1) / 2) * s, ty: (top + bottom) / 2 - ((y0 + y1) / 2) * s };
}

/** Graticule step (degrees) that gives a handful of lines across the view. */
export function graticuleStep(c: Campaign) {
  const span = (c.bbox.lon1 - c.bbox.lon0) * 3;
  for (const step of [1, 0.5, 0.25, 1 / 6, 0.1, 1 / 12, 0.05, 1 / 30, 0.02, 1 / 60, 0.01, 1 / 120])
    if (span / step >= 6) return step;
  return 1 / 240;
}

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** The campaign clock, `minutes` after it opens: "6 June 1944, 06:30". */
export function formatClock(c: Campaign, minutes = 0) {
  const d = new Date(Date.UTC(c.date.year, MONTHS.indexOf(c.date.month), c.date.day, c.date.hour, c.date.minute) + Math.floor(minutes) * 60_000);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${hh}:${mm}`;
}

/** A position the way a period map margin gives it. Small maps get tenths of a minute. */
export function formatLonLat([lon, lat]: LonLat, fine = false) {
  return `${formatDeg(lat, "lat", fine)} ${formatDeg(lon, "lon", fine)}`;
}

export function formatDeg(v: number, axis: "lat" | "lon", fine = false) {
  const a = Math.abs(v);
  let d = Math.floor(a);
  const unit = fine ? 10 : 1;
  let m = Math.round((a - d) * 60 * unit) / unit;
  if (m >= 60) {
    d += 1;
    m = 0;
  }
  const mm = fine ? m.toFixed(1).padStart(4, "0") : String(m).padStart(2, "0");
  const h = axis === "lat" ? (v >= 0 ? "N" : "S") : v >= 0 ? "E" : "W";
  return `${d}°${mm}′${h}`;
}
