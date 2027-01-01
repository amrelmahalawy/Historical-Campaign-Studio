/*
  The Eastern Front, 22 June 1941 – 8 May 1945 (spec §11, "Operational";
  plan Task 8b): the ground each side held at ten dated phases, the
  operations that opened them, the army-group HQs, the partisans of Belarus
  and the civilians.

  Fronts are traced by hand from the official maps named in each phase's
  `source`, generalised to about 25 km: a line drawn on a map of the whole
  front, not a staff map. Each force's ground is a ring or two; where a ring
  runs over the sea or a lake it is invisible, because the renderer clips
  the fills to the land. A pocket (Oranienbaum, Sevastopol, Budapest,
  Courland) is a ring of its own, listed for the side inside it and for the
  side around it, so it is a hole in the surrounding ground (even-odd fill).

  What the map leaves out: the Axis ground is drawn east of 10°E and north
  of the Danube and 44°N, so Scandinavia, the Balkans and Italy are not
  shaded; the far north beyond the 1940 border, from the Litsa by Salla to
  Kestenga, was the German sector (the Army of Norway, then of Lapland, then
  the 20th Mountain Army) and is drawn with the Axis ground: Ziemke 1959,
  pp. 168–170 and 228 (Kestenga under German command from 3 July 1942; the
  Finnish III Corps held it before that under the Army of Norway, shown
  German throughout as a simplification); from February 1944 Ukhta as well
  (p. 273). Petsamo itself, Finnish territory, stays with Finland's ground.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import { EASTERN_CITIES, EASTERN_LABELS, EASTERN_LAND, EASTERN_RIVERS } from "./geo/eastern-europe";

/** Joins line pieces into one ring, dropping a point repeated where two pieces meet. */
function ring(...parts: LonLat[][]): LonLat[] {
  const out: LonLat[] = [];
  for (const part of parts)
    for (const p of part) {
      const last = out[out.length - 1];
      if (!last || last[0] !== p[0] || last[1] !== p[1]) out.push(p);
    }
  return out;
}

/* --------------------------------------------------------------- pieces */

// Finland's border of March 1940 (Treaty of Moscow), Barents Sea to the Gulf of Finland.
const FIN_1940: LonLat[] = [[32.0, 69.7], [31.4, 69.25], [30.3, 68.95], [29.0, 68.4], [28.7, 67.6], [29.0, 66.85], [29.6, 66.4], [29.9, 65.7], [29.8, 64.9], [30.5, 64.25], [30.0, 63.7], [31.2, 63.15], [31.6, 62.9], [30.9, 62.3], [30.0, 61.85], [29.4, 61.35], [28.6, 60.95], [27.75, 60.5]];
// The same border after the armistice of September 1944: Petsamo to the Soviet Union.
const FIN_1944: LonLat[] = [[28.93, 69.05], [28.45, 68.55], ...FIN_1940.slice(4)];
// Finland's own coasts and its borders with Sweden and Norway, from the Gulf of Finland round to the north.
const FIN_WEST: LonLat[] = [[27.3, 60.2], [24.0, 59.95], [19.3, 59.85], [19.3, 60.6], [20.5, 63.0], [21.0, 63.6], [23.0, 65.3], [24.15, 65.8], [23.65, 66.55], [23.9, 67.35], [23.45, 68.0], [22.4, 68.45], [20.6, 69.05], [21.25, 69.3], [22.4, 68.72], [23.9, 68.83], [24.9, 68.6], [25.8, 69.0], [25.85, 69.5], [26.9, 69.95], [28.4, 69.55]];
const PETSAMO: LonLat[] = [[28.93, 69.05], [29.5, 69.4], [30.1, 69.75], [30.9, 69.85]];

// The Finnish and German front in Karelia and the far north, autumn 1941 to June 1944: Litsa, Kestenga, Maselskaya, the Svir.
const FIN_FRONT: LonLat[] = [[32.2, 69.75], [32.0, 69.45], [31.2, 68.6], [30.6, 67.5], [30.55, 66.95], [31.0, 66.4], [31.55, 65.95], [31.3, 65.65], [31.0, 65.3], [31.1, 64.9], [32.3, 64.3], [32.7, 63.8], [34.0, 63.2], [34.45, 62.9], [34.85, 62.82], [35.3, 62.2], [35.6, 61.4], [35.35, 60.98], [34.2, 60.85], [33.55, 60.75], [32.95, 60.6]];
// The German sector of the far north (Army of Norway, then of Lapland, then the 20th Mountain Army): beyond the 1940 border from the Litsa by Salla to Kestenga, to the boundary north of Ukhta (Ziemke 1959, pp. 168–170, 228); from February 1944 Ukhta as well (p. 273).
const GER_NORTH_41 = ring(FIN_FRONT.slice(0, 8), [...FIN_1940.slice(0, 8)].reverse());
const GER_NORTH_44 = ring(FIN_FRONT.slice(0, 10), [...FIN_1940.slice(0, 9)].reverse());
// Across Lake Ladoga (water: drawn nowhere).
const LADOGA: LonLat[] = [[32.2, 60.6], [31.3, 60.45]];
// The Karelian Isthmus at the old border, September 1941 to June 1944.
const ISTHMUS_41: LonLat[] = [[30.74, 60.42], [30.4, 60.3], [29.98, 60.15]];
// The Isthmus on 22 June 1944, after the fall of Vyborg.
const ISTHMUS_44: LonLat[] = [[31.3, 60.6], [30.42, 60.7], [29.8, 60.95], [29.2, 60.85], [28.85, 60.75], [28.6, 60.6], [28.3, 60.25]];

// Leningrad's southern front, Uritsk to the Neva, and across the lake to Lipka (the blockade, Sept 1941 – Jan 1943).
const LEN_SOUTH_41: LonLat[] = [[29.9, 60.02], [30.15, 59.84], [30.33, 59.77], [30.6, 59.73], [30.98, 59.88], [31.08, 60.02], [31.25, 60.02]];
// The same after Operation Iskra (18 January 1943): a land corridor along the lake shore.
const LEN_SOUTH_43: LonLat[] = [[29.9, 60.02], [30.15, 59.84], [30.33, 59.77], [30.6, 59.73], [30.98, 59.84], [31.15, 59.86], [31.45, 59.86]];
const ORANIENBAUM: LonLat[] = [[29.05, 59.98], [29.8, 59.97], [29.85, 59.86], [29.55, 59.76], [29.2, 59.8], [29.0, 59.9]];

// The Axis rear: the Black Sea coast, the Danube and 44°N, 10°E, the Danish straits and the Baltic.
const AXIS_REAR: LonLat[] = [[29.6, 44.3], [28.6, 43.75], [27.3, 44.12], [25.0, 43.65], [22.88, 43.9], [22.6, 44.15], [10, 44.15], [10, 57.8], [11.5, 56.8], [12.65, 56.05], [12.75, 55.5], [14.0, 55.1], [18.5, 55.15]];
const AXIS_REAR_WEST: LonLat[] = AXIS_REAR.slice(6);
// North through the Baltic and the Gulf of Finland to Leningrad (water), while the Baltic states are held.
const BALTIC_41: LonLat[] = [[20.3, 56.0], [20.4, 57.5], [21.2, 58.6], [22.2, 59.3], [24.0, 59.75], [26.5, 59.8], [27.8, 59.9], [29.0, 60.03]];
const BALTIC_44: LonLat[] = [[20.3, 56.0], [20.4, 57.5], [21.2, 58.6], [22.2, 59.3], [24.0, 59.75], [26.5, 59.75], [27.9, 59.6]];
// The Soviet coast of the Gulf and the Baltic, west of the Baltic states.
const SOVIET_BALTIC: LonLat[] = [[27.3, 60.2], [24.0, 59.85], [22.5, 59.55], [21.0, 58.8], [20.6, 57.5], [20.5, 56.2]];

