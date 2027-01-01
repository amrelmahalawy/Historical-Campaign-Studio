/*
  Madagascar, May–November 1942: the ground each side held, drawn by hand
  through the places and dates of Kirby, vol. II, map 7 (facing p. 142).
  The rings run out over the sea (the map clips them to the land) and keep
  clear of the Comoros. Approximate, some 30–60 km: the sources name the
  places taken along the roads, not a line.
*/
import type { LonLat } from "../../types";
import { ring, rev } from "./h-shapes";

/* Points at sea round the island, clockwise from the north-west. */
const NW: LonLat = [48.2, -12.45];
const NE: LonLat = [50.4, -12.6];
const NORTH: LonLat[] = [NW, [48.7, -11.75], [49.9, -11.75], NE];

/** Diego Suarez, its bay and airfield: the ground of the May landing. */
const DIEGO: LonLat[] = [NW, [48.85, -12.56], [49.3, -12.5], NE];
/** The 7th South African Brigade's limit: Maromandia to Antalaha. */
const MW: LonLat = [47.3, -14.35];
const ME: LonLat = [51.0, -15.05];
const MAROMANDIA: LonLat[] = [MW, [48.1, -14.3], [49.0, -14.5], [49.9, -14.95], ME];
/** The corridor Majunga – Tananarive – Tamatave – Brickaville. */
const CW: LonLat = [46.9, -15.1];
const CNE: LonLat = [50.0, -17.75];
const CORRIDOR_N: LonLat[] = [CW, [47.0, -15.95], [47.2, -17.4], [47.8, -18.35], [48.7, -18.25], [49.2, -17.85], CNE];
const CSW: LonLat = [45.6, -15.55];
const CSE: LonLat = [49.7, -19.3];
const CORRIDOR_S: LonLat[] = [CSW, [46.15, -16.1], [46.5, -17.4], [46.9, -18.75], [47.5, -19.25], [48.6, -19.15], CSE];

const WEST_UPPER: LonLat[] = [MW, CW];
const WEST_LOWER: LonLat[] = [CSW, [43.9, -15.9], [43.4, -17.6], [43.3, -19.4], [42.7, -21.4], [42.7, -22.9]];
const SOUTH: LonLat[] = [[42.9, -24.3], [43.6, -25.3], [45.2, -25.9], [46.4, -25.7]];
const EAST_LOWER: LonLat[] = [[47.6, -24.6], [48.3, -22.6], [49.0, -20.8], CSE];
const EAST_UPPER: LonLat[] = [CNE, [51.0, -16.4], ME];
const EAST_NORTH: LonLat[] = [ME, [50.7, -13.6], NE];
const WEST_NORTH: LonLat[] = [MW, [47.6, -13.5], NW];

export const ISLAND: LonLat[] = ring(NORTH, rev(EAST_NORTH), rev(EAST_UPPER), [CSE], rev(EAST_LOWER), rev(SOUTH), rev(WEST_LOWER), [CW], rev(WEST_UPPER), WEST_NORTH);

export const NORTH_TIP: LonLat[] = ring(NORTH, rev(DIEGO));
export const SOUTH_OF_DIEGO: LonLat[] = ring(DIEGO, rev(EAST_NORTH), rev(EAST_UPPER), [CSE], rev(EAST_LOWER), rev(SOUTH), rev(WEST_LOWER), [CW], rev(WEST_UPPER), WEST_NORTH);

/** 23 September: the north, the corridor, and the two parts still with Vichy. */
export const NORTH_SEPTEMBER: LonLat[] = ring(NORTH, rev(EAST_NORTH), rev(MAROMANDIA), WEST_NORTH);
export const CORRIDOR: LonLat[] = ring(CORRIDOR_N, rev(CORRIDOR_S));
export const VICHY_BETWEEN: LonLat[] = ring(MAROMANDIA, rev(EAST_UPPER), rev(CORRIDOR_N), rev(WEST_UPPER));
export const VICHY_SOUTH: LonLat[] = ring(CORRIDOR_S, rev(EAST_LOWER), rev(SOUTH), rev(WEST_LOWER));

/** 29 October: all north of Fianarantsoa, with the far south from Tulear and Fort Dauphin. */
const FIANAR: LonLat[] = [[42.7, -21.4], [44.6, -21.5], [46.2, -21.4], [46.95, -21.65], [47.5, -21.5], [48.3, -21.4], [48.75, -21.55]];
const FAR_SOUTH: LonLat[] = [[42.7, -22.9], [43.8, -23.0], [45.2, -23.9], [46.6, -24.3], [47.6, -24.6]];
export const NORTH_OCTOBER: LonLat[] = ring(NORTH, rev(EAST_NORTH), rev(EAST_UPPER), [CSE, [49.0, -20.8]], rev(FIANAR), [[43.3, -19.4], [43.4, -17.6], [43.9, -15.9], CSW, CW], rev(WEST_UPPER), WEST_NORTH);
export const VICHY_OCTOBER: LonLat[] = ring(FIANAR, [[48.3, -22.6]], rev(FAR_SOUTH));
export const SOUTH_OCTOBER: LonLat[] = ring(FAR_SOUTH, rev(SOUTH));
