/**
 * Allied-held ground in China, Burma and India, March 1942 – October 1944,
 * for the China Burma India Theater map: India with Ceylon, Burma while it
 * was held, the Allied foothold in northern Burma from 1944, and the China
 * of the Nationalist government and the Communist base areas (all Chinese
 * ground the Japanese did not hold), west to the edge of Tibet.
 *
 * India's northern borders, Nepal and Bhutan (drawn with India, not apart)
 * and the line between China and Tibet are generalised to some 50 km from
 * Natural Earth's boundaries; Burma's from j-borders.ts. The Japanese-held
 * ground in China follows the outlines of the Second Sino-Japanese War
 * scene (copied here, not imported, so the scenes stay apart), with the
 * Ichi-go lines of August and October 1944 added. Everything is approximate.
 */
import type { LonLat } from "../../types";
import { BURMA_CHINA, BURMA_LAOS, CHINA_INDOCHINA, INDIA_BURMA, THAI_BURMA } from "./j-borders";
import { ring, rev } from "./j-shapes";

/* ------------------------------------------------------------------- India */

// The bbox's west edge (70°E) north to the Afghan border, the Karakoram, Ladakh, Nepal, Sikkim, Bhutan and the McMahon line to Burma.
const INDIA_NORTH: LonLat[] = [[70.0, 20.5], [70.0, 34.0], [71.0, 34.8], [71.8, 35.9], [73.0, 36.9], [74.6, 37.05], [75.9, 36.7], [77.0, 35.7], [78.0, 35.3], [78.3, 34.2], [78.8, 33.0], [78.7, 32.0], [79.2, 31.3], [80.2, 30.6], [81.0, 30.2], [82.0, 30.0], [83.5, 29.2], [85.0, 28.6], [86.5, 28.0], [88.0, 27.9], [88.9, 27.6], [90.0, 28.2], [91.6, 27.95], [93.0, 27.9], [94.5, 29.0], [95.5, 29.2], [96.4, 28.9], [97.2, 28.25]];
// Round the Bay of Bengal, Ceylon and the Arabian Sea, from the Burma coast back to 70°E (over the sea).
const INDIA_SEA: LonLat[] = [[92.0, 20.3], [88.0, 19.0], [82.5, 14.0], [82.5, 7.5], [80.5, 5.4], [78.5, 7.0], [76.5, 7.5], [72.5, 12.0], [70.0, 17.0]];
// The India–Burma border, north to south.
const INDIA_BURMA_SOUTH = INDIA_BURMA.filter(([, y]) => y < 26.0); // from Manipur south to the coast
// (Without the corner with China, which the China rings start from.)
const INDIA_BURMA_NORTH: LonLat[] = rev(INDIA_BURMA.filter(([, y]) => y >= 26.0 && y < 28.4));

/** India and Ceylon, behind the Burma border. */
export const INDIA: LonLat[] = ring(INDIA_NORTH, INDIA_BURMA_NORTH, rev(INDIA_BURMA_SOUTH), INDIA_SEA);

/** India on 17 April 1944, less the Japanese incursion into Manipur and the Naga hills (Kohima and the hills round the Imphal plain). */
export const INDIA_APR_1944: LonLat[] = ring(
  INDIA_NORTH,
  // The north Burma foothold: Fort Hertz and the Hukawng valley to Shaduzup (Ledo road), then back to the border at Pangsau.
  [[97.55, 28.3], [98.15, 27.6], [98.2, 27.0], [97.6, 26.7], [97.0, 26.6], [96.7, 26.15], [96.4, 26.1], [96.0, 26.6], [95.6, 26.8], [95.2, 26.6]],
  [[95.1, 26.0], [94.3, 25.8], [94.0, 25.62], [93.75, 25.3], [93.6, 24.9], [93.55, 24.3], [93.4, 24.0]],
  rev(INDIA_BURMA_SOUTH.filter(([, y]) => y < 24.0)),
  INDIA_SEA,
);
/** The Imphal plain, held by IV Corps while the Japanese surrounded it (April–June 1944). */
export const IMPHAL_PLAIN: LonLat[] = [[93.75, 24.45], [94.1, 24.45], [94.15, 24.95], [93.85, 25.1], [93.75, 24.9]];

