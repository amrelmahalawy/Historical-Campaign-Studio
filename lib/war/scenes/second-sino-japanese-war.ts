/*
  The Second Sino-Japanese War, 7 July 1937 – 9 September 1945 (Task 8d),
  as one operational scene over all of China: eleven dated phases from
  the Marco Polo Bridge to the surrender at Nanjing.

  Only the ground held by Japan and its client states is shaded, with
  (from 9 September 1945) the ground the Soviet and Mongolian armies had
  taken in August. It is drawn by hand, generalised to some 30–80 km,
  around the cities and railways the sources name as taken or lost at
  each date. The guerrilla base areas behind the Japanese lines (the
  Communist border regions in the north, the Dabie mountains, the New
  Fourth Army in northern Jiangsu, which is left as a notch) are not
  drawn, and Japanese control between the railways was often nominal:
  every outline is approximate. Manchukuo, Korea and Taiwan are shaded
  throughout; French Indochina, where Japanese troops were stationed
  from September 1940 under the Vichy administration, is not.

  Civilians are markers with sourced text, never targets: no operation's
  arrow ends within 20 km of one in the same phase, and nothing is shown
  happening to them (spec §11).
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import { CHINA_CITIES, CHINA_LAND, CHINA_RIVERS } from "./geo/d-china";

const TRCBI = "Romanus and Sunderland, Time Runs Out in CBI (1959), ch. V";
const WIKI = "Wikipedia, 'Second Sino-Japanese War'";

/* ------------------------------------------------ Japanese-held ground */

// Taiwan, the Pescadores and the southern Ryukyus (Japanese since 1895 and before).
const TAIWAN: LonLat[] = [[119.25, 22.5], [120.0, 21.6], [122.2, 21.6], [125.6, 23.9], [125.6, 25.2], [122.4, 25.5], [121.5, 25.7], [120.3, 25.0], [119.25, 23.8]];

// The Mongolian border from the map's north-east corner west (approximate), shared by every northern outline.
const MONGOL_BORDER: LonLat[] = [[126, 46], [117.0, 46.0], [116.0, 45.6], [113.5, 45.0], [111.9, 43.6]];

// July 1937: Manchukuo with Rehe, northern Chahar under the Mongol Military Government, the East Hebei zone to the Tanggu line, Korea.
const NORTH_1937: LonLat[] = [...MONGOL_BORDER, [112.3, 42.1], [113.45, 42.0], [113.45, 41.35], [114.3, 41.45], [115.0, 41.45], [115.6, 41.6], [116.45, 41.4], [116.6, 40.95], [116.62, 40.62], [116.6, 40.33], [116.65, 40.13], [116.66, 39.91], [117.0, 39.76], [117.3, 39.72], [117.82, 39.33], [118.2, 38.9], [120, 38.4], [123.0, 38.0], [126, 37.7]];
// August 1937: with Beiping and Tianjin.
const NORTH_AUG_1937: LonLat[] = [...MONGOL_BORDER, [112.3, 42.1], [113.45, 42.0], [113.45, 41.35], [114.3, 41.45], [115.0, 41.45], [115.6, 41.6], [116.45, 41.4], [116.6, 40.95], [116.2, 40.5], [115.95, 40.2], [115.95, 39.75], [116.3, 39.4], [117.0, 38.95], [117.6, 38.8], [118.3, 38.6], [120, 38.4], [123.0, 38.0], [126, 37.7]];
// December 1937: Mengjiang to Baotou, northern Shanxi to Taiyuan, Hebei to the Zhang river and the Shandong border.
const NORTH_DEC_1937: LonLat[] = [...MONGOL_BORDER, [110.0, 42.6], [108.5, 42.0], [108.5, 40.5], [109.6, 40.4], [111.2, 39.9], [112.0, 39.3], [112.2, 38.4], [112.3, 37.6], [113.0, 37.4], [113.8, 36.6], [114.35, 36.0], [115.4, 36.1], [116.3, 37.2], [117.5, 37.8], [118.5, 38.1], [120, 38.4], [123.0, 38.0], [126, 37.7]];

// The Hongkou sector of Shanghai's International Settlement, 13 August 1937.
const HONGKOU: LonLat[] = [[121.47, 31.24], [121.54, 31.25], [121.54, 31.28], [121.48, 31.28]];
// The Yangtze delta from Shanghai to Nanjing and Wuhu, 13 December 1937.
const DELTA_1937: LonLat[] = [[122.3, 31.0], [122.3, 31.55], [121.3, 31.75], [120.3, 31.95], [119.5, 32.3], [118.8, 32.2], [118.55, 32.0], [118.3, 31.4], [118.6, 31.0], [119.5, 30.9], [120.2, 30.45], [121.0, 30.6], [121.9, 30.8]];

// Pieces of the outline after north and centre joined at Xuzhou (May 1938).
const WEST_NORTH: LonLat[] = [[108.5, 42.0], [108.5, 40.5], [109.6, 40.4], [111.0, 39.4], [110.8, 38.5], [110.7, 37.0], [110.6, 35.7], [110.4, 34.65]];
const YELLOW_RIVER_LINE: LonLat[] = [[111.5, 34.85], [112.8, 35.0], [113.6, 35.1]];
// Up the coast from Hangzhou Bay, round the northern Jiangsu notch, to Shandong, Korea and the border.
const COAST_TO_NORTH: LonLat[] = [[122.3, 31.55], [121.3, 31.75], [120.3, 31.95], [119.5, 32.3], [118.9, 32.4], [118.4, 32.7], [118.0, 33.0], [117.8, 33.7], [117.7, 34.3], [118.3, 34.7], [118.6, 35.1], [119.3, 35.1], [123, 35.3], [126, 35.3], ...MONGOL_BORDER, [110.0, 42.6]];
const HANGZHOU_BAY: LonLat[] = [[119.5, 30.5], [120.0, 30.05], [121.0, 30.2], [122.3, 30.4]];
const NINGBO: LonLat[] = [[119.5, 30.5], [120.0, 30.0], [120.6, 29.85], [121.5, 29.7], [122.3, 29.8]];
const JINHUA: LonLat[] = [[119.3, 29.6], [119.7, 28.9], [120.3, 29.3], [120.6, 29.85], [121.5, 29.7], [122.3, 29.8]];

