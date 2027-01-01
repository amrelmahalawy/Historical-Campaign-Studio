/**
 * The ground held on each date of the Soviet war with Japan, August 1945,
 * for the scenes soviet-invasion-of-manchuria (map 110–136°E, 38–54°N)
 * and soviet-japanese-war (110–157°E, 35–56°N).
 *
 * Traced by hand and generalised to some 20–50 km:
 * - the borders of Manchukuo, Korea and Mengjiang from Glantz, August Storm
 *   (Leavenworth Papers 7, 1983), map 8 (p. 27, "Kwantung Army
 *   Dispositions") and map 17 (pp. 74–75), read in the archive.org scan;
 * - the Soviet lines of 15 and 20 August from map 17, right half (p. 75,
 *   the lines of 15 and 20 August), checked against the dates in the text
 *   (pp. 100–106, 125, 129, 136–138, 147);
 * - the line in north China, and the line between the Soviet and the
 *   Japanese ground in September, copied from second-sino-japanese-war.ts
 *   so the two scenes agree.
 * Every outline is approximate. The Chinese ground west of the Japanese
 * line in Shanxi and Suiyuan, and the guerrilla base areas behind it, are
 * not shaded (as in the Sino-Japanese War scene).
 *
 * Each date's Soviet and Japanese ground share one line (the FRONT pieces),
 * so they meet without gap or overlap. Pockets still holding out (Hailar,
 * Hutou, Tungning) are Japanese rings and holes in the Soviet ground until
 * their sourced fall.
 */
import type { LonLat } from "../../types";
import { ring, rev } from "./j-shapes";

/* ----------------------------------------------- the border on 9 August */

// Mengjiang, Manchukuo and Korea against Mongolia and the Soviet Union, from the map's west edge to the Tumen mouth:
// the Mongolian border, round Hulunbuir, the Argun, the Amur, the Ussuri, Lake Khanka and the Tumen.
export const BORDER: LonLat[] = [
  [110, 42.6], [111.9, 43.6], [113.5, 45.0], [116.0, 45.6], [117.0, 46.0], [118.5, 46.7], [119.9, 46.7], [119.7, 47.4], [118.5, 47.8], [117.4, 47.6], [115.7, 47.8], [116.25, 49.0], [116.7, 49.85], [117.8, 49.55],
  [119.2, 50.3], [120.1, 51.7], [121.4, 53.3], [123.3, 53.55], [124.6, 53.2], [125.6, 53.1], [126.6, 51.9], [127.5, 50.2], [128.8, 49.5], [130.7, 48.9], [132.5, 47.75], [134.8, 48.35],
  [134.2, 47.3], [133.9, 46.3], [133.1, 45.1], [132.1, 45.3], [131.9, 44.95], [131.3, 44.75], [131.15, 44.2], [131.3, 43.4], [131.0, 42.9], [130.7, 42.4], [130.65, 42.3],
];

/* ------------------------------------------------ the line of 15 August */

// Map 17's line of 15 August: the Cavalry-Mechanised Group at Kangbao and Dolonnor, 17th Army short of Chihfeng, 6th Guards Tank Army
// over the Grand Khingan at Lupei and Tuchuan, 39th Army at Wangyemiao (taken that day, p. 100), Halung-Arshaan still Japanese;
// 36th Army round Hailar to the passes west of Pokotu (held to the 17th, p. 106); 2d Red Banner Army south of Blagoveshchensk;
// 15th Army up the Sungari short of Chiamussu (taken on the 16th, p. 147); 1st Far Eastern Front past Poli and Linkou to the
// Mutan river at Mutanchiang (cleared on the 16th, p. 125); 25th Army in the ports of Unggi and Najin.
export const FRONT_15: LonLat[] = [
  [110, 41.9], [112.5, 41.9], [114.4, 41.95], [115.5, 42.45], [116.6, 42.1], [117.6, 42.85], [118.2, 43.3], [119.8, 43.8], [120.9, 44.3], [121.6, 45.2], [122.4, 45.85], [122.15, 46.5], [121.2, 46.9], [120.15, 47.0], [119.9, 46.7],
  [119.7, 47.4], [118.5, 47.8], [117.4, 47.6], [115.7, 47.8], [116.25, 49.0], [116.7, 49.85], [117.8, 49.55],
  [118.4, 49.25], [119.3, 48.95], [120.5, 48.95], [121.4, 48.7], [121.0, 49.6], [120.3, 50.3], [119.52, 50.8],
  [120.1, 51.7], [121.4, 53.3], [123.3, 53.55], [124.6, 53.2], [125.6, 53.1], [126.6, 51.9],
  [127.23, 50.71], [126.85, 50.2], [126.9, 49.45], [127.5, 49.25], [128.0, 49.55], [128.15, 49.85],
  [128.8, 49.5], [130.7, 48.9], [131.6, 48.3],
  [130.9, 47.4], [130.65, 46.95], [130.9, 46.4], [130.2, 45.85], [130.0, 45.3], [129.85, 44.75], [130.0, 44.3], [129.9, 43.6], [130.05, 43.25], [130.2, 42.9], [130.1, 42.4], [130.15, 41.85],
];