/** India with northern Burma north of Myitkyina and Mogaung, taken by 3 August 1944. */
export const INDIA_AUG_1944: LonLat[] = ring(
  INDIA_NORTH,
  [[97.55, 28.3], [98.15, 27.6], [98.4, 26.8], [98.3, 26.2], [97.8, 25.3], [97.3, 25.15], [96.9, 25.15], [96.3, 25.6], [95.6, 26.0], [95.1, 26.0]],
  rev(INDIA_BURMA_SOUTH),
  INDIA_SEA,
);

/* ------------------------------------------------- India, Burma and China */

// From the Burma–India–China corner up the line between China and Tibet, round Qinghai, and east along the map's top (40°N).
const CHINA_WEST: LonLat[] = [[97.6, 28.45], [98.9, 29.5], [98.7, 32.6], [95.0, 33.8], [90.5, 35.6], [90.5, 38.3], [93.5, 40.0]];
// The Japanese line from the Yellow River bend to the coast south of Hangzhou Bay, December 1941 – April 1944 (Second Sino-Japanese War scene).
const WEST_NORTH: LonLat[] = [[110.16, 40.0], [111.0, 39.4], [110.8, 38.5], [110.7, 37.0], [110.6, 35.7], [110.4, 34.65]];
const YELLOW_RIVER_LINE: LonLat[] = [[111.5, 34.85], [112.8, 35.0], [113.6, 35.1]];
const YICHANG_NANCHANG: LonLat[] = [[113.75, 34.85], [114.2, 34.4], [114.6, 33.6], [115.6, 33.0], [116.5, 32.65], [116.1, 32.4], [115.2, 32.45], [114.4, 32.4], [113.8, 32.2], [113.2, 31.8], [112.6, 31.2], [112.2, 31.0], [111.4, 30.95], [111.1, 30.75], [111.3, 30.4], [112.3, 30.2], [113.0, 29.6], [113.3, 29.1], [114.2, 29.0], [115.0, 28.75], [115.6, 28.3], [116.2, 28.5], [116.4, 29.2], [116.9, 30.0], [117.6, 30.4], [118.3, 30.7], [118.6, 30.6]];
const NINGBO: LonLat[] = [[119.5, 30.5], [120.0, 30.0], [120.6, 29.85], [121.5, 29.7]];
const JINHUA: LonLat[] = [[119.3, 29.6], [119.7, 28.9], [120.3, 29.3], [120.6, 29.85], [121.5, 29.7]];
// The coast south to Indochina, over the sea outside the Japanese ports (holes): Fuzhou, Xiamen, Shantou, Guangzhou and Hong Kong, Hainan.
const CHINA_COAST: LonLat[] = [[121.95, 29.5], [121.5, 27.5], [120.6, 25.9], [119.0, 24.0], [117.6, 22.9], [114.8, 21.9], [113.0, 21.4], [111.6, 17.8], [108.1, 17.8], [108.1, 21.3]];
// The Ichi-go offensive: Henan (May 1944) and the Hunan corridor to Hengyang (August 1944).
const HENAN_1944: LonLat[] = [[110.16, 40.0], [111.0, 39.4], [110.8, 38.5], [110.7, 37.0], [110.6, 35.7], [110.4, 34.65], [111.0, 34.4], [111.3, 33.9], [112.0, 33.6], [112.8, 33.2], [113.4, 32.6], [113.2, 31.8], [112.6, 31.2], [112.2, 31.0], [111.4, 30.95], [111.1, 30.75], [111.3, 30.4], [112.3, 30.2]];
const HUNAN_AUG_1944: LonLat[] = [[112.4, 29.4], [112.1, 28.6], [112.0, 27.7], [112.2, 27.1], [112.6, 26.75], [113.0, 27.0], [113.6, 27.3], [114.0, 28.3], [114.4, 28.6], [115.0, 28.6], [115.6, 28.3], [116.2, 28.5], [116.4, 29.2], [116.9, 30.0], [117.6, 30.4], [118.3, 30.7], [118.6, 30.6]];
// October 1944: on to Lingling and Quanzhou in northern Guangxi.
const HUNAN_OCT_1944: LonLat[] = [[112.4, 29.4], [112.1, 28.6], [111.9, 27.7], [111.3, 27.2], [111.0, 26.4], [110.8, 25.8], [111.4, 25.6], [112.0, 26.1], [112.7, 26.6], [113.1, 26.6], [113.6, 27.3], [114.0, 28.3], [114.4, 28.6], [115.0, 28.6], [115.6, 28.3], [116.2, 28.5], [116.4, 29.2], [116.9, 30.0], [117.6, 30.4], [118.3, 30.7], [118.6, 30.6]];
// Yunnan's western edge: the Burma border while Burma was held; the Salween from May 1942; the line after the Chinese took Tengchong and Songshan (September 1944).
const YUNNAN_SALWEEN: LonLat[] = [[100.1, 21.7], [99.3, 22.1], [99.5, 22.9], [98.9, 23.2], [98.9, 23.4], [99.2, 24.5], [98.9, 25.4], [98.7, 26.2], [98.7, 26.8], [98.3, 27.6]];
const YUNNAN_OCT_1944: LonLat[] = [[100.1, 21.7], [99.3, 22.1], [99.5, 22.9], [98.9, 23.2], [98.9, 23.9], [98.8, 24.45], [98.4, 24.75], [97.85, 25.3], [98.6, 25.9], [98.7, 26.8], [98.3, 27.6]];

