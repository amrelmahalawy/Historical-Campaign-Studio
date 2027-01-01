/**
 * The Slovak–Hungarian War map (20.3–22.8°E, 48.4–49.3°N): all land. Hungary,
 * Ukraine and Slovakia merged from Natural Earth 1:50m (public domain, via the world-atlas package), simplified to about
 * 1 km, then cut by lines drawn by hand (approximate, about 5–10 km):
 * - the Slovak–Hungarian border of the First Vienna Award (2 November 1938),
 *   north of Rožňava and Košice, then south of Trebišov, Michalovce and
 *   Pavlovce nad Uhom, which stayed Slovak, then the old Slovak–Ruthenian
 *   border north to Poland (from Natural Earth);
 * - the border of 4 April 1939, which gave Hungary a strip around Sobrance
 *   and Stakčín: 1,056 km² by Janek (Prague Papers 2/2015, p. 100), 1,697 km²
 *   by Wikipedia; drawn here at about 1,300 km².
 */
import type { LonLat } from "../../types";

export const SK_LAND: LonLat[][] = [
  [[22.8,49.3],[22.8,48.4],[20.3,48.4],[20.3,49.3]],
];

/** Slovakia, 23 March 1939. */
export const SLOVAKIA_MARCH_1939: LonLat[] = [[22.539,49.079],[22.538,49.072],[22.524,49.031],[22.39,48.874],[22.297,48.685],[22.1,48.585],[22,48.585],[21.88,48.6],[21.75,48.56],[21.65,48.58],[21.55,48.66],[21.42,48.74],[21.25,48.8],[21,48.8],[20.7,48.72],[20.4,48.73],[20.3,48.737],[20.3,49.3],[21.969,49.3],[22.02,49.209],[22.473,49.081]];

/** Hungary (with the Vienna Award ground and Carpatho-Ukraine), 23 March 1939. */
export const HUNGARY_MARCH_1939: LonLat[] = [[20.3,48.737],[20.4,48.73],[20.7,48.72],[21,48.8],[21.25,48.8],[21.42,48.74],[21.55,48.66],[21.65,48.58],[21.75,48.56],[21.88,48.6],[22,48.585],[22.1,48.585],[22.297,48.685],[22.39,48.874],[22.524,49.031],[22.538,49.072],[22.539,49.079],[22.581,49.077],[22.8,49.022],[22.8,49.112],[22.707,49.171],[22.704,49.192],[22.731,49.3],[22.8,49.3],[22.8,48.4],[20.3,48.4]];

/** Slovakia after the strip was given up. */
export const SLOVAKIA_APRIL_1939: LonLat[] = [[22.2,49.158],[22.2,49.08],[22.18,48.96],[22.08,48.92],[22.02,48.82],[21.97,48.72],[22,48.585],[21.88,48.6],[21.75,48.56],[21.65,48.58],[21.55,48.66],[21.42,48.74],[21.25,48.8],[21,48.8],[20.7,48.72],[20.4,48.73],[20.3,48.737],[20.3,49.3],[21.969,49.3],[22.02,49.209]];

/** Hungary with the strip. */
export const HUNGARY_APRIL_1939: LonLat[] = [[20.3,48.737],[20.4,48.73],[20.7,48.72],[21,48.8],[21.25,48.8],[21.42,48.74],[21.55,48.66],[21.65,48.58],[21.75,48.56],[21.88,48.6],[22,48.585],[21.97,48.72],[22.02,48.82],[22.08,48.92],[22.18,48.96],[22.2,49.08],[22.2,49.158],[22.473,49.081],[22.581,49.077],[22.8,49.022],[22.8,49.112],[22.707,49.171],[22.704,49.192],[22.731,49.3],[22.8,49.3],[22.8,48.4],[20.3,48.4]];