// Fortified regions that held out behind the Soviet lines: Hailar to 18 August (p. 106), Hutou to 18 August (p. 129),
// Tungning to 25–26 August (p. 138). Small boxes round the forts, approximate.
export const HAILAR: LonLat[] = [[119.55, 49.1], [119.95, 49.1], [119.95, 49.33], [119.55, 49.33]];
export const HUTOU: LonLat[] = [[133.45, 45.9], [133.62, 45.9], [133.62, 46.05], [133.45, 46.05]];
export const TUNGNING: LonLat[] = [[130.85, 43.95], [131.05, 43.95], [131.05, 44.15], [130.85, 44.15]];

/* ------------------------------------------------ the line of 20 August */

// North China and Mengjiang south of the Soviet line: Kalgan's outskirts (reached on the 18th, held to the 21st, p. 102),
// Jehol, and the coast at Shanhaikuan, reached by 17th Army on the 18th (p. 103). West to east.
export const NCHINA_20_EDGE: LonLat[] = [[110, 41.6], [112.0, 41.5], [113.6, 41.3], [114.6, 41.0], [115.4, 41.1], [116.2, 41.3], [117.0, 41.1], [117.7, 40.75], [118.5, 40.4], [119.3, 40.15], [119.75, 39.95]];
// South Manchuria and Korea south of the line: east of 17th Army's corridor, round Kailu and the Liaoxi corridor (not occupied
// until 1 September, p. 103), south of Tungliao (16 August, p. 104), round Mukden and Changchun (air-landed on the 19th,
// p. 104), Kirin and Tunhua (19 August, p. 136), Yenchi and Chongjin (19 August, p. 136). West to east.
export const SOUTH_20_EDGE: LonLat[] = [[120.05, 40.1], [119.7, 40.6], [119.75, 41.4], [119.6, 42.15], [120.4, 43.0], [121.2, 43.9], [121.9, 43.75], [122.6, 43.0], [123.1, 42.05], [123.3, 41.65], [123.7, 41.6], [124.0, 42.1], [124.7, 43.3], [125.3, 43.7], [125.9, 43.6], [126.5, 43.6], [127.3, 43.5], [128.1, 43.2], [128.9, 42.9], [129.4, 42.6], [129.45, 42.2], [129.55, 41.65], [129.85, 41.45]];
// North-central Manchuria, still not occupied on 20 August: between Changchun and Kirin, west of the Mutan and Sansing
// (19 August, p. 147), the Lesser Khingan south of 2d Red Banner Army, the upper Amur, and north of 36th Army's road through
// Pokotu and Chalantun to Tsitsihar (19 August, p. 106).
export const NORTH_20: LonLat[] = [
  [125.4, 44.2], [126.4, 44.2], [127.2, 44.3], [128.0, 44.25], [128.8, 44.55], [129.2, 45.1], [129.0, 45.8], [129.4, 46.4], [129.9, 46.9], [130.2, 47.6], [130.7, 48.9],
  [128.8, 49.5], [128.15, 49.85], [128.3, 49.2], [127.6, 48.7], [126.7, 48.9], [126.6, 49.9], [127.14, 50.88],
  [126.6, 51.9], [125.6, 53.1], [124.6, 53.2], [123.3, 53.55], [121.4, 53.3], [120.1, 51.7], [119.52, 50.8],
  [120.6, 50.2], [121.3, 49.5], [122.1, 49.0], [122.8, 48.55], [123.5, 48.1], [124.1, 47.8], [124.4, 47.4], [124.25, 46.7], [124.6, 45.4], [125.0, 44.4],
];
// Harbin: air-landed detachment on the 18th, joined by forward detachments and 15th Army's boats by the 20th (p. 136).
export const HARBIN: LonLat[] = [[126.45, 45.6], [126.85, 45.6], [126.85, 45.9], [126.45, 45.9]];