// The Soviet rear: the Black Sea, the Turkish and Iranian borders, the map's east edge and top.
const SOVIET_REAR: LonLat[] = [[40.5, 42.3], [41.55, 41.55], [42.5, 41.45], [43.45, 41.15], [43.7, 40.7], [43.75, 40.0], [60, 40], [60, 70]];
// Round Bulgaria (in the war on the Soviet side from September 1944) to the Black Sea.
const BULGARIA: LonLat[] = [[22.4, 44.15], [22.4, 43.4], [22.6, 42.3], [23.0, 41.4], [25.0, 41.35], [26.2, 41.7], [28.0, 41.95], [29.0, 42.0], [35.0, 43.0]];
// The Sea of Azov and the Kerch Strait, with Crimea in Axis hands.
const AZOV: LonLat[] = [[38.6, 47.0], [37.0, 45.75], [36.62, 45.35], [36.6, 45.0]];

const SEVASTOPOL_41: LonLat[] = [[33.45, 44.75], [33.7, 44.72], [33.8, 44.58], [33.75, 44.45], [33.65, 44.4], [33.4, 44.48], [33.35, 44.6]];
const SEVASTOPOL_42: LonLat[] = [[33.5, 44.7], [33.65, 44.67], [33.7, 44.55], [33.6, 44.47], [33.4, 44.5], [33.35, 44.6]];
const COURLAND: LonLat[] = [[23.35, 57.05], [23.1, 56.9], [22.8, 56.62], [22.2, 56.45], [21.6, 56.38], [21.05, 56.3], [20.75, 56.5], [20.85, 57.3], [21.6, 57.75], [22.3, 57.85], [22.9, 57.55]];
const BUDAPEST: LonLat[] = [[18.95, 47.58], [19.2, 47.58], [19.25, 47.45], [19.1, 47.38], [18.9, 47.45]];
const VISTULA_DELTA: LonLat[] = [[18.45, 54.82], [18.8, 54.62], [18.95, 54.35], [19.35, 54.25], [19.9, 54.45], [19.6, 54.6], [18.9, 54.75], [18.5, 54.95]];

/* ---------------------------------------------------------- main lines */

// Each main line runs north to south; the Axis holds the ground to its west.

const MAIN_1941_06: LonLat[] = [[21.07, 55.9], [21.6, 55.65], [22.0, 55.1], [22.65, 54.95], [22.8, 54.37], [22.3, 53.9], [21.85, 53.45], [21.9, 53.05], [22.05, 52.7], [22.9, 52.35], [23.65, 52.08], [23.65, 51.55], [24.1, 50.85], [24.2, 50.4], [23.5, 50.25], [22.75, 49.8], [22.3, 49.55], [22.7, 49.1], [23.4, 48.45], [24.6, 47.95], [25.3, 47.95], [26.6, 48.25], [27.0, 48.15], [27.8, 47.3], [28.2, 46.5], [28.15, 45.5], [28.8, 45.3], [29.7, 45.2]];

const MAIN_1941_12: LonLat[] = [[31.35, 59.97], [31.2, 59.75], [31.7, 59.45], [32.0, 59.45], [32.6, 59.75], [33.3, 59.8], [33.65, 59.68], [33.5, 59.35], [33.0, 59.1], [31.95, 59.1], [31.6, 58.85], [31.4, 58.55], [31.3, 58.3], [31.6, 58.05], [31.8, 57.9], [32.9, 57.6], [33.1, 57.15], [33.5, 56.85], [34.5, 56.75], [35.5, 56.95], [36.2, 56.85], [36.9, 56.6], [37.5, 56.3], [37.38, 55.98], [37.15, 55.95], [36.85, 55.75], [36.75, 55.42], [36.85, 55.1], [37.18, 54.75], [37.07, 54.5], [37.35, 54.25], [37.6, 54.05], [38.0, 54.3], [38.35, 54.45], [38.9, 54.2], [38.6, 53.6], [38.15, 53.15], [38.5, 52.6], [38.0, 52.3], [37.5, 51.9], [37.1, 51.5], [36.7, 51.0], [36.8, 50.4], [37.0, 49.9], [37.4, 49.25], [38.0, 48.7], [38.6, 48.25], [38.95, 47.8], [38.85, 47.25]];

// Lake Ladoga to Novosil, June 1942 to February 1943: the Volkhov, Demyansk, the Rzhev salient, the Orel bulge.
const NORTH_1942: LonLat[] = [[31.35, 59.97], [31.2, 59.75], [31.7, 59.42], [32.05, 59.45], [31.95, 59.1], [31.7, 58.85], [31.4, 58.55], [31.3, 58.3], [31.55, 58.05], [31.9, 57.95], [32.6, 58.0], [33.2, 57.7], [32.8, 57.3], [32.2, 57.4], [31.7, 57.2]];
const RZHEV_TO_NOVOSIL: LonLat[] = [[31.1, 55.9], [31.6, 55.5], [32.4, 55.75], [32.7, 56.2], [33.4, 56.6], [34.3, 56.45], [34.85, 56.15], [35.05, 55.7], [35.25, 55.25], [34.9, 54.8], [34.5, 54.3], [34.6, 53.85], [35.3, 53.9], [35.95, 53.55], [36.5, 53.3], [37.0, 52.95]];

const MAIN_1942_06: LonLat[] = [...NORTH_1942, [31.4, 56.8], [30.9, 56.4], ...RZHEV_TO_NOVOSIL, [37.4, 52.4], [37.1, 51.9], [36.6, 51.6], [36.5, 51.2], [36.75, 50.6], [37.0, 50.25], [37.6, 49.7], [37.4, 49.25], [38.0, 48.95], [38.45, 48.6], [38.6, 48.1], [38.95, 47.75], [38.85, 47.25]];

const MAIN_1942_11: LonLat[] = [...NORTH_1942, [31.4, 56.8], [30.9, 56.4], ...RZHEV_TO_NOVOSIL, [37.4, 52.45], [38.0, 52.15], [38.7, 51.9], [39.15, 51.75], [39.3, 51.3], [39.5, 51.0], [40.1, 50.45], [40.5, 50.2], [41.1, 49.8], [41.7, 49.62], [42.5, 49.55], [42.75, 49.45], [43.06, 49.25], [43.5, 49.15], [44.2, 48.95], [44.55, 48.82], [44.55, 48.7], [44.5, 48.55], [44.2, 48.4], [44.0, 48.2], [44.4, 47.9], [44.3, 47.4], [44.9, 46.6], [44.4, 46.0], [45.0, 44.8], [44.9, 43.85], [44.6, 43.5], [44.55, 43.1], [43.6, 43.4], [42.5, 43.35], [41.9, 43.3], [40.8, 43.6], [40.0, 44.05], [39.3, 44.4], [38.6, 44.75], [37.85, 44.7], [37.7, 44.6]];

const MAIN_1943_02: LonLat[] = [[31.5, 59.7], ...NORTH_1942.slice(2), [31.2, 56.7], [30.3, 56.4], [30.4, 56.1], ...RZHEV_TO_NOVOSIL, [37.5, 52.45], [37.4, 52.0], [37.1, 51.6], [37.6, 51.3], [37.9, 50.75], [38.1, 50.2], [38.0, 49.7], [38.6, 49.2], [38.5, 48.9], [39.4, 48.65], [40.2, 48.35], [40.6, 47.8], [40.3, 47.45], [39.8, 47.1], [39.0, 46.6], [39.6, 46.0], [39.4, 45.3], [39.1, 45.05], [39.15, 44.6], [38.4, 44.75], [37.82, 44.72], [37.7, 44.6]];

const MAIN_1943_07: LonLat[] = [[31.5, 59.7], [31.7, 59.42], [32.05, 59.45], [31.95, 59.1], [31.7, 58.85], [31.4, 58.55], [31.3, 58.3], [31.5, 58.0], [31.35, 57.6], [31.6, 57.15], [31.2, 56.7], [30.3, 56.4], [30.4, 56.1], [31.1, 55.75], [31.6, 55.4], [32.4, 55.2], [33.4, 54.65], [34.05, 54.45], [34.35, 54.1], [34.7, 53.75], [35.4, 53.75], [36.0, 53.6], [36.55, 53.35], [37.05, 52.97], [36.5, 52.4], [35.5, 52.25], [34.6, 52.15], [34.3, 51.6], [34.9, 51.1], [35.8, 50.75], [36.6, 50.62], [36.95, 50.3], [36.75, 49.85], [37.3, 49.2], [38.4, 48.9], [39.3, 48.55], [39.5, 48.4], [39.0, 48.0], [38.95, 47.75], [38.85, 47.25]];
// The Sea of Azov to the Kuban bridgehead's Blue Line and Novorossiysk.
const BLUE_LINE: LonLat[] = [[38.4, 46.9], [37.9, 46.2], [37.45, 45.6], [37.65, 45.35], [37.95, 45.15], [38.0, 44.95], [37.82, 44.72], [37.7, 44.6]];

