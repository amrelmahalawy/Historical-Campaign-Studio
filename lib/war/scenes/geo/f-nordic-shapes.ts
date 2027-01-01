/**
 * Borders, rivers, cities and labels of the Nordic maps of batch 8f (the
 * Winter War, Weserübung, the Continuation War, the Lapland War, Finnmark).
 *
 * Borders are traced by hand and generalised to about 15–25 km from: USMA,
 * The Soviet-Finnish War 1939–1940 (1948), maps 1 and 3b (Finland's borders
 * before and after the Treaty of Moscow); Ziemke, The German Northern Theater
 * of Operations 1940–1945 (DA Pam 20-271, 1959), map 2 (p. 50: Norway and the
 * Norwegian–Swedish border), map 17 (facing p. 191: the 1939 Finnish–Soviet
 * border in Karelia) and map 22 (facing p. 297: the Finnish–Swedish and
 * Finnish–Norwegian borders and Petsamo), all seen in the archive.org scan. The pieces
 * shared with eastern-front.ts (Finland's 1940 border, the Karelian front of
 * 1941–44 and the Isthmus lines) keep that file's points so the two maps
 * agree. Rivers are traced by hand from the same maps, generalised.
 */
import type { LonLat, MapLabel } from "../../types";

/* ------------------------------------------------------------ Finland */

/** Finland's border with the Soviet Union before the Winter War, Rybachy to Lake Ladoga (north to south). */
export const FIN_1939: LonLat[] = [[32.15, 69.85], [31.4, 69.25], [30.3, 68.95], [29.0, 68.4], [29.25, 67.7], [29.95, 67.1], [30.05, 66.5], [29.95, 66.0], [29.9, 65.7], [29.8, 64.9], [30.5, 64.25], [30.0, 63.7], [31.2, 63.15], [31.6, 62.9], [32.5, 62.55], [33.0, 62.1], [32.6, 61.6], [32.55, 61.18]];
/** Finland's border of March 1940 (Treaty of Moscow), Barents Sea to the Gulf of Finland: eastern-front.ts's FIN_1940. */
export const FIN_1940: LonLat[] = [[32.0, 69.7], [31.4, 69.25], [30.3, 68.95], [29.0, 68.4], [28.7, 67.6], [29.0, 66.85], [29.6, 66.4], [29.9, 65.7], [29.8, 64.9], [30.5, 64.25], [30.0, 63.7], [31.2, 63.15], [31.6, 62.9], [30.9, 62.3], [30.0, 61.85], [29.4, 61.35], [28.6, 60.95], [27.75, 60.5]];
/** The border after the armistice of September 1944, from the Norwegian frontier: Petsamo to the Soviet Union (eastern-front.ts's FIN_1944). */
export const FIN_1944: LonLat[] = [[28.93, 69.05], [28.45, 68.55], ...FIN_1940.slice(4)];
/** The Finnish and German front in Karelia and the far north, autumn 1941 to June 1944: eastern-front.ts's FIN_FRONT, with a point where the German and Finnish sectors met north of Ukhta. */
export const FIN_FRONT: LonLat[] = [[32.2, 69.75], [32.0, 69.45], [31.2, 68.6], [30.6, 67.5], [30.55, 66.95], [31.0, 66.4], [31.55, 65.95], [31.3, 65.65], [31.0, 65.3], [31.1, 64.9], [32.3, 64.3], [32.7, 63.8], [34.0, 63.2], [34.45, 62.9], [34.85, 62.82], [35.3, 62.2], [35.6, 61.4], [35.35, 60.98], [34.2, 60.85], [33.55, 60.75], [32.95, 60.6]];
/** Across Lake Ladoga (water), as in eastern-front.ts. */
export const LADOGA: LonLat[] = [[32.2, 60.6], [31.3, 60.45]];
/** The Karelian Isthmus at the old border, September 1941 to June 1944 (eastern-front.ts). */
export const ISTHMUS_41: LonLat[] = [[30.74, 60.42], [30.4, 60.3], [29.98, 60.15]];
/** The Isthmus on 22 June 1944, after the fall of Vyborg (eastern-front.ts). */
export const ISTHMUS_44: LonLat[] = [[31.3, 60.6], [30.42, 60.7], [29.8, 60.95], [29.2, 60.85], [28.85, 60.75], [28.6, 60.6], [28.3, 60.25]];