/* ---------------------------------------------- the line in September */

// The Japanese ground in north China after the Soviet advance (second-sino-japanese-war.ts, SEP_1945), west to east.
export const NCHINA_SEP_EDGE: LonLat[] = [[110, 41.47], [110.5, 41.5], [112.0, 41.3], [113.4, 41.0], [113.9, 40.7], [114.6, 40.4], [115.5, 40.4], [116.0, 40.45], [117.1, 40.62], [117.7, 40.22], [118.3, 40.37], [118.75, 40.28], [119.3, 40.15], [119.7, 39.95], [119.6, 39.6], [120.5, 38.5]];
// The Soviet ground's southern edge (second-sino-japanese-war.ts, SOVIET_SEP_1945), east to west, to the Mongolian border.
export const SOVIET_SEP_EDGE: LonLat[] = [[124.3, 38.0], [123.2, 38.1], [120.8, 38.6], [119.85, 39.7], [119.82, 40.02], [119.35, 40.25], [118.75, 40.38], [118.3, 40.47], [117.7, 40.32], [117.15, 40.72], [116.1, 40.55], [115.6, 41.0], [114.9, 41.15], [114.0, 41.2], [113.5, 41.3], [112.6, 42.0], [111.9, 43.6], [110, 42.6]];

/* ------------------------------------------------- the line in north China */

// The Japanese line in Shanxi and Suiyuan (second-sino-japanese-war.ts, WEST_NORTH), south to north, to the map's west edge.
export const CHINA_38: LonLat[] = [[110.77, 38], [110.8, 38.5], [111.0, 39.4], [110, 40.11]];
export const CHINA_35: LonLat[] = [[110.47, 35], [110.6, 35.7], [110.7, 37.0], [110.8, 38.5], [111.0, 39.4], [110, 40.11]];

/* ------------------------------------ the rings of the Manchurian map (38–54°N) */

const M_EAST: LonLat[] = [[136, 38], [136, 54], [110, 54]];

export const M_JAPAN = {
  "1945-08-09": [ring(BORDER, [[131.2, 42.0], [132, 38]], CHINA_38)],
  "1945-08-15": [ring(FRONT_15, [[131.0, 41.2], [132, 38]], CHINA_38), HAILAR, HUTOU, TUNGNING],
  "1945-08-20": [
    ring(NCHINA_20_EDGE, [[119.9, 39.6], [120.6, 38]], CHINA_38),
    ring(SOUTH_20_EDGE, [[130.6, 40.5], [131.0, 38.0], [120.9, 38.0], [120.3, 39.6]]),
    NORTH_20,
    HARBIN,
    TUNGNING,
  ],
  "1945-09-02": [ring(NCHINA_SEP_EDGE, [[123, 38.0]], CHINA_38)],
};

export const M_SOVIET = {
  "1945-08-09": [ring(BORDER, [[131.2, 42.0], [132, 38]], M_EAST)],
  "1945-08-15": [ring(FRONT_15, [[131.0, 41.2], [132, 38]], M_EAST), HAILAR, HUTOU, TUNGNING],
  "1945-08-20": [ring([[110, 54], [136, 54], [136, 38], [131.0, 38.0], [130.6, 40.5]], rev(SOUTH_20_EDGE), rev(NCHINA_20_EDGE)), NORTH_20, HARBIN, TUNGNING],
  "1945-09-02": [ring([[110, 54], [136, 54], [136, 38]], SOVIET_SEP_EDGE)],
};

/* ---------------------------------- the rings of the whole war's map (35–56°N) */

