/**
 * Historical features (HQs, installations, towns) on any scene's map
 * (spec §6, "Installations in detail"). Pure helpers shared by Tasks 8, 8b
 * and 8c; the data and the drawing come with those tasks.
 */
import { endOf, startOf } from "./dates";
import type { FeatureKind, LonLat, MapFeature, Region } from "./types";

/** Kinds that are places with buildings: each needs a layout, from a period source or schematic. */
export const INSTALLATIONS: readonly FeatureKind[] = ["airfield", "port", "naval_base", "army_base", "camp", "depot", "rail_yard", "radar", "flak_site", "field_hospital", "pow_camp"];

/** How far a building may sit from its feature's position. */
export const MAX_BUILDING_KM = 5;

/** The features in place on `isoDate` (inclusive `from`/`to`; absent means the whole record). */
export function activeAt<T extends Pick<MapFeature, "from" | "to">>(features: readonly T[], isoDate: string): T[] {
  const day = startOf(isoDate);
  return features.filter((f) => (!f.from || startOf(f.from) <= day) && (!f.to || day <= endOf(f.to)));
}

/** Whether a point lies in a region; lon1 may run past 180 for areas across the date line. */
export function inRegion([lon, lat]: LonLat, r: Region): boolean {
  const x = lon < r.lon0 ? lon + 360 : lon;
  return x >= r.lon0 && x <= r.lon1 && lat >= r.lat0 && lat <= r.lat1;
}

/** Great-circle distance in km. */
export function km([lon1, lat1]: LonLat, [lon2, lat2]: LonLat): number {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** What is wrong with a feature, in words; empty when nothing is. */
export function validateFeature(f: MapFeature, region: Region): string[] {
  const problems: string[] = [];
  const name = `${f.id} (${f.name})`;
  if (!f.source || f.source.trim().length < 10) problems.push(`${name}: no source (at least 10 characters)`);
  if (!inRegion(f.at, region)) problems.push(`${name}: position outside the record's region`);
  for (const b of f.buildings ?? [])
    for (const v of b.outline)
      if (km(v, f.at) > MAX_BUILDING_KM) {
        problems.push(`${name}: a ${b.kind} vertex lies more than ${MAX_BUILDING_KM} km from the feature`);
        break;
      }
  if (f.from && f.to && startOf(f.from) > endOf(f.to)) problems.push(`${name}: from is later than to`);
  if (INSTALLATIONS.includes(f.kind) && !f.schematic && !f.buildings?.length) problems.push(`${name}: an installation needs buildings or schematic: true`);
  return problems;
}