/** Finland's sea edge from the Gulf of Finland round Åland and up the Gulf of Bothnia to Tornio (water). */
export const FIN_COAST_W: LonLat[] = [[26.0, 59.9], [24.0, 59.95], [19.3, 59.85], [19.3, 60.6], [20.5, 63.0], [21.0, 63.6], [23.0, 65.3], [24.15, 65.8]];
/** The Finnish–Swedish border, Tornio to the three-country cairn. */
export const FIN_SWE: LonLat[] = [[24.15, 65.8], [23.65, 66.55], [23.9, 67.35], [23.45, 68.0], [22.4, 68.45], [20.55, 69.06]];
/** The Finnish–Norwegian border, the three-country cairn to Petsamo. */
export const NOR_FIN: LonLat[] = [[20.55, 69.06], [21.25, 69.3], [22.4, 68.72], [23.9, 68.83], [24.9, 68.6], [25.8, 69.0], [25.85, 69.5], [26.9, 69.95], [28.4, 69.55], [28.93, 69.05]];
/** The Norwegian border with Petsamo (Finnish to 1944, then Soviet): the Pasvik valley to the Jakobselv. */
export const NOR_PETS: LonLat[] = [[28.93, 69.05], [29.35, 69.3], [29.95, 69.45], [30.2, 69.6], [30.5, 69.65], [30.85, 69.78]];

/* ------------------------------------------------------------- Norway */

/** The Norwegian–Swedish border, Svinesund to the three-country cairn. */
export const NOR_SWE: LonLat[] = [[11.25, 59.1], [11.6, 59.5], [11.85, 59.85], [12.45, 60.05], [12.6, 60.45], [12.3, 61.0], [12.65, 61.55], [12.15, 62.0], [12.2, 62.6], [12.05, 63.3], [12.5, 63.95], [13.95, 64.05], [14.15, 64.5], [13.65, 64.6], [14.5, 65.3], [14.6, 65.8], [15.4, 66.15], [15.5, 66.3], [16.4, 67.05], [16.15, 67.5], [17.3, 68.05], [17.9, 67.97], [18.15, 68.2], [18.12, 68.43], [18.6, 68.5], [19.4, 68.4], [20.0, 68.42], [20.3, 68.65], [20.55, 69.06]];
/** Norway's sea edge from the Jakobselv round the North Cape and down the west coast to Svinesund (water). */
export const NOR_SEA: LonLat[] = [[31.4, 70.0], [31.4, 70.6], [28.5, 71.3], [25.8, 71.35], [23.5, 71.2], [21.5, 70.75], [19.5, 70.5], [17.5, 70.1], [15.8, 69.55], [14.0, 68.85], [12.4, 68.2], [11.6, 67.5], [12.2, 66.7], [11.6, 66.0], [10.5, 65.0], [9.3, 64.2], [7.5, 63.55], [6.0, 63.0], [4.7, 62.3], [4.3, 61.5], [4.3, 60.0], [4.6, 59.0], [5.4, 58.3], [7.0, 57.8], [8.0, 57.85], [9.4, 58.45], [10.6, 58.85], [10.85, 59.0]];

/* ------------------------------------------------------- the far rear */

/** The Soviet north-east beyond any of these maps' edges, from the Barents Sea to Lake Ilmen (cut to each map). */
export const SOVIET_NE: LonLat[] = [[45, 72], [45, 58.5], [28.25, 58.5]];

/* -------------------------------------------------------------- places */

export const NORDIC_RIVERS: LonLat[][] = [
  // Svir
  [[35.4, 61.02], [34.17, 60.91], [33.55, 60.73], [32.95, 60.6]],
  // Vuoksi
  [[28.78, 61.2], [29.4, 61.05], [29.85, 60.78], [30.25, 60.6]],
  // Neva
  [[31.03, 59.95], [30.6, 59.85], [30.32, 59.94], [30.2, 59.93]],
  // Kemijoki
  [[27.43, 66.71], [26.5, 66.55], [25.72, 66.5], [25.2, 66.1], [24.55, 65.74]],
  // Ounasjoki
  [[23.9, 68.2], [24.6, 67.6], [24.9, 67.1], [25.72, 66.5]],
  // Tana
  [[25.85, 69.4], [27.0, 69.9], [27.9, 70.08], [28.2, 70.4]],
  // Glomma
  [[11.4, 62.57], [11.0, 61.9], [11.56, 60.88], [12.0, 60.19], [11.4, 59.75], [10.95, 59.2]],
  // Gudbrandsdalslågen
  [[9.1, 62.07], [9.53, 61.77], [10.47, 61.12]],
];