// Japan's home islands north of 35°N, drawn over the sea round Honshu and Hokkaido (and the Habomai islets), west coast first.
const JAPAN_WEST: LonLat[] = [[131.8, 35.0], [132.8, 36.5], [135.0, 36.0], [136.5, 37.6], [137.8, 38.5], [139.3, 40.5], [139.0, 41.5], [139.2, 42.3], [140.0, 43.4], [140.6, 44.2], [140.7, 45.5], [141.7, 45.62], [142.5, 45.4], [144.5, 44.5]];
const JAPAN_PACIFIC: LonLat[] = [[145.0, 42.6], [143.6, 41.6], [142.5, 40.2], [142.4, 39.0], [141.5, 37.5], [141.2, 36.5], [141.2, 35.0]];
// Through the Nemuro strait between Hokkaido and Kunashir, east of the Habomai islets (taken only after 2 September).
const NEMURO: LonLat[] = [[145.6, 44.45], [145.42, 44.0], [145.37, 43.68], [145.6, 43.5], [145.87, 43.45], [146.28, 43.55], [146.28, 43.0]];
// Round the Kuril chain from Kunashir to Shumshu, Okhotsk side north-east, Pacific side back.
const KURILS: LonLat[] = [[145.3, 44.6], [146.8, 45.3], [148.5, 46.0], [151.0, 47.5], [153.5, 48.8], [154.8, 50.0], [155.2, 50.95], [156.45, 50.95], [156.7, 50.6], [157, 50.2], [157, 49.6], [154.0, 48.0], [151.0, 46.0], [148.5, 44.5], [146.5, 43.0]];
export const JAPAN_AND_KURILS: LonLat[] = ring(JAPAN_WEST, KURILS, JAPAN_PACIFIC);
export const JAPAN_ONLY: LonLat[] = ring(JAPAN_WEST, NEMURO, JAPAN_PACIFIC);
// Karafuto, Japanese Sakhalin south of 50°N.
export const KARAFUTO: LonLat[] = [[141.4, 46.0], [142.2, 45.82], [143.6, 45.95], [145.0, 48.8], [144.2, 50.0], [141.6, 50.0], [141.4, 47.0]];
// Korea south of the 38th parallel, still Japanese on 2 September (the Americans landed on 8 September).
export const KOREA_SOUTH: LonLat[] = [[124.0, 35.0], [124.3, 38.0], [131.0, 38.0], [131.0, 35.0]];

// The Soviet ground's sea edge from the Sea of Japan up the Tatar strait, across Sakhalin on the 50th parallel, and north of the Kurils to Kamchatka.
const SOV_EAST: LonLat[] = [[135.0, 42.0], [138.6, 44.0], [140.0, 45.9], [140.6, 47.0], [140.9, 50.05], [144.6, 50.05], [155.0, 51.05], [156.4, 51.05], [156.6, 50.9], [157, 50.8]];
// In September: round Hokkaido's north and east coasts, through the Nemuro strait, to the map's east edge.
const SOV_EAST_SEP: LonLat[] = [[131.0, 38.0], [135.0, 42.0], [138.6, 44.0], [140.0, 45.9], [141.9, 45.75], [142.6, 45.5], [144.6, 44.65], [145.7, 44.5], [145.5, 44.0], [145.45, 43.7], [145.65, 43.55], [145.9, 43.53], [146.36, 43.63], [146.36, 43.0], [157, 43.0]];

export const W_JAPAN = {
  "1945-08-09": [ring(BORDER, [[131.2, 42.0], [131.0, 35.0]], CHINA_35), JAPAN_AND_KURILS, KARAFUTO],
  "1945-08-15": [ring(FRONT_15, [[131.0, 41.2], [131.0, 35.0]], CHINA_35), HAILAR, HUTOU, TUNGNING, JAPAN_AND_KURILS, KARAFUTO],
  "1945-08-20": [
    ring(NCHINA_20_EDGE, [[119.9, 39.6], [120.4, 38.3], [122.8, 37.6], [123.6, 35.0]], CHINA_35),
    ring(SOUTH_20_EDGE, [[130.6, 40.5], [131.0, 35.0], [124.0, 35.0], [123.4, 37.8], [121.0, 38.5], [120.3, 39.6]]),
    NORTH_20,
    HARBIN,
    TUNGNING,
    JAPAN_AND_KURILS,
    KARAFUTO,
  ],
  "1945-09-02": [ring(NCHINA_SEP_EDGE, [[122.8, 37.6], [123.6, 35.0]], CHINA_35), KOREA_SOUTH, JAPAN_ONLY],
};

export const W_SOVIET = {
  "1945-08-09": [ring(BORDER, [[131.2, 42.0]], SOV_EAST, [[157, 56], [110, 56]])],
  "1945-08-15": [ring(FRONT_15, [[131.0, 41.2]], SOV_EAST, [[157, 56], [110, 56]]), HAILAR, HUTOU, TUNGNING],
  "1945-08-20": [ring([[157, 56], [110, 56]], NCHINA_20_EDGE, SOUTH_20_EDGE, [[130.6, 40.5]], SOV_EAST), NORTH_20, HARBIN, TUNGNING],
  "1945-09-02": [ring([[157, 56], [110, 56]], rev(SOVIET_SEP_EDGE), [[131.0, 38.0]], SOV_EAST_SEP.slice(1))],
};