/** Japanese ports and islands on the China coast, holes in Free China. */
export const GUANGZHOU_HONG_KONG: LonLat[] = [[112.7, 23.6], [113.6, 23.9], [114.4, 23.3], [114.9, 22.75], [114.6, 22.1], [114.0, 22.1], [113.6, 22.45], [113.3, 22.6], [112.8, 22.95]];
export const XIAMEN: LonLat[] = [[117.95, 24.38], [118.25, 24.38], [118.25, 24.6], [117.95, 24.6]];
export const SHANTOU: LonLat[] = [[116.3, 23.25], [117.2, 23.2], [117.0, 23.75], [116.5, 23.8]];
export const HAINAN: LonLat[] = [[108.4, 18.05], [111.2, 18.05], [111.2, 19.9], [110.6, 20.17], [109.6, 20.17], [108.4, 19.7]];
export const FUZHOU: LonLat[] = [[119.0, 25.85], [119.8, 25.85], [119.8, 26.35], [119.0, 26.35]];
/** Guangzhou and the West River to Wuzhou (taken 22 September 1944), with Hong Kong. */
export const WEST_RIVER_OCT_1944: LonLat[] = [[111.2, 23.2], [111.2, 23.75], [112.6, 23.85], [113.6, 23.9], [114.4, 23.3], [114.9, 22.75], [114.6, 22.1], [114.0, 22.1], [113.6, 22.45], [113.3, 22.6], [112.2, 22.75]];

/** India, Burma north of the Sittang and Free China, one ground on 4 March 1942 (Rangoon was given up on 7 March). */
export const INDIA_BURMA_CHINA_MAR_1942: LonLat[] = ring(
  INDIA_NORTH,
  CHINA_WEST,
  WEST_NORTH,
  YELLOW_RIVER_LINE,
  YICHANG_NANCHANG,
  NINGBO,
  CHINA_COAST,
  CHINA_INDOCHINA,
  BURMA_LAOS.slice(1),
  THAI_BURMA.filter(([, y]) => y > 18.4),
  [[97.0, 18.3], [96.95, 17.25], [96.4, 16.2], [95.5, 15.6], [94.0, 15.6], [93.5, 18.0], [92.6, 20.0]],
  INDIA_SEA,
);

const china = (front: LonLat[][], yunnan: LonLat[]): LonLat[] => ring(CHINA_WEST, ...front, CHINA_COAST, CHINA_INDOCHINA, yunnan);
/** Free China from May 1942 (the Japanese across the Salween) to April 1944. */
export const CHINA_1942: LonLat[] = china([WEST_NORTH, YELLOW_RIVER_LINE, YICHANG_NANCHANG, NINGBO], YUNNAN_SALWEEN);
/** April 1944: Jinhua lost in 1942 (the Zhejiang–Jiangxi campaign). */
export const CHINA_APR_1944: LonLat[] = china([WEST_NORTH, YELLOW_RIVER_LINE, YICHANG_NANCHANG, JINHUA], YUNNAN_SALWEEN);
/** August 1944: Henan and the Hunan corridor to Hengyang lost. */
export const CHINA_AUG_1944: LonLat[] = china([HENAN_1944, HUNAN_AUG_1944, JINHUA], YUNNAN_SALWEEN);
/** October 1944: south to Lingling and Quanzhou; the Salween front pushed west. */
export const CHINA_OCT_1944: LonLat[] = china([HENAN_1944, HUNAN_OCT_1944, JINHUA], YUNNAN_OCT_1944);