// 19 May 1938: Xuzhou taken, north and centre joined.
const MAY_1938: LonLat[] = [...WEST_NORTH, ...YELLOW_RIVER_LINE, [114.3, 35.0], [114.9, 34.6], [115.7, 34.0], [116.4, 33.9], [116.8, 33.2], [117.0, 32.4], [116.9, 31.85], [117.6, 31.15], [118.2, 31.0], [118.6, 30.6], ...HANGZHOU_BAY, ...COAST_TO_NORTH];
// From the Yellow River flood south-west round Xinyang and Wuhan, and east along the Yangtze (October 1938).
const WUHAN_1938: LonLat[] = [[113.75, 34.85], [114.2, 34.4], [114.6, 33.6], [115.6, 33.0], [116.5, 32.65], [116.1, 32.4], [115.2, 32.45], [114.4, 32.4], [113.8, 32.2], [113.6, 31.2], [113.5, 30.4], [113.8, 29.8], [114.6, 29.7], [115.4, 29.4], [115.8, 29.2], [116.3, 29.5], [116.9, 30.0], [117.6, 30.4], [118.3, 30.7], [118.6, 30.6]];
const OCT_1938: LonLat[] = [...WEST_NORTH, ...YELLOW_RIVER_LINE, ...WUHAN_1938, ...HANGZHOU_BAY, ...COAST_TO_NORTH];
// With Yichang, Yueyang and Nanchang (1939–40).
const YICHANG_NANCHANG: LonLat[] = [[113.75, 34.85], [114.2, 34.4], [114.6, 33.6], [115.6, 33.0], [116.5, 32.65], [116.1, 32.4], [115.2, 32.45], [114.4, 32.4], [113.8, 32.2], [113.2, 31.8], [112.6, 31.2], [112.2, 31.0], [111.4, 30.95], [111.1, 30.75], [111.3, 30.4], [112.3, 30.2], [113.0, 29.6], [113.3, 29.1], [114.2, 29.0], [115.0, 28.75], [115.6, 28.3], [116.2, 28.5], [116.4, 29.2], [116.9, 30.0], [117.6, 30.4], [118.3, 30.7], [118.6, 30.6]];
const AUG_1940: LonLat[] = [...WEST_NORTH, ...YELLOW_RIVER_LINE, ...YICHANG_NANCHANG, ...HANGZHOU_BAY, ...COAST_TO_NORTH];
const DEC_1941: LonLat[] = [...WEST_NORTH, ...YELLOW_RIVER_LINE, ...YICHANG_NANCHANG, ...NINGBO, ...COAST_TO_NORTH];
const APR_1944: LonLat[] = [...WEST_NORTH, ...YELLOW_RIVER_LINE, ...YICHANG_NANCHANG, ...JINHUA, ...COAST_TO_NORTH];