export const NORDIC_CITIES: { name: string; at: LonLat; capital?: boolean }[] = [
  { name: "Helsinki", at: [24.94, 60.17], capital: true },
  { name: "Oslo", at: [10.75, 59.91], capital: true },
  { name: "Copenhagen", at: [12.57, 55.68], capital: true },
  { name: "Stockholm", at: [18.07, 59.33], capital: true },
  { name: "Leningrad", at: [30.32, 59.94] },
  { name: "Viipuri", at: [28.75, 60.71] },
  { name: "Petrozavodsk", at: [34.36, 61.79] },
  { name: "Murmansk", at: [33.08, 68.97] },
  { name: "Kandalaksha", at: [32.41, 67.15] },
  { name: "Belomorsk", at: [34.43, 64.52] },
  { name: "Sortavala", at: [30.7, 61.7] },
  { name: "Mikkeli", at: [27.27, 61.69] },
  { name: "Oulu", at: [25.47, 65.01] },
  { name: "Rovaniemi", at: [25.72, 66.5] },
  { name: "Tornio", at: [24.15, 65.85] },
  { name: "Kemi", at: [24.56, 65.74] },
  { name: "Ivalo", at: [27.54, 68.66] },
  { name: "Muonio", at: [23.68, 67.95] },
  { name: "Petsamo", at: [31.35, 69.55] },
  { name: "Kirkenes", at: [30.05, 69.73] },
  { name: "Vardø", at: [31.1, 70.37] },
  { name: "Hammerfest", at: [23.68, 70.66] },
  { name: "Alta", at: [23.27, 69.97] },
  { name: "Tromsø", at: [18.96, 69.65] },
  { name: "Narvik", at: [17.43, 68.44] },
  { name: "Bodø", at: [14.4, 67.28] },
  { name: "Mo", at: [14.14, 66.31] },
  { name: "Namsos", at: [11.5, 64.47] },
  { name: "Trondheim", at: [10.4, 63.43] },
  { name: "Åndalsnes", at: [7.69, 62.57] },
  { name: "Bergen", at: [5.32, 60.39] },
  { name: "Stavanger", at: [5.73, 58.97] },
  { name: "Kristiansand", at: [8.0, 58.15] },
  { name: "Elverum", at: [11.56, 60.88] },
];

export const NORDIC_LABELS: MapLabel[] = [
  { text: "Barents Sea", at: [36.0, 70.2], kind: "sea" },
  { text: "Norwegian Sea", at: [7.0, 66.5], kind: "sea" },
  { text: "North Sea", at: [5.5, 56.5], kind: "sea" },
  { text: "Skagerrak", at: [9.0, 57.9], kind: "sea" },
  { text: "Gulf of Bothnia", at: [20.6, 62.3], kind: "sea" },
  { text: "Gulf of Finland", at: [26.0, 59.75], kind: "sea" },
  { text: "White Sea", at: [37.5, 65.6], kind: "sea" },
  { text: "Lake Ladoga", at: [31.4, 60.85], kind: "sea" },
  { text: "Lake Onega", at: [35.3, 61.6], kind: "sea" },
  { text: "Finland", at: [26.4, 63.2], kind: "country" },
  { text: "Sweden", at: [15.8, 63.0], kind: "country" },
  { text: "Norway", at: [9.2, 61.6], kind: "country" },
  { text: "Denmark", at: [9.2, 56.2], kind: "country" },
  { text: "Karelia", at: [33.0, 63.6], kind: "region" },
  { text: "Lapland", at: [26.5, 67.6], kind: "region" },
  { text: "Finnmark", at: [25.0, 70.0], kind: "region" },
  { text: "Kola", at: [35.5, 68.0], kind: "region" },
  { text: "Karelian Isthmus", at: [29.6, 60.45], kind: "region" },
];

/** Places, cities and labels inside a box. */
export const within = <T extends { at: LonLat }>(list: T[], b: { lon0: number; lon1: number; lat0: number; lat1: number }) => list.filter((x) => x.at[0] >= b.lon0 && x.at[0] <= b.lon1 && x.at[1] >= b.lat0 && x.at[1] <= b.lat1);