const MAIN_1944_06: LonLat[] = [[28.0, 59.5], [27.95, 59.35], [27.75, 59.0], [27.55, 58.6], [27.9, 58.0], [28.6, 57.8], [28.7, 57.35], [28.9, 57.0], [29.4, 56.4], [29.0, 55.75], [29.8, 55.5], [30.4, 55.3], [30.6, 55.0], [30.9, 54.6], [31.0, 54.2], [30.75, 53.9], [30.5, 53.5], [30.0, 53.1], [29.9, 52.85], [29.3, 52.55], [29.2, 52.1], [28.0, 52.0], [26.5, 51.8], [25.1, 51.3], [25.2, 50.7], [25.2, 50.1], [25.45, 49.65], [25.0, 49.0], [25.0, 48.55], [24.85, 47.8], [26.0, 47.55], [27.0, 47.25], [27.55, 47.3], [27.9, 47.25], [28.6, 47.1], [29.17, 47.25], [29.6, 46.85], [30.0, 46.5], [30.25, 46.15]];

const MAIN_1945_01: LonLat[] = [[21.3, 55.3], [21.9, 55.1], [22.6, 54.8], [22.4, 54.35], [22.8, 53.95], [22.2, 53.5], [21.4, 53.0], [21.05, 52.55], [21.05, 52.25], [21.35, 51.95], [21.2, 51.7], [21.7, 51.5], [21.75, 51.2], [21.85, 50.9], [21.0, 50.75], [21.0, 50.3], [21.5, 50.05], [21.45, 49.75], [21.4, 49.4], [21.9, 48.95], [21.5, 48.6], [20.5, 48.25], [19.5, 48.2], [18.9, 48.1], [18.75, 47.8], [18.6, 47.5], [18.42, 47.2], [18.3, 46.95], [17.9, 46.85], [17.3, 46.7], [17.0, 46.4], [17.4, 45.9], [18.7, 45.55], [19.0, 45.25], [19.35, 44.8], [19.3, 44.15]];

// 8 May 1945: the Soviet line from the Baltic down the Elbe and the Mulde; Army Group Center's last ground in Bohemia and Austria.
const ELBE_1945: LonLat[] = [[11.45, 54.05], [11.65, 53.7], [11.3, 53.3], [11.3, 53.12], [11.75, 52.95], [12.0, 52.55], [11.75, 52.15], [12.2, 51.85], [12.7, 51.45], [12.75, 50.9], [12.7, 50.6]];
const BOHEMIA_EAST: LonLat[] = [[13.5, 50.7], [14.6, 50.9], [15.8, 50.75], [16.8, 50.35], [17.2, 49.75], [16.5, 49.45], [16.2, 48.9], [15.6, 48.3], [15.1, 47.75], [15.5, 47.1], [15.0, 46.6]];
const BOHEMIA_WEST: LonLat[] = [[14.0, 46.55], [13.2, 47.05], [14.0, 47.55], [14.5, 47.9], [14.47, 48.22], [14.29, 48.31], [14.47, 48.97], [13.38, 49.75], [12.87, 50.23], [12.6, 50.4]];
// Hungary's southern border to the Danube's Iron Gates, May 1945.
const HUNGARY_SOUTH: LonLat[] = [[16.5, 46.45], [17.3, 45.95], [18.8, 45.9], [20.3, 46.15], [21.0, 45.35], [22.4, 44.6]];
const SOVIET_BALTIC_1945: LonLat[] = [...SOVIET_BALTIC, [18.5, 55.15], [16.0, 54.8], [13.5, 54.8], [12.0, 54.4]];

/* -------------------------------------------------------------- phases */

const SOVIET_TOP: LonLat[] = [[32.2, 70]];
// From the Karelian Isthmus across the Gulf of Finland (water) to Narva, after the blockade was lifted in January 1944.
const GULF_1944: LonLat[] = [[29.6, 60.05], [29.0, 59.95], [28.6, 59.85], [28.3, 59.75]];
const PETSAMO_SOVIET: LonLat[] = [[30.2, 70], [30.1, 69.75], [29.3, 69.3]];

const Z_B = "Ziemke and Bauer, Moscow to Stalingrad: Decision in the East (CMH 1987)";
const Z = "Ziemke, Stalingrad to Berlin: The German Defeat in the East (CMH 1968)";
const WP = "West Point Department of History, Atlas of the Second World War, European Theater";
const WARMUSEUM = "Belarusian State Museum of the History of the Great Patriotic War (warmuseum.by)";