// After Ichi-Go, 10 December 1944: Henan, the Hunan corridor, Guangxi to the Indochina border, the West River to Guangzhou.
const DEC_1944: LonLat[] = [
  ...WEST_NORTH,
  [111.0, 34.4], [111.3, 33.9], [112.0, 33.6], [112.8, 33.2], [113.4, 32.6], [113.2, 31.8],
  [112.6, 31.2], [112.2, 31.0], [111.4, 30.95], [111.1, 30.75], [111.3, 30.4], [112.3, 30.2],
  [112.4, 29.4], [112.1, 28.6], [111.9, 27.7], [111.3, 27.2], [111.0, 26.4], [110.4, 25.8], [109.9, 25.3], [109.3, 24.8], [108.0, 24.7], [107.4, 24.2], [107.4, 23.2], [106.9, 22.6], [106.7, 22.05],
  [107.6, 22.2], [108.6, 22.55], [109.4, 23.0], [110.3, 23.2], [111.2, 23.25], [112.2, 22.75], [113.3, 22.6], [113.6, 22.45], [114.0, 22.1], [114.6, 22.1], [114.9, 22.75], [114.4, 23.3], [113.6, 23.9], [112.6, 23.85], [111.5, 23.95], [110.6, 24.1], [110.8, 24.6], [111.0, 25.2], [111.5, 25.75], [112.3, 26.1], [113.1, 26.6], [113.6, 27.3], [114.0, 28.3],
  [114.4, 28.6], [115.0, 28.6], [115.6, 28.3], [116.2, 28.5], [116.4, 29.2], [116.9, 30.0], [117.6, 30.4], [118.3, 30.7], [118.6, 30.6],
  ...JINHUA, ...COAST_TO_NORTH,
];
// August 1945: Guangxi given up; Laohekou, the Canton–Hankou railway and Ganzhou taken.
const SOUTH_1945: LonLat[] = [
  [111.0, 34.4], [111.3, 33.9], [112.0, 33.6], [111.4, 33.0], [111.5, 32.3], [112.2, 31.8],
  [112.6, 31.2], [112.2, 31.0], [111.4, 30.95], [111.1, 30.75], [111.3, 30.4], [112.3, 30.2],
  [112.4, 29.4], [112.1, 28.6], [111.9, 27.7], [111.3, 27.2], [111.0, 26.4], [111.6, 25.6], [112.6, 25.2], [113.1, 24.6], [112.9, 23.8], [112.2, 23.4], [112.6, 22.9],
  [113.3, 22.6], [113.6, 22.45], [114.0, 22.1], [114.6, 22.1], [114.9, 22.75], [114.4, 23.3], [114.2, 24.0], [114.0, 24.9], [114.6, 25.6], [115.3, 25.9], [115.2, 26.5], [114.3, 26.6], [113.8, 27.2], [114.0, 28.3],
  [114.4, 28.6], [115.0, 28.6], [115.6, 28.3], [116.2, 28.5], [116.4, 29.2], [116.9, 30.0], [117.6, 30.4], [118.3, 30.7], [118.6, 30.6],
  ...JINHUA,
];
const AUG_1945: LonLat[] = [...WEST_NORTH, ...SOUTH_1945, ...COAST_TO_NORTH];
// 9 September 1945: without Manchuria, Rehe, Chahar and Korea, taken by the Soviet and Mongolian armies.
const SEP_1945: LonLat[] = [
  [108.5, 41.2], [108.5, 40.5], [109.6, 40.4], [111.0, 39.4], [110.8, 38.5], [110.7, 37.0], [110.6, 35.7], [110.4, 34.65],
  ...SOUTH_1945,
  [122.3, 31.55], [121.3, 31.75], [120.3, 31.95], [119.5, 32.3], [118.9, 32.4], [118.4, 32.7], [118.0, 33.0], [117.8, 33.7], [117.7, 34.3], [118.3, 34.7], [118.6, 35.1], [119.3, 35.1], [123, 35.3],
  [123, 38.0], [120.5, 38.5], [119.6, 39.6], [119.7, 39.95], [119.3, 40.15], [118.75, 40.28], [118.3, 40.37], [117.7, 40.22], [117.1, 40.62], [116.0, 40.45], [115.5, 40.4], [114.6, 40.4], [113.9, 40.7], [113.4, 41.0], [112.0, 41.3], [110.5, 41.5],
];
const SOVIET_SEP_1945: LonLat[] = [[126, 46], [126, 38.0], [124.0, 38.0], [123.2, 38.1], [120.8, 38.6], [119.85, 39.7], [119.82, 40.02], [119.35, 40.25], [118.75, 40.38], [118.3, 40.47], [117.7, 40.32], [117.15, 40.72], [116.1, 40.55], [115.6, 41.0], [114.9, 41.15], [114.0, 41.2], [113.5, 41.3], [112.6, 42.0], [111.9, 43.6], [113.5, 45.0], [116.0, 45.6], [117.0, 46.0]];

// Separate holdings in the south.
const GUANGZHOU: LonLat[] = [[112.7, 23.6], [113.6, 23.9], [114.4, 23.3], [114.9, 22.75], [114.5, 22.6], [114.0, 22.56], [113.6, 22.45], [113.3, 22.6], [112.8, 22.95]];
const GUANGZHOU_HONG_KONG: LonLat[] = [[112.7, 23.6], [113.6, 23.9], [114.4, 23.3], [114.9, 22.75], [114.6, 22.1], [114.0, 22.1], [113.6, 22.45], [113.3, 22.6], [112.8, 22.95]];
const XIAMEN: LonLat[] = [[117.95, 24.38], [118.25, 24.38], [118.25, 24.6], [117.95, 24.6]];
const SHANTOU: LonLat[] = [[116.3, 23.25], [117.2, 23.2], [117.0, 23.75], [116.5, 23.8]];
const HAINAN: LonLat[] = [[108.4, 18.05], [111.2, 18.05], [111.2, 19.9], [110.6, 20.17], [109.6, 20.17], [108.4, 19.7]];
const NANNING: LonLat[] = [[108.2, 21.55], [108.95, 21.55], [108.8, 22.5], [108.6, 23.0], [108.1, 22.9], [108.0, 22.3]];
const FUZHOU: LonLat[] = [[119.0, 25.85], [119.8, 25.85], [119.8, 26.35], [119.0, 26.35]];
// West of the Salween and northern Burma (May 1942 to April 1944), and what was left in December 1944.
const SALWEEN: LonLat[] = [[97, 22.5], [98.9, 23.4], [99.2, 24.5], [98.9, 25.4], [98.7, 26.2], [97.6, 26.0], [97, 25.0]];
const SALWEEN_DEC: LonLat[] = [[97, 22.6], [98.5, 23.6], [98.3, 24.2], [97, 24.4]];

/* --------------------------------------------------------------- scene */

