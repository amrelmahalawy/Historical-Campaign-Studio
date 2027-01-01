/*
  What the War room needs to know about one scene before its map is drawn:
  name, opening line, clock, the battle area, and where the site's faction
  pins go. Built on the server for the opening scene and in the browser
  (war-room-map.tsx) for the scenes the shuffle brings in, from the same
  scene data, so both agree.
*/
import { formatClock, projector, type Campaign } from "@/lib/campaigns";
import type { Box } from "./fit";

/** A faction of the site, as the War room pins it on the map. */
export type WarFaction = { id: number; name: string; slug: string; color: string };

export type WarPin = WarFaction & { gx: number; gy: number };

export type SceneMeta = Pick<Campaign, "name" | "towns" | "opening" | "terrain" | "weather"> & {
  /** The catalogue record the scene belongs to (lib/war/catalogue). */
  id: string;
  year: number;
  /** The scene's clock at the start, "6 June 1944, 06:30". */
  clock: string;
  box: Box;
  /** The record's page, for "Explore this battle". */
  battleHref: string;
  /** The site's factions pinned on this map; the battle takes its two sides' names and colours from the first two. */
  pins: WarPin[];
};

export function sceneMeta(recordId: string, c: Campaign, factions: readonly WarFaction[]): SceneMeta {
  const proj = projector(c);
  return {
    id: recordId,
    name: c.name,
    year: c.date.year,
    towns: c.towns,
    opening: c.opening,
    terrain: c.terrain,
    weather: c.weather,
    clock: formatClock(c),
    box: proj.box,
    battleHref: `/battles/${recordId}`,
    pins: factions.slice(0, c.factionPins.length).map((f, i) => {
      const q = proj.project(c.factionPins[i]);
      return { ...f, gx: Number(q.x.toFixed(4)), gy: Number(q.y.toFixed(4)) };
    })
  };
}