const data: OperationalData = {
  bbox: { lon0: 10, lon1: 60, lat0: 40, lat1: 70 },
  view: { lon0: 14, lon1: 52, lat0: 42, lat1: 62 },
  land: EASTERN_LAND,
  rivers: EASTERN_RIVERS,
  labels: EASTERN_LABELS,
  cities: EASTERN_CITIES,
  phases: [
    {
      date: "1941-06-22",
      source: `${Z_B}, map 1, 'German-Soviet Frontier, 22 June 1941' (p. 6); ${WP}, map 19`,
      front: {
        "soviet-union": [ring(SOVIET_TOP, FIN_1940, SOVIET_BALTIC, MAIN_1941_06, [[29.9, 44.9], [32.0, 44.0], [35.0, 43.0]], SOVIET_REAR)],
        axis: [ring(MAIN_1941_06, AXIS_REAR, [[20.6, 55.9]])],
        finland: [ring(FIN_1940, FIN_WEST, PETSAMO)],
      },
      moves: [
        { force: "axis", formation: "Panzer Group 4", path: [[21.8, 55.2], [23.9, 55.9], [26.5, 56.5], [28.3, 57.6], [29.5, 58.6]] },
        { force: "axis", formation: "Panzer Group 3", path: [[23.0, 54.2], [25.3, 54.7], [27.0, 55.0], [28.8, 55.0], [30.2, 55.2]] },
        { force: "axis", formation: "Panzer Group 2", path: [[23.7, 52.1], [25.3, 53.1], [27.2, 53.3], [29.2, 53.1], [30.4, 53.9], [31.9, 54.7]] },
        { force: "axis", formation: "Panzer Group 1", path: [[24.1, 50.7], [25.3, 50.6], [26.3, 50.6], [28.3, 50.3], [29.75, 50.4]] },
      ],
      battles: [
        { name: "Brest Fortress", at: [23.65, 52.08], date: "1941-06-22", to: "1941-06-29" },
        { name: "Białystok–Minsk", at: [25.5, 53.3], date: "1941-06-22", to: "1941-07-03" },
      ],
    },
    {
      date: "1941-12-05",
      source: `${Z_B}, map 3, 'Army Group Center, 15 November–5 December 1941' (p. 38); ${WP}, map 20`,
      front: {
        "soviet-union": [ring(SOVIET_TOP, FIN_FRONT, LADOGA, ISTHMUS_41, LEN_SOUTH_41, MAIN_1941_12, AZOV, [[35.0, 43.0]], SOVIET_REAR), ORANIENBAUM, SEVASTOPOL_41],
        axis: [ring(BALTIC_41, LEN_SOUTH_41, MAIN_1941_12, AZOV, [[33.5, 43.9]], AXIS_REAR), ORANIENBAUM, SEVASTOPOL_41, GER_NORTH_41],
        finland: [ring(FIN_1940.slice(0, 8), FIN_FRONT.slice(7), LADOGA, ISTHMUS_41, [[29.5, 60.05]], FIN_WEST, PETSAMO, [[31.6, 69.95]])],
      },
      moves: [
        { force: "soviet-union", formation: "Kalinin Front", path: [[36.7, 57.05], [35.9, 56.86], [35.0, 56.5]] },
        { force: "soviet-union", formation: "Western Front", path: [[37.3, 56.1], [36.5, 55.95], [35.5, 55.9]] },
        { force: "soviet-union", formation: "Western Front, left wing", path: [[38.0, 54.15], [37.2, 54.1], [36.2, 54.05], [35.4, 54.0]] },
        { force: "soviet-union", formation: "Southwestern Front", path: [[38.9, 52.4], [38.5, 52.6], [37.9, 52.6]] },
      ],
      battles: [
        { name: "Moscow", at: [37.1, 55.9], date: "1941-10-02", to: "1942-01-07" },
        { name: "Tikhvin", at: [33.6, 59.65], date: "1941-11-10", to: "1941-12-30" },
        { name: "Rostov", at: [39.72, 47.22], date: "1941-11-17", to: "1941-12-02" },
      ],
    },
    {
      date: "1942-06-28",
      source: `${Z_B}, map 30, 'Operation BLAU-BRAUNSCHWEIG, 28 June–11 July 1942' (p. 335); ${WP}, map 22`,
      front: {
        "soviet-union": [ring(SOVIET_TOP, FIN_FRONT, LADOGA, ISTHMUS_41, LEN_SOUTH_41, MAIN_1942_06, AZOV, [[35.0, 43.0]], SOVIET_REAR), ORANIENBAUM, SEVASTOPOL_42],
        axis: [ring(BALTIC_41, LEN_SOUTH_41, MAIN_1942_06, AZOV, [[33.5, 43.9]], AXIS_REAR), ORANIENBAUM, SEVASTOPOL_42, GER_NORTH_41],
        finland: [ring(FIN_1940.slice(0, 8), FIN_FRONT.slice(7), LADOGA, ISTHMUS_41, [[29.5, 60.05]], FIN_WEST, PETSAMO, [[31.6, 69.95]])],
      },
      moves: [
        { force: "axis", formation: "4th Panzer Army", path: [[36.9, 51.6], [38.2, 51.75], [39.2, 51.67]] },
        { force: "axis", formation: "6th Army", path: [[37.0, 50.2], [38.5, 50.0], [40.5, 49.5], [42.6, 48.95], [43.9, 48.78]] },
        { force: "axis", formation: "Army Group A", path: [[38.6, 48.0], [39.72, 47.22], [40.5, 46.0], [42.0, 45.0], [43.8, 43.8]] },
        { force: "axis", formation: "17th Army", path: [[38.9, 47.3], [39.5, 46.5], [38.98, 45.04], [37.77, 44.72]] },
      ],
      battles: [
        { name: "Voronezh", at: [39.2, 51.67], date: "1942-06-28", to: "1942-07-24" },
        { name: "Sevastopol", at: [33.52, 44.6], date: "1941-10-30", to: "1942-07-04" },
        { name: "Rzhev", at: [34.33, 56.26], date: "1942-07-30", to: "1942-10-01" },
      ],
    },
    {
      date: "1942-11-19",
      source: `${Z}, map 3, 'The Advance to Stalingrad, 17 July–18 November 1942' (p. 38), and map 4, 'Stalingrad, November–December 1942' (p. 51)`,
      front: {
        "soviet-union": [ring(SOVIET_TOP, FIN_FRONT, LADOGA, ISTHMUS_41, LEN_SOUTH_41, MAIN_1942_11, [[37.6, 44.45], [38.3, 43.9], [39.5, 43.0]], SOVIET_REAR), ORANIENBAUM],
        axis: [ring(BALTIC_41, LEN_SOUTH_41, MAIN_1942_11, [[33.5, 43.9]], AXIS_REAR), ORANIENBAUM, GER_NORTH_41],
        finland: [ring(FIN_1940.slice(0, 8), FIN_FRONT.slice(7), LADOGA, ISTHMUS_41, [[29.5, 60.05]], FIN_WEST, PETSAMO, [[31.6, 69.95]])],
      },
      moves: [
        { force: "soviet-union", formation: "Southwestern Front", path: [[42.75, 49.45], [43.1, 48.95], [43.55, 48.7]] },
        { force: "soviet-union", formation: "Don Front", path: [[43.06, 49.25], [43.4, 49.0], [43.9, 48.85]] },
        { force: "soviet-union", formation: "Stalingrad Front", path: [[44.7, 48.25], [44.0, 48.3], [43.6, 48.6]] },
      ],
      battles: [
        { name: "Stalingrad", at: [44.52, 48.71], date: "1942-08-23", to: "1943-02-02", ref: "stalingrad" },
        { name: "Rzhev (Operation Mars)", at: [34.33, 56.26], date: "1942-11-25", to: "1942-12-20" },
      ],
    },
    {
      date: "1943-02-02",
      source: `${Z}, map 7, 'Army Groups B and Don, 30 January–18 February 1943' (p. 83); ${Z_B}, map 44, 'Operation KOLTSO, 10 January–2 February 1943' (p. 498); ${WP}, map 25`,
      front: {
        "soviet-union": [ring(SOVIET_TOP, FIN_FRONT, LADOGA, ISTHMUS_41, LEN_SOUTH_43, MAIN_1943_02, [[37.6, 44.45], [38.3, 43.9], [39.5, 43.0]], SOVIET_REAR), ORANIENBAUM],
        axis: [ring(BALTIC_41, LEN_SOUTH_43, MAIN_1943_02, [[33.5, 43.9]], AXIS_REAR), ORANIENBAUM, GER_NORTH_41],
        finland: [ring(FIN_1940.slice(0, 8), FIN_FRONT.slice(7), LADOGA, ISTHMUS_41, [[29.5, 60.05]], FIN_WEST, PETSAMO, [[31.6, 69.95]])],
      },
      moves: [
        { force: "soviet-union", formation: "Voronezh Front (Operation Star)", path: [[38.5, 51.0], [37.2, 50.6], [36.23, 49.99]] },
        { force: "soviet-union", formation: "Southwestern Front (Operation Gallop)", path: [[39.0, 49.0], [37.9, 48.6], [37.0, 48.2]] },
        { force: "soviet-union", formation: "Southern Front", path: [[41.5, 47.3], [40.5, 47.4], [39.72, 47.22]] },
      ],
      battles: [{ name: "Stalingrad", at: [44.52, 48.71], date: "1942-08-23", to: "1943-02-02", ref: "stalingrad" }],
    },
    {
      date: "1943-07-05",
      source: `${Z}, map 13, 'Operation ZITADELLE and the Withdrawal to the HAGEN Position, 5 July–18 August 1943' (p. 134); ${WP}, map 27`,
      front: {
        "soviet-union": [ring(SOVIET_TOP, FIN_FRONT, LADOGA, ISTHMUS_41, LEN_SOUTH_43, MAIN_1943_07, BLUE_LINE, [[37.6, 44.45], [38.3, 43.9], [39.5, 43.0]], SOVIET_REAR), ORANIENBAUM],
        axis: [ring(BALTIC_41, LEN_SOUTH_43, MAIN_1943_07, BLUE_LINE, [[33.5, 43.9]], AXIS_REAR), ORANIENBAUM, GER_NORTH_41],
        finland: [ring(FIN_1940.slice(0, 8), FIN_FRONT.slice(7), LADOGA, ISTHMUS_41, [[29.5, 60.05]], FIN_WEST, PETSAMO, [[31.6, 69.95]])],
      },
      moves: [
        { force: "axis", formation: "9th Army", path: [[36.3, 52.45], [36.35, 52.2], [36.2, 51.9]] },
        { force: "axis", formation: "4th Panzer Army", path: [[36.2, 50.65], [36.45, 50.95], [36.7, 51.05]] },
        { force: "soviet-union", formation: "Operation Kutuzov", path: [[36.6, 53.6], [36.3, 53.2], [36.08, 52.97]] },
        { force: "soviet-union", formation: "Operation Rumyantsev", path: [[36.8, 51.0], [36.6, 50.6], [36.23, 49.99]] },
      ],
      battles: [
        { name: "Kursk", at: [36.19, 51.73], date: "1943-07-05", to: "1943-08-23", ref: "kursk-1943" },
        { name: "Orel (Operation Kutuzov)", at: [36.08, 52.97], date: "1943-07-12", to: "1943-08-18" },
      ],
    },
    {
      date: "1944-05-13",
      source: `${Z}, map 27, 'The Battle for Belorussia, 22 June–18 July 1944' (p. 317): the line of 22 June 1944, drawn here for 13 May on our own inference that it held from the end of the fighting in the Crimea on 12 May (the map does not say so); the Karelian Isthmus as before the Soviet offensive of 10 June 1944; ${WP}, map 30`,
      front: {
        "soviet-union": [ring(SOVIET_TOP, FIN_FRONT, LADOGA, ISTHMUS_41, GULF_1944, MAIN_1944_06, [[30.6, 45.6], [32.0, 44.0], [35.0, 43.0]], SOVIET_REAR)],
        axis: [ring(BALTIC_44, MAIN_1944_06, [[30.3, 45.6]], AXIS_REAR), GER_NORTH_44],
        finland: [ring(FIN_1940.slice(0, 9), FIN_FRONT.slice(9), LADOGA, ISTHMUS_41, [[29.5, 60.05]], FIN_WEST, PETSAMO, [[31.6, 69.95]])],
      },
      // The spring offensives had ended by 13 May: the phase is the pause before Bagration, so no arrows.
      moves: [],
      battles: [
        { name: "The Crimea retaken", at: [33.9, 45.0], date: "1944-04-08", to: "1944-05-12" },
        { name: "Narva", at: [28.19, 59.38], date: "1944-02-02", to: "1944-08-10" },
      ],
    },
    {
      date: "1944-06-22",
      source: `${Z}, map 27, 'The Battle for Belorussia, 22 June–18 July 1944' (p. 317); ${WP}, map 30`,
      front: {
        "soviet-union": [ring(SOVIET_TOP, FIN_FRONT, LADOGA.slice(0, 1), ISTHMUS_44, MAIN_1944_06, [[30.6, 45.6], [32.0, 44.0], [35.0, 43.0]], SOVIET_REAR)],
        axis: [ring(BALTIC_44, MAIN_1944_06, [[30.3, 45.6]], AXIS_REAR), GER_NORTH_44],
        finland: [ring(FIN_1940.slice(0, 9), FIN_FRONT.slice(9), LADOGA.slice(0, 1), ISTHMUS_44, FIN_WEST, PETSAMO, [[31.6, 69.95]])],
      },
      moves: [
        { force: "soviet-union", formation: "1st Baltic Front", path: [[29.9, 55.6], [28.78, 55.48], [27.3, 55.3], [25.5, 55.3]] },
        { force: "soviet-union", formation: "3rd Belorussian Front", path: [[30.9, 54.8], [30.2, 54.5], [28.5, 54.2], [27.0, 54.3], [25.28, 54.69]] },
        { force: "soviet-union", formation: "2nd Belorussian Front", path: [[31.0, 53.9], [30.33, 53.9], [28.8, 53.9], [27.56, 53.9]] },
        { force: "soviet-union", formation: "1st Belorussian Front", path: [[30.0, 52.9], [29.2, 53.1], [27.0, 52.9], [25.0, 52.4], [23.7, 52.1]] },
        { force: "soviet-union", formation: "1st Ukrainian Front (Lvov–Sandomierz)", path: [[25.4, 49.9], [24.5, 49.8], [23.0, 50.3], [21.75, 50.6]] },
      ],
      battles: [
        { name: "Operation Bagration", at: [29.0, 53.9], date: "1944-06-22", to: "1944-08-19", ref: "bagration" },
        { name: "Warsaw Uprising", at: [21.01, 52.23], date: "1944-08-01", to: "1944-10-02" },
      ],
    },
    {
      date: "1945-01-12",
      source: `${Z}, map 37, 'The January 1945 Offensive Against Army Groups A (Center) and Center (North)' (p. 415); ${WP}, map 32`,
      front: {
        "soviet-union": [ring(PETSAMO_SOVIET, FIN_1944, SOVIET_BALTIC, [[20.7, 55.4]], MAIN_1945_01, BULGARIA, SOVIET_REAR), COURLAND, BUDAPEST],
        axis: [ring([[20.6, 55.35]], MAIN_1945_01, AXIS_REAR_WEST), COURLAND, BUDAPEST],
        // Finland left the war with the armistice of 19 September 1944: its ground is no longer shaded.
      },
      moves: [
        { force: "soviet-union", formation: "1st Belorussian Front", path: [[21.4, 51.75], [19.5, 52.2], [17.5, 52.4], [15.5, 52.5], [14.65, 52.58]] },
        { force: "soviet-union", formation: "1st Ukrainian Front", path: [[21.1, 50.6], [19.5, 50.5], [18.0, 50.8], [17.03, 51.11]] },
        { force: "soviet-union", formation: "2nd Belorussian Front", path: [[21.2, 52.9], [20.5, 53.6], [19.8, 54.1], [19.4, 54.4]] },
        { force: "soviet-union", formation: "3rd Belorussian Front", path: [[22.5, 54.7], [21.6, 54.75], [20.51, 54.71]] },
      ],
      battles: [
        { name: "Budapest", at: [19.04, 47.5], date: "1944-12-29", to: "1945-02-13" },
        { name: "Warsaw liberated", at: [21.01, 52.23], date: "1945-01-17" },
      ],
    },
    {
      date: "1945-05-08",
      source: `${Z}, map 42, 'Berlin, 16 April–7 May 1945' (p. 468), and ch. XXII; Army Group Center's last ground from the German surrender of 8 May`,
      front: {
        "soviet-union": [ring(PETSAMO_SOVIET, FIN_1944, SOVIET_BALTIC_1945, ELBE_1945, BOHEMIA_EAST, HUNGARY_SOUTH, BULGARIA, SOVIET_REAR), COURLAND, VISTULA_DELTA],
        axis: [ring([[12.7, 50.6]], BOHEMIA_EAST, BOHEMIA_WEST), COURLAND, VISTULA_DELTA],
      },
      moves: [
        { force: "soviet-union", formation: "Berlin operation", path: [[14.65, 52.58], [13.9, 52.55], [13.4, 52.52]] },
        { force: "soviet-union", formation: "1st Ukrainian Front to the Elbe", path: [[15.0, 51.5], [13.6, 51.55], [13.0, 51.56]] },
        { force: "soviet-union", formation: "Prague operation", path: [[13.74, 51.05], [14.2, 50.5], [14.42, 50.08]] },
      ],
      battles: [
        { name: "Berlin", at: [13.4, 52.52], date: "1945-04-16", to: "1945-05-02", ref: "berlin" },
        { name: "Prague", at: [14.42, 50.08], date: "1945-05-06", to: "1945-05-11" },
      ],
    },
  ],
  hqs: [
    /* Supreme commands: drawn as command posts. */
    { force: "axis", kind: "command_post", unit: "Führer HQ", name: "Wolfsschanze, Hitler's headquarters near Rastenburg", label: "Wolfsschanze", at: [21.494, 54.08], from: "1941-06-24", to: "1944-11-20", source: `${Z_B}, p. 55; Wikipedia, 'Wolf's Lair' (occupied 24 June 1941, left 20 November 1944). Hitler also worked from Vinnitsa (July–October 1942) and elsewhere; the site is shown throughout` },
    { force: "axis", kind: "command_post", unit: "Führer HQ", name: "Hitler's headquarters, the Reich Chancellery, Berlin", label: "Reich Chancellery", at: [13.382, 52.512], from: "1945-01-16", to: "1945-04-30", source: `${Z}, p. 422 (Hitler moved back to Berlin on the night of 15 January 1945); until his death on 30 April` },
    { force: "soviet-union", kind: "command_post", name: "Stavka of the Supreme High Command, Moscow", label: "Stavka", at: [37.617, 55.752], from: "1941-06-23", to: "1945-05-09", source: "Wikipedia, 'Stavka' (formed 23 June 1941, in Moscow throughout the war); Glantz and House, When Titans Clashed (1995)" },

    /* German army groups. */
    { force: "axis", unit: "HG Nord", name: "Army Group North HQ, Pskov", label: "HG Nord", at: [28.33, 57.82], from: "1942-01", to: "1944-07-22", source: `${Z_B}, p. 148 (the army group's command post at Pskov in mid-January 1942); ${Z}, p. 264 (Pskov, 'throughout the war the main communications center of Army Group North'). Shown from January 1942 to the fall of Pskov on 23 July 1944, an approximation: where the HQ stood before and after is not given` },
    { force: "axis", unit: "HG Mitte", name: "Army Group Center HQ, Krasny Bor near Smolensk", label: "HG Mitte", at: [31.938, 54.791], from: "1941-12-13", to: "1943-09-24", source: `${Z_B}, p. 78 (at Smolensk by 13 December 1941); de.wikipedia, 'Führerhauptquartier Bärenhöhle' (the bunkers west of Smolensk, the army group's HQ until September 1943); it left before the city fell on 25 September 1943 (${Z}, ch. VIII)` },
    { force: "axis", unit: "HG Mitte", name: "Army Group Center HQ, Minsk", label: "HG Mitte", at: [27.56, 53.9], from: "1943-10", to: "1944-06-28", source: `${Z}, p. 320 (at Minsk when Bagration broke through). The month of the move from Smolensk is not given: shown from October 1943` },
    { force: "axis", unit: "HG Don (later Süd, Nordukraine, A, Mitte)", name: "Army Group A HQ, Kraków (Army Group Center from 25 January 1945)", label: "HG A", at: [19.94, 50.06], from: "1945-01", to: "1945-01-18", source: `${Z}, p. 414 (Guderian at the army group's HQ in Kraków on 6–7 January 1945). Shown to the day before the city fell, 19 January: an approximation` },
    { force: "axis", unit: "HG Don (later Süd, Nordukraine, A, Mitte)", name: "Army Group Center HQ, Bad Welchow (Velichovky), Bohemia", label: "HG Mitte", at: [15.84, 50.36], from: "1945-03-28", to: "1945-05-09", source: "de.wikipedia, 'Heeresgruppe Mitte' (headquarters at Bad Welchow from 28 March 1945 to the surrender)" },
    { force: "axis", unit: "HG Süd", name: "Army Group South HQ, Poltava (renamed Army Group B on 9 July 1942)", label: "HG Süd", at: [34.55, 49.59], from: "1941-12", to: "1942-07-08", source: `${Z_B}, p. 55 (Hitler met Reichenau at Poltava on 2 December 1941; that the HQ was there then is inferred), p. 155 (Bock arrived there 19 January 1942), p. 293 ('Bock's headquarters in Poltava', 1 June 1942), p. 337` },
    { force: "axis", unit: "HG A", name: "Army Group A HQ, Stalino", label: "HG A", at: [37.8, 48.0], from: "1942-09-07", to: "1942-11-30", source: `${Z_B}, p. 376 (at Stalino on 7 September 1942; how long it stayed is not given: shown here to the end of November)` },
    { force: "axis", unit: "HG Don (later Süd, Nordukraine, A, Mitte)", name: "Army Group Don HQ, Novocherkassk (Army Group South from February 1943)", label: "HG Don", at: [40.1, 47.42], from: "1942-11-26", to: "1943-02-11", source: `${Z}, pp. 55–56 (Army Group Don created 20 November 1942, Manstein in command 27 November); Warfare History Network, on the headquarters at Novocherkassk; Manstein, Verlorene Siege (1955), p. 450 (the move to Zaporozhye on the night of 11–12 February 1943)` },
    { force: "axis", unit: "HG Don (later Süd, Nordukraine, A, Mitte)", name: "Army Group South HQ, Zaporozhye", label: "HG Süd", at: [35.14, 47.84], from: "1943-02-12", to: "1943-09-14", source: `Manstein, Verlorene Siege (1955), p. 450 (moved in on 11–12 February 1943) and pp. 544–545 (moved to Kirovograd in mid-September 1943; the day is not given, shown as the 14th); ${Z}, pp. 91, 165 (there on 17 February and 8 September 1943)` },
    { force: "axis", unit: "HG Don (later Süd, Nordukraine, A, Mitte)", name: "Army Group South HQ, Kirovograd", label: "HG Süd", at: [32.26, 48.51], from: "1943-09-15", to: "1943-09-30", source: "Manstein, Verlorene Siege (1955), pp. 544–545 (moved there in mid-September, and on to Vinnitsa at the beginning of October 1943; both days approximate)" },
    { force: "axis", unit: "HG Don (later Süd, Nordukraine, A, Mitte)", name: "Army Group South HQ, Vinnitsa (the former Werwolf site)", label: "HG Süd", at: [28.49, 49.3], from: "1943-10-01", to: "1944-01-05", source: `Manstein, Verlorene Siege (1955), p. 545 (moved in at the beginning of October 1943) and p. 574 (moved to Proskurov a few days before the crisis of mid-January 1944: the day is approximate); ${Z}, pp. 218, 221` },
    { force: "axis", unit: "HG Don (later Süd, Nordukraine, A, Mitte)", name: "Army Group South HQ, Proskurov", label: "HG Süd", at: [26.99, 49.42], from: "1944-01-06", to: "1944-03-05", source: "Manstein, Verlorene Siege (1955), p. 574 (moved in early January 1944) and p. 594 (moved on in early March 1944); both days approximate" },
    { force: "axis", unit: "HG Don (later Süd, Nordukraine, A, Mitte)", name: "Army Group South HQ, Lvov (Army Group North Ukraine from 5 April 1944)", label: "HG Nordukraine", at: [24.03, 49.84], from: "1944-03-30", to: "1944-07-20", source: `${Z}, p. 286 (Manstein at the HQ in L'vov on 30 March 1944); Manstein, Verlorene Siege (1955), p. 594. Shown until shortly before the city fell on 27 July 1944: an approximation` },
    { force: "axis", unit: "HG Süd 1945", name: "Army Group South HQ, Eszterháza (Fertőd), Hungary", label: "HG Süd", at: [16.87, 47.62], from: "1945-01", to: "1945-03", source: `${Z}, p. 414 (Guderian at the army group's HQ at Eszterháza on 5 January 1945). Shown January to March 1945: how long it stayed is not given` },
    { force: "axis", unit: "HG Süd 1945", name: "Army Group South HQ, in the Alps south-west of St. Pölten", label: "HG Süd", at: [15.5, 48.1], from: "1945-04-07", to: "1945-05-08", source: `${Z}, p. 456` },

    /* Soviet fronts. */
    { force: "soviet-union", unit: "Western Front", name: "Western Front HQ, Minsk (the Western Special Military District's headquarters)", label: "Western Front", at: [27.56, 53.9], from: "1941-06-22", to: "1941-06-25", source: "ru.wikipedia, 'Западный фронт (Великая Отечественная война)' (the district's headquarters in Minsk became the front's on 22 June 1941); the day it left Minsk, before the city fell on 28 June, is approximate" },
    { force: "soviet-union", unit: "Western Front", name: "Western Front HQ, Perkhushkovo, west of Moscow", label: "Western Front", at: [37.22, 55.68], from: "1941-11", to: "1942-01", source: "ru.wikipedia, 'Перхушково (Московская область)' (the front's headquarters there at the end of November 1941); Glantz and House, When Titans Clashed (1995), ch. 6. Dates approximate: shown November 1941 to January 1942" },
    { force: "soviet-union", name: "Northwestern Front command post, a forest north-east of Panevėžys", label: "NW Front", at: [24.55, 55.85], from: "1941-06-20", to: "1941-06-25", source: "ru.wikipedia, 'Кузнецов, Фёдор Исидорович' (the front's prepared command post 18 km north-east of Panevėžys, occupied on 20 June 1941). Position and end date approximate" },
    { force: "soviet-union", name: "Southwestern Front HQ, Ternopil", label: "SW Front", at: [25.59, 49.55], from: "1941-06-22", to: "1941-06-30", source: "Wikipedia, 'Mikhail Kirponos' and 'Southwestern Front (Soviet Union)' (the front's wartime command post at Ternopil from 22 June 1941). End date approximate" },
    { force: "soviet-union", name: "Leningrad Front HQ, the Smolny, Leningrad", label: "Leningrad Front", at: [30.396, 59.946], from: "1941-08-27", to: "1944-01-27", source: "Wikipedia, 'Leningrad Front' (formed 27 August 1941) and 'Smolny Institute' (the seat of the front's Military Council in the siege); shown to the end of the siege. Dates approximate" },
    { force: "soviet-union", name: "Don Front command post, Malaya Ivanovka", label: "Don Front", at: [44.5, 49.3], from: "1942-10", to: "1943-01", source: "Rokossovsky, A Soldier's Duty (Progress), pp. 188–189 (the command post moved there soon after he took command). Position approximate; how long it stayed is not given" },
    { force: "soviet-union", name: "Stalingrad Front HQ, Raigorod", label: "Stalingrad Front", at: [44.9, 48.4], from: "1942-11", to: "1942-12-31", source: "ru.wikipedia, 'Райгород' (the front's headquarters there in 1942–1943; dates not given). Shown November–December 1942, until the front became the Southern Front on 1 January 1943; position approximate" },
    { force: "soviet-union", name: "Central Front command post (Rokossovsky), Svoboda", label: "Central Front", at: [36.305, 51.9692], from: "1943-04", to: "1943-08", source: "ru.wikipedia, Svoboda (Zolotukhinsky district): Central Front command post there from April 1943, now the museum 'KP Tsentralnogo fronta'" },
    { force: "soviet-union", name: "Voronezh Front command post (Vatutin), Kirovsky near Rzhava station", label: "Voronezh Front", at: [36.7022, 51.2892], from: "1943-05-20", to: "1943-08-01", source: "Zhurakhov, 'Shtab Vatutina', BelPressa (12 July 2018): front HQ at Kirovsky by Rzhava station 20 May to 1 August 1943" },
    { force: "soviet-union", name: "1st Belorussian Front main command post, Ovruch", label: "1st Belorussian", at: [28.81, 51.32], from: "1944-04", to: "1944-06-30", source: "Rokossovsky, A Soldier's Duty (Progress), pp. 238–239 (the front's main command post at Ovruch in the spring of 1944). Shown to the first days of Bagration: an approximation" },
  ],
  bases: [
    { force: "soviet-union", kind: "port", name: "Murmansk, Arctic convoy port", label: "Murmansk", at: [33.08, 68.97], source: `${Z_B}, p. 233` },
    { force: "soviet-union", kind: "port", name: "Arkhangelsk, Arctic convoy port", label: "Arkhangelsk", at: [40.54, 64.54], source: `${Z_B}, p. 233` },
    { force: "soviet-union", kind: "port", name: "Kronstadt, Baltic Fleet base", label: "Kronstadt", at: [29.775, 59.991], source: `${Z_B}, ch. II; Wikipedia, 'Kronstadt'` },
    { force: "soviet-union", kind: "port", name: "Sevastopol, Black Sea Fleet base", label: "Sevastopol", at: [33.52, 44.6], to: "1942-07-04", from: "1941-06-22", source: `${Z_B}, ch. XIV (the fortress fell on 4 July 1942)` },
    { force: "axis", kind: "port", name: "Riga, Army Group North's supply port", label: "Riga", at: [24.11, 56.95], from: "1941-07-01", to: "1944-10-13", source: `${Z}, pp. 407–408 (given up on 13 October 1944)` },
    { force: "axis", kind: "port", name: "Kemi, supply port for the German forces in Lapland", label: "Kemi", at: [24.56, 65.74], from: "1941-06-22", to: "1944-09-19", source: `${Z_B}, p. 234` },
  ],
  partisans: [
    {
      force: "soviet-partisans",
      name: "Rossony–Osveya partisan area",
      region: [[27.9, 56.2], [29.0, 56.25], [29.3, 55.9], [28.8, 55.7], [28.0, 55.75]],
      from: "1942",
      to: "1944-06",
      source: `${Z_B}, map 15 (p. 211), and the National Archives of Belarus; outline and dates approximate`,
      actions: [],
    },
    {
      force: "soviet-partisans",
      name: "Polotsk–Lepel partisan area",
      region: [[28.1, 55.2], [28.95, 55.3], [29.2, 55.0], [28.85, 54.7], [28.3, 54.75], [27.95, 54.95]],
      from: "1942",
      to: "1944-06",
      source: `${Z_B}, map 15 (p. 211), and the National Archives of Belarus; outline and dates approximate`,
      actions: [
        { date: "1943-08-03", to: "1943-09-15", at: [28.15, 55.26], kind: "rail", name: "Rail War: Polotsk–Molodechno line", text: "One of the lines cut in Operation Rail War, on the edge of the partisan area.", source: WARMUSEUM },
      ],
    },
    {
      force: "soviet-partisans",
      name: "Surazh Gate",
      region: [[30.3, 55.7], [31.2, 55.75], [31.3, 55.35], [30.7, 55.2], [30.3, 55.35]],
      from: "1942-02",
      to: "1942-09",
      source: `${Z_B}, map 15 (p. 211): the gap in the German line north of Vitebsk through which the partisans were supplied; outline approximate`,
      actions: [],
    },
    {
      force: "soviet-partisans",
      name: "Senno–Orsha partisan area",
      region: [[29.3, 55.0], [30.0, 55.0], [30.3, 54.6], [29.8, 54.45], [29.3, 54.6]],
      from: "1942",
      to: "1944-06",
      source: `${Z_B}, map 15 (p. 211), and the National Archives of Belarus; outline and dates approximate`,
      actions: [],
    },
    {
      // The first actions, before the partisan areas formed: no zone of their own.
      force: "soviet-partisans",
      name: "The first partisan actions, 1941–42",
      from: "1941-07",
      to: "1942-02",
      source: `${Z_B}, pp. 203–206`,
      actions: [
        { date: "1941-07-26", at: [30.7, 55.48], kind: "ambush", name: "Pudoti", text: "One of the first partisan ambushes on a German column on the roads of the Vitebsk region.", source: `${Z_B}, pp. 203–204` },
        { date: "1941-12", at: [27.55, 53.89], kind: "rail", name: "Minsk rail yards", text: "Sabotage in the Minsk rail yards, among the first on the railways behind Army Group Center.", source: `${Z_B}, p. 206` },
        { date: "1941-12", to: "1942-02", at: [30.42, 54.51], kind: "rail", name: "Orsha", text: "Attacks on the railway around the Orsha junction through the winter.", source: `${Z_B}, p. 206` },
      ],
    },
    {
      // The rail campaigns of 1943–44 ran across all of Belarus, not one partisan area.
      force: "soviet-partisans",
      name: "The rail war across Belarus, 1943–44",
      from: "1943-07",
      to: "1944-06",
      source: "Belarusian State Museum of the History of the Great Patriotic War (warmuseum.by); Ziemke, Stalingrad to Berlin (CMH 1968), p. 315",
      actions: [
        { date: "1943-07-30", at: [28.64, 53.3], kind: "rail", name: "Osipovichi station", text: "A partisan mine sets off fires and explosions among German trains standing in Osipovichi station.", source: WARMUSEUM },
        { date: "1943-08-03", to: "1943-09-15", at: [28.0, 53.9], kind: "rail", name: "Operation Rail War", text: "On the night of 3 August 1943 partisans across Belarus blow the railways behind Army Group Center: 36,000 rails on 3–4 August, more than 121,000 by mid-September.", source: WARMUSEUM },
        { date: "1943-08-03", to: "1943-09-15", at: [29.15, 52.75], kind: "rail", name: "Rail War: Bobruisk–Starushki line", text: "One of the lines cut in Operation Rail War.", source: WARMUSEUM },
        { date: "1943-08-03", to: "1943-09-15", at: [29.7, 52.5], kind: "rail", name: "Rail War: Zhlobin–Kalinkovichi line", text: "One of the lines cut in Operation Rail War.", source: WARMUSEUM },
        { date: "1943-08-03", to: "1943-09-15", at: [31.0, 53.8], kind: "rail", name: "Rail War: Mogilev–Krichev line", text: "One of the lines cut in Operation Rail War.", source: WARMUSEUM },
        { date: "1943-09-19", at: [29.0, 54.2], kind: "rail", name: "Operation Concert", text: "The second great rail operation: by its partisans' count more than 90,000 rails blown and 1,041 trains derailed.", source: WARMUSEUM },
        { date: "1944-06-19", to: "1944-06-20", at: [28.5, 54.3], kind: "rail", name: "Before Bagration", text: "On the nights before the offensive partisans lay more than 5,000 charges on the railways behind Army Group Center; German transport records counted some 10,500 explosions on 19–20 June (Teske, cited secondhand).", source: `${Z}, p. 315` },
      ],
    },
  ],
  civilians: [
    { kind: "evacuation", name: "The evacuation east", at: [[30.52, 50.45], [36.23, 49.99], [44.0, 51.5], [50.1, 53.2], [56.0, 54.7]], date: "1941-07", to: "1941-12", text: "From the summer of 1941 some 16 to 16.5 million people and more than 1,500 factories were moved east, to the Volga, the Urals and beyond.", source: "Rebecca Manley, To the Tashkent Station: Evacuation and Survival in the Soviet Union at War (2009); Freeze (ed.), Russia: A History" },
    { kind: "siege", name: "Leningrad", at: [30.32, 59.94], date: "1941-09-08", to: "1944-01-27", text: "Cut off by land on 8 September 1941 and relieved on 27 January 1944. The Soviet figure put to the Nuremberg tribunal was 632,253 civilian deaths; Glantz gives about 642,000 during the siege and some 400,000 more during the evacuations. 1,743,129 people were evacuated.", source: "International Military Tribunal, Trial of the Major War Criminals, vol. 7; Glantz, The Siege of Leningrad, 1941–1944 (2001), p. 179" },
    { kind: "evacuation", name: "The Road of Life", at: [[30.9, 60.1], [31.08, 60.08], [31.45, 60.03], [31.75, 60.01]], date: "1941-11-19", to: "1942-04-24", text: "The ice road across Lake Ladoga, from Osinovets to Kobona: food in, the sick, the old and children out.", source: "Glantz, The Siege of Leningrad, 1941–1944 (2001); Wikipedia, 'Road of Life'" },
    { kind: "siege", name: "Sevastopol", at: [33.52, 44.6], date: "1941-10-30", to: "1942-07-04", text: "The city's people lived through the eight-month siege in cellars and caves; on 7 November 1941 the hospital ship Armeniya, carrying wounded and evacuees, was sunk off Yalta.", source: "Wikipedia, 'Siege of Sevastopol (1941–1942)' and 'Armenia (1928 ship)'" },
    { kind: "bombed", name: "Stalingrad", at: [44.52, 48.71], date: "1942-08-23", text: "The raid of 23 August 1942 set much of the city on fire. Figures for the dead are disputed, from 955 in a Soviet city report to a commonly repeated 40,000.", source: "Wikipedia, 'Bombing of Stalingrad in World War II' (with the sources it cites)" },
    { kind: "siege", name: "Warsaw", at: [21.01, 52.23], date: "1944-08-01", to: "1944-10-02", text: "During the uprising between 150,000 and 200,000 of Warsaw's civilians died; the city's remaining people were expelled and the city was then systematically destroyed.", source: "Norman Davies, Rising '44: The Battle for Warsaw (2003)" },
  ],
};