const data: OperationalData = {
  bbox: { lon0: 97, lon1: 126, lat0: 18, lat1: 46 },
  view: { lon0: 100, lon1: 126, lat0: 19, lat1: 45 },
  land: CHINA_LAND,
  rivers: CHINA_RIVERS,
  labels: [
    { text: "Manchukuo", at: [123.0, 43.6], kind: "country" },
    { text: "Mongolia", at: [104.5, 44.2], kind: "country" },
    { text: "Korea", at: [125.4, 40.3], kind: "country" },
    { text: "Sichuan", at: [103.6, 30.2], kind: "region" },
    { text: "Yunnan", at: [101.5, 24.5], kind: "region" },
    { text: "French Indochina", at: [104.5, 19.6], kind: "country" },
    { text: "Burma", at: [97.9, 21.0], kind: "country" },
    { text: "Taiwan", at: [121.0, 23.6], kind: "region" },
    { text: "Yellow Sea", at: [123.4, 35.0], kind: "sea" },
    { text: "East China Sea", at: [124.0, 28.5], kind: "sea" },
    { text: "South China Sea", at: [114.5, 19.5], kind: "sea" },
  ],
  cities: CHINA_CITIES,
  phases: [
    {
      date: "1937-07-07",
      source: `${WIKI}. Manchukuo, Rehe, northern Chahar and the East Hebei zone from modern maps of the boundaries of 1937, generalised; approximate`,
      front: { japan: [NORTH_1937, TAIWAN] },
      moves: [{ force: "japan", formation: "China Garrison Army and Kwantung Army reinforcements", path: [[117.6, 40.3], [117.1, 39.8], [116.55, 39.75]] }],
      battles: [
        { name: "Marco Polo Bridge", at: [116.213, 39.849], date: "1937-07-07" },
        { name: "Beiping–Tianjin", at: [116.8, 39.5], date: "1937-07-25", to: "1937-07-31" },
      ],
    },
    {
      date: "1937-08-13",
      source: `${WIKI} (Beiping and Tianjin taken at the end of July; fighting at Shanghai from 13 August). Approximate`,
      front: { japan: [NORTH_AUG_1937, HONGKOU, TAIWAN] },
      moves: [
        { force: "japan", formation: "Shanghai Expeditionary Army lands", path: [[122.2, 31.65], [121.7, 31.6], [121.35, 31.5]] },
        { force: "japan", formation: "10th Army lands at Hangzhou Bay", path: [[121.7, 30.4], [121.25, 30.75], [120.8, 31.0]] },
        { force: "japan", formation: "North China Area Army down the Beiping–Hankou railway", path: [[115.7, 39.2], [115.0, 38.2], [114.5, 37.2]] },
        { force: "japan", formation: "Kwantung Army's Chahar Expeditionary Force", path: [[115.2, 41.0], [113.4, 40.3], [111.8, 40.75]] },
      ],
      battles: [
        { name: "Shanghai", at: [121.45, 31.33], date: "1937-08-13", to: "1937-11-26" },
        { name: "Pingxingguan", at: [113.923, 39.321], date: "1937-09-25" },
        { name: "Taiyuan", at: [112.7, 38.4], date: "1937-09", to: "1937-11-09" },
        { name: "Nanjing", at: [118.85, 32.0], date: "1937-12-01", to: "1937-12-13" },
      ],
    },
    {
      date: "1937-12-13",
      source: `${WIKI} (Taiyuan taken on 9 November, Shanghai's defence broken on 26 November, Nanjing taken on 13 December). Approximate`,
      front: { japan: [NORTH_DEC_1937, DELTA_1937, TAIWAN] },
      moves: [
        { force: "japan", formation: "From the north on Xuzhou", path: [[117.0, 36.5], [117.3, 35.4], [117.6, 34.75]] },
        { force: "japan", formation: "From the south on Xuzhou", path: [[118.5, 32.45], [117.9, 33.05], [117.4, 33.8]] },
        { force: "china", formation: "Li Zongren's armies at Taierzhuang", path: [[116.9, 34.1], [117.35, 34.4], [117.62, 34.53]] },
      ],
      battles: [
        { name: "Nanjing", at: [118.85, 32.0], date: "1937-12-01", to: "1937-12-13" },
        { name: "Taierzhuang", at: [117.741, 34.595], date: "1938-03-24", to: "1938-04-07" },
      ],
    },
    {
      date: "1938-05-19",
      source: `${WIKI} (Xuzhou taken on 19 May; the Yellow River dykes broken on 9 June; Wuhan from June). Shandong shaded whole; approximate`,
      front: { japan: [MAY_1938, XIAMEN, TAIWAN] },
      moves: [
        { force: "japan", formation: "11th Army up the Yangtze", path: [[117.05, 30.55], [116.0, 29.8], [115.0, 30.15]] },
        { force: "japan", formation: "2nd Army north of the Dabie mountains", path: [[116.6, 31.75], [115.5, 32.15], [114.35, 32.1]] },
      ],
      battles: [
        { name: "Xuzhou", at: [117.18, 34.26], date: "1938-05-19", kind: "occupation" },
        { name: "Wuhan", at: [114.6, 30.3], date: "1938-06-11", to: "1938-10-27" },
        { name: "Wanjialing", at: [115.6, 29.2], date: "1938-10-01", to: "1938-10-10" },
      ],
    },
    {
      date: "1938-10-25",
      source: `${WIKI} (Guangzhou taken on 21 October, Wuhan on 25–27 October). Approximate`,
      front: { japan: [OCT_1938, GUANGZHOU, XIAMEN, TAIWAN] },
      moves: [
        { force: "japan", formation: "11th Army on Nanchang", path: [[115.95, 29.6], [115.9, 29.1], [115.86, 28.78]] },
        { force: "japan", formation: "11th Army on Changsha", path: [[113.2, 29.3], [113.1, 28.8], [113.0, 28.4]] },
        { force: "japan", formation: "Landing at Qinzhou Bay and on to Nanning", path: [[108.6, 21.3], [108.5, 22.0], [108.4, 22.7]] },
      ],
      battles: [
        { name: "Guangzhou", at: [113.26, 23.13], date: "1938-10-12", to: "1938-10-21" },
        { name: "Wuhan", at: [114.6, 30.3], date: "1938-06-11", to: "1938-10-27" },
        { name: "Nanchang", at: [115.86, 28.68], date: "1939-03-17", to: "1939-05-09" },
        { name: "Changsha", at: [112.94, 28.23], date: "1939-09-17", to: "1939-10-06" },
        { name: "Kunlun Pass", at: [108.681, 23.095], date: "1939-12-18", to: "1940-01-11" },
        { name: "Zaoyang–Yichang", at: [112.0, 31.1], date: "1940-05-01", to: "1940-06-18" },
      ],
    },
    {
      date: "1940-08-20",
      source: `${WIKI} (Hainan taken in February 1939, Nanchang in March 1939, Shantou in June 1939, Nanning in November 1939, Yichang in June 1940; the Hundred Regiments Offensive from 20 August 1940). Approximate`,
      front: { japan: [AUG_1940, GUANGZHOU, XIAMEN, SHANTOU, HAINAN, NANNING, TAIWAN] },
      moves: [
        { force: "china", formation: "Eighth Route Army's Hundred Regiments Offensive", path: [[113.0, 38.4], [113.4, 38.0], [113.75, 37.9]] },
        { force: "japan", formation: "11th Army on Changsha again", path: [[113.2, 29.45], [113.05, 28.85], [112.97, 28.38]] },
      ],
      battles: [
        { name: "Hundred Regiments Offensive", at: [113.6, 37.85], date: "1940-08-20", to: "1940-12-05" },
        { name: "Shanggao", at: [114.92, 28.23], date: "1941-03-14", to: "1941-04-09" },
        { name: "Changsha", at: [112.94, 28.23], date: "1941-09-06", to: "1941-10-08" },
      ],
    },
    {
      date: "1941-12-08",
      source: `${WIKI} (Nanning given up in late 1940; Ningbo taken in April 1941; war with Britain and the United States from 8 December 1941; Hong Kong taken on 25 December). Approximate`,
      front: { japan: [DEC_1941, GUANGZHOU, XIAMEN, SHANTOU, HAINAN, TAIWAN] },
      moves: [{ force: "japan", formation: "23rd Army (38th Division) on Hong Kong", path: [[114.1, 22.85], [114.15, 22.6], [114.17, 22.42]] }],
      battles: [
        { name: "Hong Kong", at: [114.17, 22.3], date: "1941-12-08", to: "1941-12-25" },
        { name: "Changsha", at: [112.94, 28.23], date: "1941-12-24", to: "1942-01-15" },
      ],
    },
    {
      date: "1941-12-25",
      source: `${WIKI} (Hong Kong taken on 25 December 1941); Wikipedia, 'Battle of Hong Kong'. Hong Kong and the New Territories joined to the Guangzhou holding by hand; approximate`,
      front: { japan: [DEC_1941, GUANGZHOU_HONG_KONG, XIAMEN, SHANTOU, HAINAN, TAIWAN] },
      moves: [],
      battles: [{ name: "Changsha", at: [112.94, 28.23], date: "1941-12-24", to: "1942-01-15" }],
    },
    {
      date: "1942-05-06",
      source: `${WIKI}; Wikipedia, 'Battle of Yunnan-Burma Road' (the battle of the Salween River, 6–31 May 1942: the Japanese west of the Salween from May 1942). The ground west of the Salween and in northern Burma as in April 1944, approximate`,
      front: { japan: [DEC_1941, GUANGZHOU_HONG_KONG, XIAMEN, SHANTOU, HAINAN, SALWEEN, TAIWAN] },
      moves: [
        { force: "japan", formation: "Zhejiang–Jiangxi campaign", path: [[120.1, 30.15], [119.4, 29.35], [118.9, 28.98]] },
        { force: "japan", formation: "11th Army on Changde", path: [[112.3, 29.7], [111.95, 29.3], [111.75, 29.1]] },
      ],
      battles: [
        { name: "Salween River", at: [98.85, 24.98], date: "1942-05-06", to: "1942-05-31" },
        { name: "Zhejiang–Jiangxi", at: [118.87, 28.97], date: "1942-05-15", to: "1942-09-07" },
        { name: "Western Hubei", at: [111.3, 30.3], date: "1943-05-05", to: "1943-06-03" },
        { name: "Changde", at: [111.693, 29.035], date: "1943-11-02", to: "1943-12-20" },
      ],
    },
    {
      date: "1944-04-17",
      source: `${WIKI} (the Japanese across the Salween since May 1942; the Ichi-Go offensive from 17 April 1944). Approximate`,
      front: { japan: [APR_1944, GUANGZHOU_HONG_KONG, XIAMEN, SHANTOU, HAINAN, SALWEEN, TAIWAN] },
      moves: [
        { force: "japan", formation: "12th Army across the Yellow River (Ichi-Go)", path: [[113.75, 34.95], [113.2, 34.5], [112.5, 34.65]] },
        { force: "japan", formation: "11th Army down the Xiang", path: [[113.1, 29.2], [112.9, 28.0], [112.6, 27.0]] },
        { force: "japan", formation: "11th Army toward Guilin", path: [[111.6, 26.4], [111.0, 25.95], [110.6, 25.65]] },
        { force: "china", formation: "Y-Force across the Salween", path: [[99.3, 25.35], [98.85, 25.15], [98.55, 25.03]] },
      ],
      battles: [
        { name: "Central Henan", at: [113.2, 34.4], date: "1944-04-17", to: "1944-05-25" },
        { name: "Hengyang", at: [112.57, 26.89], date: "1944-06-22", to: "1944-08-08" },
        { name: "Guilin–Liuzhou", at: [109.9, 24.9], date: "1944-09", to: "1944-11-24" },
        { name: "Myitkyina", at: [97.4, 25.38], date: "1944-05-17", to: "1944-08-03" },
        { name: "Salween", at: [98.7, 24.8], date: "1944-05-11", to: "1945-01-27" },
      ],
    },
    {
      date: "1944-12-10",
      source: `${TRCBI}, pp. 142, 164–169 (the 13th Division took Tushan; the Japanese halted their incursion into Kweichow on 3 December; Nanning fell on 24 November; the forces in South China linked with those in Indochina on 10 December); ${WIKI} (Changsha, Hengyang, Guilin and Liuzhou taken; Fuzhou held from October 1944; Tengchong and Longling retaken). The Hunan–Guangxi corridor hand-drawn, approximate`,
      front: { japan: [DEC_1944, XIAMEN, SHANTOU, HAINAN, FUZHOU, SALWEEN_DEC, TAIWAN] },
      moves: [
        { force: "japan", formation: "20th Army toward Zhijiang", path: [[111.0, 27.2], [110.4, 27.3], [109.95, 27.4]] },
        { force: "china", formation: "Chinese counter-offensive in Guangxi", path: [[107.8, 23.8], [108.1, 23.2], [108.3, 22.95]] },
      ],
      battles: [
        { name: "Salween", at: [98.7, 24.8], date: "1944-05-11", to: "1945-01-27" },
        { name: "West Henan–North Hubei", at: [111.67, 32.38], date: "1945-03-21", to: "1945-05" },
        { name: "West Hunan", at: [109.68, 27.44], date: "1945-04-09", to: "1945-06-07" },
      ],
    },
    {
      date: "1945-08-09",
      source: `${WIKI} (Nanning, Liuzhou and Guilin retaken by the Chinese in May–July 1945; the Soviet Union at war with Japan from 9 August). Approximate`,
      front: { japan: [AUG_1945, XIAMEN, SHANTOU, HAINAN, TAIWAN] },
      moves: [
        { force: "allied-support", formation: "Soviet Transbaikal Front", path: [[115.8, 45.45], [119.0, 44.6], [122.8, 43.9]] },
        { force: "allied-support", formation: "Soviet–Mongolian Cavalry-Mechanised Group", path: [[111.95, 43.5], [113.6, 42.2], [114.75, 41.05]] },
      ],
      battles: [{ name: "Soviet invasion of Manchuria", at: [122.5, 44.5], date: "1945-08-09", to: "1945-08-20" }],
    },
    {
      date: "1945-09-09",
      source: `${WIKI} (the Soviet and Mongolian armies in Manchuria, Rehe, Chahar and northern Korea by the end of August; the surrender to China signed at Nanjing on 9 September). The Soviet ground is drawn north of Kalgan, which the Eighth Route Army's Jin-Cha-Ji forces attacked on 20 August and held from 23 August (Chinese Wikipedia, '张家口市'); Kalgan is left unshaded. The Japanese armies in China still stood where they were; approximate`,
      front: { japan: [SEP_1945, XIAMEN, SHANTOU, HAINAN, TAIWAN], "allied-support": [SOVIET_SEP_1945] },
      moves: [],
      battles: [{ name: "Surrender at Nanjing", at: [118.78, 32.06], date: "1945-09-09", kind: "surrender" }],
    },
  ],
  hqs: [
    { force: "china", unit: "Chiang Kai-shek", name: "Chiang Kai-shek's headquarters, Nanjing", label: "Chiang Kai-shek", kind: "army_hq", at: [118.78, 32.06], from: "1937-07-07", to: "1937-12-07", source: "Wikipedia, 'Battle of Nanjing' (Chiang left the city on 7 December 1937); position: the city" },
    { force: "china", unit: "Chiang Kai-shek", name: "Chiang Kai-shek's headquarters, Wuhan", label: "Chiang Kai-shek", kind: "army_hq", at: [114.3, 30.59], from: "1937-12-08", to: "1938-10-24", source: "Wikipedia, 'Battle of Wuhan' (Wuhan the wartime centre of government until it fell); the day he arrived approximate; position: the city" },
    { force: "china", unit: "Chiang Kai-shek", name: "Chiang Kai-shek's headquarters, Chongqing", label: "Chiang Kai-shek", kind: "army_hq", at: [106.55, 29.56], from: "1938-12-08", to: "1945-09-09", source: "Wikipedia, 'Chongqing' (the wartime capital; Chiang there from 8 December 1938); position: the city" },
    { force: "china", unit: "Communist Party", name: "Communist Party Central Committee, Yan'an", label: "Yan'an (CCP)", at: [109.49, 36.6], from: "1937-07-07", to: "1945-09-09", source: `${WIKI}; Wikipedia, 'Yan'an'. Position: the town` },
    { force: "japan", unit: "Kwantung Army", name: "Kwantung Army headquarters, Hsinking", label: "Kwantung Army HQ", kind: "army_hq", at: [125.32, 43.88], from: "1937-07-07", to: "1945-08-19", source: "Japanese Monograph No. 77 (1954), p. 8 (at Hsinking from 1932); Wikipedia, 'Kwantung Army' (surrendered on 19 August 1945); position: the city" },
    { force: "japan", unit: "North China Area Army", name: "North China Area Army headquarters, Beiping", label: "North China Area Army", kind: "army_hq", at: [116.4, 39.9], from: "1937-08-31", to: "1945-09-09", source: "Wikipedia, 'North China Area Army' (formed on 31 August 1937, headquarters at Beiping); position: the city" },
    { force: "japan", unit: "China Expeditionary Army", name: "China Expeditionary Army headquarters, Nanjing", label: "China Expeditionary Army", kind: "army_hq", at: [118.78, 32.06], from: "1939-09-23", to: "1945-09-09", source: `Wikipedia, 'China Expeditionary Army' (headquarters at Nanjing from September 1939; surrendered there on 9 September 1945). Position: the city` },
    { force: "allied-support", unit: "US Army forces in China", name: "Stilwell's headquarters, Chongqing", label: "Stilwell", at: [106.5, 29.6], from: "1942-03-04", to: "1944-10-19", source: `Wikipedia, 'Joseph Stilwell' (in Chongqing from March 1942, recalled in October 1944); position: the city, set a little apart from Chiang's` },
    { force: "allied-support", unit: "Fourteenth Air Force", name: "Fourteenth Air Force headquarters, Kunming", label: "14th Air Force", kind: "army_hq", at: [102.71, 25.04], from: "1943-03-10", to: "1945-09-09", source: "Wikipedia, 'Fourteenth Air Force' (activated at Kunming on 10 March 1943); position: the city" },
  ],
  bases: [
    { force: "allied-support", kind: "airfield", name: "Hsinching (Xinjin) airfield, B-29 base near Chengdu", label: "B-29s (Xinjin)", at: [103.81, 30.41], from: "1944-04-24", to: "1945-01-15", source: `${TRCBI}, pp. 161, 174 (the Chengdu-based B-29s; their move from China to India in January 1945); Wikipedia, 'XX Bomber Command'. Dates approximate; position: the modern airfield` },
  ],
  civilians: [
    {
      kind: "refugees",
      name: "Shanghai",
      at: [121.47, 31.23],
      date: "1937-08-13",
      to: "1937-11-12",
      text: "Hundreds of thousands of people fled the fighting into the International Settlement and the French Concession. Bombs fell in the crowded streets of the Settlement on 14 August, and in November the Jacquinot Safety Zone was opened for refugees in the Chinese city.",
      source: "Wikipedia, 'Battle of Shanghai'",
    },
    {
      kind: "refugees",
      name: "Nanjing Safety Zone",
      at: [118.77, 32.06],
      date: "1937-12-13",
      to: "1938-02",
      text: "After the city fell, Japanese troops killed prisoners and civilians and raped on a vast scale for weeks. Some 200,000 people sheltered in the Safety Zone run by foreign residents. The Tokyo war crimes tribunal put the number killed at over 200,000; estimates differ widely.",
      source: `International Military Tribunal for the Far East, judgment (1948; as cited by Wikipedia, 'Nanjing Massacre')`,
    },
    {
      kind: "refugees",
      name: "Yellow River flood",
      at: [[113.67, 34.88], [114.3, 34.3], [114.7, 33.6], [115.6, 33.0], [116.6, 32.6]],
      date: "1938-06-09",
      to: "1938-10",
      text: "To stop the Japanese advance on Zhengzhou, Nationalist troops broke the Yellow River dykes at Huayuankou on 9 June 1938. The flood spread over large parts of Henan, Anhui and Jiangsu; estimates of the dead run from several hundred thousand to some 900,000, and millions lost their homes.",
      source: "Wikipedia, '1938 Yellow River flood' (citing Lary, 'Drowned Earth', War in History 8, 2001)",
    },
    {
      kind: "bombed",
      name: "Chongqing",
      at: [106.55, 29.56],
      date: "1938-02-18",
      to: "1943-08-23",
      text: "Japanese aircraft bombed the wartime capital again and again for five years. In the raids of 3–4 May 1939 thousands were killed; on 5 June 1941 many hundreds, by some counts thousands, suffocated in a crowded air-raid tunnel.",
      source: "Wikipedia, 'Bombing of Chongqing'",
    },
    {
      kind: "refugees",
      name: "Henan famine",
      at: [113.6, 34.0],
      date: "1942",
      to: "1943",
      text: "Drought, locusts and the grain the armies took brought famine to Henan in 1942–43. Estimates of the dead run from one to three million, and millions more fled the province.",
      source: "Wikipedia, '1942–1943 Henan famine'",
    },
    {
      kind: "evacuation",
      name: "Guilin",
      at: [110.29, 25.28],
      date: "1944-09",
      to: "1944-11",
      text: "As the Japanese came south, Guilin was ordered evacuated in September 1944. Hundreds of thousands of refugees fled west along the railway toward Guizhou into the winter, and many died on the way.",
      source: "Wikipedia, 'Operation Ichi-Go'",
    },
  ],
};

