/**
 * The ground held in Burma and on its borders, 1942–45, for the Burma
 * Campaign map (bbox 88–102°E, 9–29°N): one Japanese ring a phase (Burma's
 * Japanese-held part with Thailand, the Laos border country and, from May
 * 1942 to the end of 1944, Yunnan west of the Salween), and the Allied
 * rings (Burma's Allied-held part, India, China).
 *
 * Each phase's line is traced by hand from the places and dates in the
 * CMH Chronology 1941–1945 and Romanus and Sunderland, Stilwell's Mission
 * to China, and is approximate to some 20–40 km. The rings run over the
 * sea where they can; fills are clipped to the land.
 */
import type { LonLat } from "../../types";
import { BURMA_CHINA, BURMA_LAOS, INDIA_BURMA, THAI_BURMA } from "./j-borders";
import { BURMA_TAVOY } from "./j-seasia";
import { IMPHAL_PLAIN, INDIA, INDIA_APR_1944, INDIA_AUG_1944 } from "./j-cbi";
import { box, clip, rev, ring } from "./j-shapes";

const BBOX = { lon0: 88, lon1: 102, lat0: 9, lat1: 29 };

// The Laos border country and Thailand's coasts, from the Burma–Laos–China corner round to the Andaman Sea (over the sea).
const EAST_TAIL: LonLat[] = [[101.7, 21.2], [102.0, 21.92], [102.0, 9.0], [98.3, 9.0], [97.8, 9.6], [97.3, 13.5]];
// Burma's coast, from Tenasserim round the delta to Arakan (over the sea).
const DELTA_ARAKAN: LonLat[] = [[96.0, 15.4], [94.0, 15.6], [93.5, 18.0], [92.6, 20.0]];
// Yunnan's edge on the Salween, north to south, from the Burma–China–Tibet corner (May 1942 – December 1944).
const SALWEEN_SOUTH: LonLat[] = [[97.6, 28.45], [98.3, 27.6], [98.7, 26.8], [98.7, 26.2], [98.9, 25.4], [99.2, 24.5], [98.9, 23.4], [98.9, 23.2], [99.5, 22.9], [99.3, 22.1], [100.1, 21.7], [101.15, 21.55]];
const BORDER_FROM = (lat: number) => THAI_BURMA.filter(([, y]) => y >= lat);

/* ------------------------------------------------------------------ lines */

/** The front on 8 March 1942, west to east: north of Rangoon and Pegu to the Sittang and the Thai border. */
const L_MAR_1942: LonLat[] = [[94.3, 17.3], [95.5, 17.75], [96.4, 17.95], [96.95, 18.0], [97.4, 18.5], [97.75, 18.6]];
/** 21 March 1945: Ramree and An, the Irrawaddy below Chauk, Meiktila, Mandalay, Lashio, to the China border. */
const L_MAR_1945: LonLat[] = [[93.6, 18.7], [94.2, 19.5], [94.9, 20.6], [95.5, 20.6], [95.9, 20.7], [96.2, 21.0], [96.6, 21.7], [97.2, 22.3], [97.9, 22.6], [98.6, 22.8], [99.5, 22.9]];
/** 3 May 1945: the Sittang, the hills east of Toungoo and the Shan plateau to the China border. */
const L_MAY_1945: LonLat[] = [[97.0, 16.9], [96.95, 17.25], [96.85, 18.2], [96.6, 19.0], [96.6, 20.2], [96.9, 20.8], [97.8, 21.8], [98.8, 22.3], [99.3, 22.1]];

/* ---------------------------------------------------------- Allied rings */

const INDIA_B = clip(INDIA, BBOX);
/** China in the map: Yunnan to the Burma border. */
const CHINA_FULL: LonLat[] = ring([[98.28, 29.0], [102.0, 29.0], [102.0, 21.92], [101.7, 21.2], [101.15, 21.55]], rev(BURMA_CHINA));
/** China in the map behind the Salween. */
const CHINA_SALWEEN: LonLat[] = ring([[98.28, 29.0], [102.0, 29.0], [102.0, 21.92], [101.7, 21.2], [101.15, 21.55]], rev(SALWEEN_SOUTH));
const BURMA_MAR_1942: LonLat[] = ring(INDIA_BURMA, BURMA_CHINA, BURMA_LAOS, BORDER_FROM(18.6), rev(L_MAR_1942), [[93.5, 18.0], [92.6, 20.0]]);
const BURMA_MAR_1945: LonLat[] = ring(INDIA_BURMA, BURMA_CHINA.filter(([, y]) => y >= 22.9), rev(L_MAR_1945), [[92.6, 20.0]]);
const BURMA_MAY_1945: LonLat[] = ring(INDIA_BURMA, BURMA_CHINA.filter(([, y]) => y >= 22.0 && !(y < 22.9 && y > 22.2)), rev(L_MAY_1945), [[96.4, 16.2], [95.5, 15.6], [94.0, 15.6], [93.5, 18.0], [92.6, 20.0]]);
/** The Pegu Yomas, where the Japanese 28th Army was cut off from May to July 1945. */
export const PEGU_YOMAS: LonLat[] = [[95.4, 18.0], [96.2, 18.0], [96.3, 19.3], [95.7, 19.6], [95.35, 19.0]];
/** The Andaman Islands, Japanese from March 1942. */
const ANDAMANS: LonLat[] = box(92.2, 10.5, 93.2, 13.8);