const scene: Scene = {
  id: "eastern-front",
  kind: "operational",
  forces: recordById("eastern-front")!.forces,
  sources: [
    { title: "Moscow to Stalingrad: Decision in the East", author: "Earl F. Ziemke and Magna E. Bauer", year: 1987, kind: "official", page: "maps 1, 3, 15, 30, 44" },
    { title: "The German Northern Theater of Operations, 1940–1945 (DA Pam 20-271)", author: "Earl F. Ziemke", year: 1959, kind: "official", page: "pp. 168–170, 228, 273 (the German sector of the far north)", url: "https://www.ibiblio.org/hyperwar/USA/GNTO/index.html" },
    { title: "Stalingrad to Berlin: The German Defeat in the East", author: "Earl F. Ziemke", year: 1968, kind: "official", page: "maps 3, 4, 7, 13, 27, 37, 42", url: "https://history.army.mil/html/books/030/30-5-1/index.html" },
    { title: "When Titans Clashed: How the Red Army Stopped Hitler", author: "David M. Glantz and Jonathan M. House", year: 1995, kind: "published" },
    { title: "Verlorene Siege", author: "Erich von Manstein", year: 1955, kind: "published", page: "pp. 450, 544–545, 574, 594 (Army Group South's headquarters)" },
    { title: "A Soldier's Duty", author: "Konstantin Rokossovsky", kind: "published", page: "pp. 188–189, 238–239 (the Don and 1st Belorussian Fronts' command posts)" },
    { title: "Atlas of the Second World War, European Theater", author: "United States Military Academy, Department of History", kind: "map", page: "maps 19, 20, 22, 25, 27, 30, 32" },
    { title: "Belarusian State Museum of the History of the Great Patriotic War", kind: "web", url: "https://www.warmuseum.by/" },
  ],
  summary:
    "The war between Germany and its allies and the Soviet Union, from the invasion of 22 June 1941 to the German surrender of 8 May 1945: the largest land war in history, fought across a front that at its longest ran from the Arctic to the Caucasus.",
  outcome:
    "Soviet victory. The Axis armies were stopped before Moscow in December 1941 and destroyed at Stalingrad in the winter of 1942–43; after Kursk the Red Army held the initiative, broke Army Group Center in Belorussia in the summer of 1944 and took Berlin on 2 May 1945.",
  aftermath:
    "Eastern Europe came under Soviet control. The Soviet Union's losses, military and civilian, are commonly put at some 27 million dead; Germany lost most of its war dead in the east.",
  civilians:
    "Civilians suffered on a vast scale: the siege of Leningrad, the occupation and its mass killings, the deportation of forced labourers, and the flight and expulsion of Germans in 1945. The map shows the sieges, the evacuations and the partisan war on the railways, with their sources; it never shows anything done to civilians.",
  phases: [
    { date: "1941-06-22", title: "Barbarossa", text: "Three German army groups cross the Soviet border from the Baltic to the Black Sea; Finland joins the war three days later." },
    { date: "1941-12-05", title: "Before Moscow", text: "The German advance has stopped in front of Moscow, Leningrad is under siege, and the Red Army opens its counteroffensive." },
    { date: "1942-06-28", title: "Case Blue", text: "The German summer offensive strikes east toward Voronezh and the Don, and then south for the oil of the Caucasus." },
    { date: "1942-11-19", title: "Operation Uranus", text: "The Axis at its furthest east: the 6th Army in Stalingrad, Army Group A in the Caucasus. The Soviet counteroffensive opens north and south of the city." },
    { date: "1943-02-02", title: "Stalingrad surrenders", text: "The last of the 6th Army surrenders; the blockade of Leningrad has been broken, and the Red Army drives on toward Kharkov and Rostov." },
    { date: "1943-07-05", title: "Kursk and the Dnieper", text: "Operation Citadel strikes the Kursk salient; the Soviet counteroffensives at Orel and Belgorod follow, the partisans of Belarus strike the railways behind Army Group Center, and the Red Army reaches the Dnieper in the autumn and takes Kiev in November." },
    { date: "1944-05-13", title: "Spring 1944", text: "The blockade of Leningrad was lifted on 27 January; by April the Red Army had crossed the Ukraine to the Carpathians and the Romanian border, and on 12 May the last Germans in the Crimea surrendered. The front stands until June; on the nights of 19 and 20 June the partisans of Belarus lay their charges on the railways before the summer offensive." },
    { date: "1944-06-22", title: "Bagration", text: "The Soviet summer offensive destroys Army Group Center in Belorussia; in the south the Red Army has reached Romania." },
    { date: "1945-01-12", title: "Vistula–Oder", text: "From the Vistula bridgeheads the Red Army reaches the Oder, 70 km from Berlin, by the end of January; Budapest and Courland are surrounded." },
    { date: "1945-05-08", title: "Surrender", text: "Berlin has fallen; Germany surrenders. Army Group Center's last troops in Bohemia and the pockets on the Baltic lay down their arms." },
  ],
  data,
};

export default scene;