const scene: Scene = {
  id: "second-sino-japanese-war",
  kind: "operational",
  forces: recordById("second-sino-japanese-war")!.forces,
  sources: [
    { title: "Time Runs Out in CBI (United States Army in World War II: China-Burma-India Theater)", author: "Charles F. Romanus and Riley Sunderland", year: 1959, kind: "official", page: "ch. V, pp. 142, 161, 164–169, 174", url: "https://www.ibiblio.org/hyperwar/USA/USA-CBI-Time/USA-CBI-Time-5.html" },
    { title: "Japanese Monograph No. 77: Japanese Preparations for Operations in Manchuria (Prior to 1943)", author: "Office of the Chief of Military History", year: 1954, kind: "official", page: "p. 8", url: "https://www.ibiblio.org/hyperwar/Japan/Monos/pdfs/JM-77_Preparations4Manchuria%3C1943/JM-77.htm" },
    { title: "Second Sino-Japanese War", kind: "web", url: "https://en.wikipedia.org/wiki/Second_Sino-Japanese_War" },
    { title: "Nanjing Massacre (citing the IMTFE judgment)", kind: "web", url: "https://en.wikipedia.org/wiki/Nanjing_Massacre" },
    { title: "1938 Yellow River flood (citing Lary, War in History, 2001)", kind: "web", url: "https://en.wikipedia.org/wiki/1938_Yellow_River_flood" },
    { title: "Operation Ichi-Go", kind: "web", url: "https://en.wikipedia.org/wiki/Operation_Ichi-Go" },
    { title: "Battle of Hong Kong", kind: "web", url: "https://en.wikipedia.org/wiki/Battle_of_Hong_Kong" },
    { title: "Battle of Yunnan-Burma Road", kind: "web", url: "https://en.wikipedia.org/wiki/Battle_of_Yunnan-Burma_Road" },
    { title: "张家口市 (Zhangjiakou)", author: "Chinese Wikipedia", kind: "web", url: "https://zh.wikipedia.org/wiki/%E5%BC%A0%E5%AE%B6%E5%8F%A3%E5%B8%82" },
  ],
  summary:
    "A clash at the Marco Polo Bridge near Beiping on 7 July 1937 grew into full war between China and Japan. Japan took the north China plain, Shanghai and Nanjing in 1937, Xuzhou, Wuhan and Guangzhou in 1938, and then held the cities and railways of eastern China while the Nationalist government fought on from Chongqing and Communist guerrillas spread behind the Japanese lines. From December 1941 the war in China became part of the Pacific War.",
  outcome:
    "Japan surrendered in August 1945, after the atomic bombings and the Soviet invasion of Manchuria; the Japanese armies in China surrendered to the Chinese government at Nanjing on 9 September 1945. Taiwan and Manchuria returned to China.",
  aftermath:
    "The war left the Nationalist government exhausted and the Communists far stronger than in 1937; civil war resumed in 1946 and ended with the Communist victory of 1949. Chinese losses are counted in the tens of millions dead, most of them civilians; the figures remain uncertain.",
  civilians:
    "Civilians bore most of the war's cost: the massacre at Nanjing, the bombing of Chongqing and other cities, the Yellow River flood of 1938, the Henan famine of 1942–43, and the flight of tens of millions of refugees west. The markers name some of them; nothing is shown happening to them.",
  phases: [
    { date: "1937-07-07", title: "The Marco Polo Bridge", text: "A night exercise and a missing soldier lead to shooting at the Marco Polo Bridge outside Beiping. Talks fail; at the end of July the Japanese take Beiping and Tianjin." },
    { date: "1937-08-13", title: "Shanghai", text: "Chiang Kai-shek opens a second front at Shanghai, where his best divisions fight for three months. In the north the Japanese advance down the railways and into Shanxi, where the Eighth Route Army ambushes them at Pingxingguan." },
    { date: "1937-12-13", title: "Nanjing", text: "A landing at Hangzhou Bay breaks the Shanghai front; the Japanese pursue to Nanjing and take it on 13 December, followed by weeks of massacre. Taiyuan has fallen in November." },
    { date: "1938-05-19", title: "Xuzhou", text: "After the Chinese victory at Taierzhuang in April, the Japanese close on Xuzhou from north and south; the Chinese armies slip out and the city falls on 19 May. In June the Nationalists break the Yellow River dykes to stop the advance on Zhengzhou." },
    { date: "1938-10-25", title: "Wuhan and Guangzhou", text: "After four months' fighting along the Yangtze and north of the Dabie mountains, Wuhan falls; Guangzhou has fallen on 21 October. The government moves to Chongqing, and the war settles into stalemate." },
    { date: "1940-08-20", title: "Stalemate", text: "The Japanese take Nanchang, Hainan, Nanning and Yichang but fail at Changsha. In the north the Eighth Route Army opens the Hundred Regiments Offensive against the railways and blockhouses." },
    { date: "1941-12-08", title: "The Pacific War", text: "Japan attacks the United States and Britain, and its 23rd Army moves on Hong Kong. China becomes an ally; a third Japanese attack on Changsha begins on 24 December." },
    { date: "1941-12-25", title: "Hong Kong", text: "Hong Kong surrenders on 25 December. At Changsha the Chinese hold again, and the Japanese fall back in mid-January." },
    { date: "1942-05-06", title: "The Burma Road cut", text: "The Japanese conquest of Burma closes the Burma Road; by May they stand on the Salween, and China is supplied over the Hump from India. In the east a punitive campaign through Zhejiang and Jiangxi follows the Doolittle Raid. Henan starves in 1942–43." },
    { date: "1944-04-17", title: "Ichi-Go", text: "Japan's largest offensive of the war, Operation Ichi-Go, opens in Henan; through the summer it takes Changsha and, after a long siege, Hengyang. In the west the Chinese Y-Force crosses the Salween." },
    { date: "1944-12-10", title: "The corridor", text: "Guilin and Liuzhou fall in November and Japanese troops reach Dushan in Guizhou before falling back. On 10 December they link up with the forces in Indochina, completing a corridor from Korea to Southeast Asia." },
    { date: "1945-08-09", title: "The last campaigns", text: "The Chinese hold at Zhijiang and retake Guangxi in the summer. On 9 August the Soviet Union invades Manchuria and Inner Mongolia; Japan announces its surrender on 15 August." },
    { date: "1945-09-09", title: "Surrender at Nanjing", text: "General Okamura Yasuji signs the surrender of the Japanese armies in China at Nanjing on 9 September." },
  ],
  data,
};

export default scene;