/* --------------------------------------------------------- Japanese rings */

const JAPAN_JAN_1942: LonLat[] = ring(BURMA_LAOS, THAI_BURMA.filter(([, y]) => y > 15.0), [[98.69, 14.6], [97.0, 14.6]], [[97.3, 13.5], [97.8, 9.6], [98.3, 9.0], [102.0, 9.0], [102.0, 21.92], [101.7, 21.2]]);
const JAPAN_MAR_1942: LonLat[] = ring(L_MAR_1942, rev(BORDER_FROM(18.6)), rev(BURMA_LAOS), EAST_TAIL, DELTA_ARAKAN.slice(0, 2));
const JAPAN_ALL_BURMA: LonLat[] = ring(INDIA_BURMA, SALWEEN_SOUTH, EAST_TAIL, DELTA_ARAKAN);
const JAPAN_APR_1944: LonLat[] = ring(
  INDIA_BURMA.filter(([, y]) => y <= 24.0),
  [[93.55, 24.3], [93.6, 24.9], [93.75, 25.3], [94.0, 25.62], [94.3, 25.8], [95.1, 26.0]],
  [[95.2, 26.6], [95.6, 26.8], [96.0, 26.6], [96.4, 26.1], [96.7, 26.15], [97.0, 26.6], [97.6, 26.7], [98.2, 27.0]],
  SALWEEN_SOUTH.slice(2),
  EAST_TAIL,
  DELTA_ARAKAN,
);
const JAPAN_AUG_1944: LonLat[] = ring(
  INDIA_BURMA.filter(([, y]) => y < 26.0),
  [[95.1, 26.0], [95.6, 26.0], [96.3, 25.6], [96.9, 25.15], [97.3, 25.15], [97.8, 25.3], [98.3, 26.2]],
  SALWEEN_SOUTH.slice(3),
  EAST_TAIL,
  DELTA_ARAKAN,
);
const JAPAN_MAR_1945: LonLat[] = ring(L_MAR_1945, [[99.3, 22.1], [100.1, 21.7], [101.15, 21.55]], EAST_TAIL, DELTA_ARAKAN.slice(0, 3));
const JAPAN_MAY_1945: LonLat[] = ring(L_MAY_1945, [[100.1, 21.7], [101.15, 21.55]], EAST_TAIL, [[97.25, 15.6]]);

/** The ground of each force at each phase of the Burma Campaign scene. */
export const B_ALLIES: Record<string, LonLat[][]> = {
  "1942-01-20": [BURMA_TAVOY, INDIA_B, CHINA_FULL],
  "1942-03-08": [BURMA_MAR_1942, INDIA_B, CHINA_FULL],
  "1942-05-20": [INDIA_B, CHINA_SALWEEN],
  "1944-04-17": [clip(INDIA_APR_1944, BBOX), IMPHAL_PLAIN, CHINA_SALWEEN],
  "1944-08-03": [clip(INDIA_AUG_1944, BBOX), CHINA_SALWEEN],
  "1945-03-21": [BURMA_MAR_1945, INDIA_B, CHINA_FULL],
  "1945-05-03": [BURMA_MAY_1945, PEGU_YOMAS, INDIA_B, CHINA_FULL],
};
export const B_JAPAN: Record<string, LonLat[][]> = {
  "1942-01-20": [JAPAN_JAN_1942],
  "1942-03-08": [JAPAN_MAR_1942],
  "1942-05-20": [JAPAN_ALL_BURMA, ANDAMANS],
  "1944-04-17": [JAPAN_APR_1944, IMPHAL_PLAIN, ANDAMANS],
  "1944-08-03": [JAPAN_AUG_1944, ANDAMANS],
  "1945-03-21": [JAPAN_MAR_1945, ANDAMANS],
  "1945-05-03": [JAPAN_MAY_1945, PEGU_YOMAS, ANDAMANS],
};
