/*
  The Gabon ground of September–November 1940, cut by hand from the colony
  outlines in k-west-africa-ground.ts. Approximate, some 30–80 km: the
  sources name the places each side held, not a line.
*/
import type { LonLat } from "../../types";
import { ring, rev } from "./h-shapes";
import * as G from "./k-west-africa-ground";

const at = (r: LonLat[], x: number, y: number) => {
  const i = r.findIndex((p) => p[0] === x && p[1] === y);
  if (i < 0) throw new Error(`no point ${x},${y} in the ring`);
  return i;
};
/** The stretch of a ring from one of its points to another, in the ring's own direction. */
const stretch = (r: LonLat[], a: LonLat, b: LonLat): LonLat[] => {
  const i = at(r, a[0], a[1]);
  const j = at(r, b[0], b[1]);
  return i <= j ? r.slice(i, j + 1) : [...r.slice(i), ...r.slice(0, j + 1)];
};

const gabon = G.GABON[0];
const free = G.NIGERIA_AND_FREE_FRENCH[0];
const all = G.WITH_GABON[0];

const SPANISH_GUINEA_SE: LonLat = [11.33, 1];
const SPANISH_GUINEA_NE: LonLat = [11.33, 2.17];
const NORTH_EAST: LonLat = [13.19, 1.28];

/** The north round Bitam and Oyem (Woleu-Ntem) with the Free French from early September. */
const NORTH_LINE: LonLat[] = [NORTH_EAST, [12.6, 1.12], [12.0, 1.18], SPANISH_GUINEA_SE];
export const VICHY_SEPTEMBER = ring(stretch(gabon, NORTH_EAST, SPANISH_GUINEA_SE), rev(NORTH_LINE));
export const FREE_SEPTEMBER = ring(stretch(free, SPANISH_GUINEA_NE, NORTH_EAST), NORTH_LINE);

/** The coast strip still with Vichy at the end of October: Libreville, Port Gentil, Lambaréné and Njolé. */
const COAST_S: LonLat = [9.35, -1.33];
const COAST_N: LonLat = [9.59, 1.03];
const OCTOBER_LINE: LonLat[] = [COAST_N, [10.1, 0.75], [10.7, 0.4], [11.05, 0.0], [10.95, -0.45], [10.5, -1.0], [9.8, -1.25], COAST_S];
export const VICHY_OCTOBER = ring(stretch(all, COAST_S, COAST_N), OCTOBER_LINE);
export const FREE_OCTOBER = ring(stretch(all, COAST_N, COAST_S), rev(OCTOBER_LINE));

/** After Lambaréné: the coast from Port Gentil to Libreville. */
const NOVEMBER_LINE: LonLat[] = [COAST_N, [9.95, 0.72], [10.2, 0.35], [10.1, -0.1], [9.75, -0.6], [9.45, -1.05], COAST_S];
export const VICHY_NOVEMBER = ring(stretch(all, COAST_S, COAST_N), NOVEMBER_LINE);
export const FREE_NOVEMBER = ring(stretch(all, COAST_N, COAST_S), rev(NOVEMBER_LINE));
