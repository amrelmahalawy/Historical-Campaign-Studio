/*
  The Japanese invasion of Manchuria, 18 September 1931 – 26 February 1932
  (Task 8d): the Mukden Incident and the Kwantung Army's seizure of the
  South Manchuria Railway zone, Jilin, the Nen bridge and Qiqihar, Jinzhou
  and Harbin.

  Ground is drawn by hand, generalised to about 20–40 km, along the
  railways and rivers the sources name: the Kwantung Leased Territory, the
  railway from Dairen to Changchun and Jilin with the Andong line, the
  Siping–Taonan line to the Nen, Liaoxi to Shanhaiguan, Qiqihar, Harbin.
  Korea, a Japanese colony, is shaded with Japan. Where the Japanese held
  ground between the railways is not known from these sources: every
  outline is approximate. Zhang Haipeng's collaborating troops at Taonan
  are shaded with the Japanese.

  Chinese government ground is not shaded; the Chinese provincial
  governments are shown by their seats. The Jilin Self-Defence Army
  around Harbin is shown as the volunteers.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import { MANCHURIA_CITIES, MANCHURIA_LAND, MANCHURIA_RIVERS } from "./geo/d-manchuria";

const JM77 = "Japanese Monograph No. 77, Japanese Preparations for Operations in Manchuria (Prior to 1943) (1954)";
const FRUS = "FRUS 1931, vol. III, doc. 148, p. 144 (Johnson to the Secretary of State, 793.94/2010)";
const WIKI = "Wikipedia, 'Japanese invasion of Manchuria'";

// Korea, Yalu and Tumen to the 38th parallel (and the sea).
const KOREA: LonLat[] = [[124.0, 38.0], [131.0, 38.0], [131.0, 42.0], [130.7, 42.3], [130.35, 42.75], [129.85, 42.97], [129.0, 42.4], [128.2, 41.95], [127.2, 41.5], [126.3, 41.1], [125.4, 40.6], [124.4, 40.05], [124.0, 39.85]];
// The Kwantung Leased Territory.
const KWANTUNG: LonLat[] = [[121.0, 38.65], [122.25, 38.65], [122.3, 39.35], [121.35, 39.3]];
// The railway zone from Dairen to Changchun, with Jilin and the Andong line (22 September).
const RAILWAY: LonLat[] = [[120.9, 38.6], [122.3, 38.6], [122.35, 39.4], [122.45, 40.0], [122.75, 40.6], [123.3, 41.1], [123.55, 41.5], [123.75, 41.2], [124.0, 40.6], [124.3, 40.25], [124.55, 40.2], [124.5, 40.5], [124.2, 41.3], [124.0, 41.85], [124.3, 42.4], [124.6, 43.0], [125.6, 43.55], [126.2, 43.55], [126.85, 43.6], [126.85, 44.05], [126.0, 44.15], [125.3, 44.1], [124.8, 43.9], [124.0, 43.25], [123.6, 42.55], [123.05, 41.95], [122.75, 41.3], [122.0, 40.75], [121.85, 40.0], [121.3, 39.35]];
// Liaoning east of the Liao, Jilin, and the Siping–Taonan line to the Nen bridge (4 November).
const NEN_BRIDGE: LonLat[] = [[120.9, 38.6], [122.3, 38.6], [123.6, 39.75], [123.95, 39.95], [124.3, 40.15], [125.3, 40.7], [126.2, 41.2], [127.1, 41.6], [128.1, 42.05], [127.5, 42.6], [127.3, 43.3], [127.0, 44.0], [126.8, 44.4], [125.8, 44.5], [125.3, 44.3], [124.8, 44.0], [124.3, 43.6], [123.3, 44.7], [123.15, 45.5], [123.85, 46.6], [123.85, 46.85], [123.5, 46.85], [122.9, 45.7], [122.55, 45.3], [122.9, 44.6], [123.8, 43.4], [123.6, 42.9], [123.0, 42.4], [122.6, 41.8], [122.35, 41.2], [122.1, 40.75], [121.85, 40.0], [121.3, 39.35]];
// With Qiqihar (19 November) and Liaoxi to Shanhaiguan (3 January).
const JINZHOU: LonLat[] = [[119.6, 39.8], [120.9, 38.6], [122.3, 38.6], [123.6, 39.75], [123.95, 39.95], [124.3, 40.15], [125.3, 40.7], [126.2, 41.2], [127.1, 41.6], [128.1, 42.05], [127.5, 42.6], [127.3, 43.3], [127.0, 44.0], [126.8, 44.4], [125.8, 44.6], [125.0, 44.8], [124.6, 45.6], [124.5, 46.6], [124.6, 47.4], [124.2, 47.75], [123.5, 47.6], [123.2, 46.9], [122.6, 46.0], [122.1, 45.3], [122.3, 44.4], [122.0, 43.6], [121.8, 42.5], [121.3, 41.8], [120.75, 41.2], [120.3, 40.6], [119.84, 40.1]];
// With Harbin (5 February).
const HARBIN: LonLat[] = [[119.6, 39.8], [120.9, 38.6], [122.3, 38.6], [123.6, 39.75], [123.95, 39.95], [124.3, 40.15], [125.3, 40.7], [126.2, 41.2], [127.1, 41.6], [128.1, 42.05], [127.5, 42.6], [127.3, 43.3], [127.0, 44.0], [126.8, 44.4], [127.1, 45.1], [126.95, 45.6], [126.9, 46.05], [126.3, 46.2], [125.4, 46.0], [124.6, 46.6], [124.6, 47.4], [124.2, 47.75], [123.5, 47.6], [123.2, 46.9], [122.6, 46.0], [122.1, 45.3], [122.3, 44.4], [122.0, 43.6], [121.8, 42.5], [121.3, 41.8], [120.75, 41.2], [120.3, 40.6], [119.84, 40.1]];

// The Jilin Self-Defence Army round Harbin, then withdrawn down the Sungari.
const DING_CHAO_HARBIN: LonLat[] = [[125.3, 45.2], [126.0, 44.95], [127.2, 45.2], [127.4, 45.9], [126.6, 46.1], [125.6, 46.0]];
const DING_CHAO_SUNGARI: LonLat[] = [[127.05, 45.75], [127.4, 45.5], [128.5, 45.55], [129.8, 46.05], [129.95, 46.5], [129.3, 46.55], [128.4, 46.1], [127.4, 46.0]];

const MUKDEN: LonLat = [123.43, 41.8];

const data: OperationalData = {
  bbox: { lon0: 118, lon1: 135, lat0: 38, lat1: 50 },
  view: { lon0: 119, lon1: 131.5, lat0: 38.3, lat1: 48.5 },
  land: MANCHURIA_LAND,
  rivers: MANCHURIA_RIVERS,
  labels: [
    { text: "Manchuria", at: [125.6, 47.0], kind: "region" },
    { text: "Korea", at: [127.2, 40.2], kind: "country" },
    { text: "Soviet Union", at: [132.8, 45.8], kind: "country" },
    { text: "Rehe", at: [119.3, 41.9], kind: "region" },
    { text: "Yellow Sea", at: [123.6, 38.5], kind: "sea" },
    { text: "Bohai", at: [120.2, 39.2], kind: "sea" },
    { text: "Sea of Japan", at: [132.4, 41.0], kind: "sea" },
  ],
  cities: MANCHURIA_CITIES,
  phases: [
    {
      date: "1931-09-18",
      source: `${WIKI} (the incident on the railway north of Mukden on 18 September; Mukden taken the next day; the Korea Army across the Yalu on 21 September). The Leased Territory and Korea from modern maps of the old boundaries, generalised, approximate`,
      front: { japan: [KWANTUNG, KOREA] },
      moves: [
        { force: "japan", formation: "Independent Garrison and 2nd Division on Mukden", path: [[123.17, 41.27], [123.3, 41.55], [123.4, 41.75]] },
        { force: "japan", formation: "Korea Army's 39th Mixed Brigade", path: [[124.45, 40.15], [124.1, 40.9], [123.6, 41.6]] },
      ],
      battles: [
        { name: "Mukden", at: MUKDEN, date: "1931-09-18", to: "1931-09-19" },
        { name: "Jilin", at: [126.55, 43.84], date: "1931-09-21", kind: "occupation" },
      ],
    },
    {
      date: "1931-09-22",
      source: `${WIKI} (the towns along the South Manchuria Railway, Andong and Jilin taken by 22 September); the zone along the railways hand-drawn, approximate`,
      front: { japan: [RAILWAY, KOREA] },
      moves: [{ force: "japan", formation: "2nd Division up the Taonan line to the Nen", path: [[124.35, 43.2], [123.2, 44.9], [123.6, 46.55]] }],
      battles: [],
    },
    {
      date: "1931-11-04",
      source: `${WIKI} (the fight for the Nen River bridge from 4 November); outline hand-drawn along the railways and the Liao, approximate`,
      front: { japan: [NEN_BRIDGE, KOREA] },
      moves: [
        { force: "japan", formation: "2nd Division on Qiqihar", path: [[123.7, 46.8], [123.85, 47.05], [123.93, 47.28]] },
        { force: "japan", formation: "Kwantung Army on Jinzhou", path: [[122.7, 41.3], [121.9, 41.2], [121.25, 41.12]] },
      ],
      battles: [
        { name: "Nen River bridge", at: [123.7, 46.75], date: "1931-11-04", to: "1931-11-18" },
        { name: "Qiqihar", at: [123.95, 47.34], date: "1931-11-19" },
      ],
    },
    {
      date: "1932-01-03",
      source: `${WIKI} (Qiqihar taken on 19 November, Jinzhou on 3 January and Shanhaiguan the next day; the Jilin Self-Defence Army at Harbin); Liaoning's boundary with Rehe from a modern map, generalised; approximate`,
      front: { japan: [JINZHOU, KOREA], volunteers: [DING_CHAO_HARBIN] },
      moves: [{ force: "japan", formation: "2nd Division on Harbin", path: [[125.32, 43.95], [126.0, 44.9], [126.5, 45.55]] }],
      battles: [
        { name: "Jinzhou", at: [121.13, 41.1], date: "1932-01-03", kind: "occupation" },
        { name: "Harbin", at: [126.63, 45.75], date: "1932-01-25", to: "1932-02-04" },
      ],
    },
    {
      date: "1932-02-05",
      source: `${WIKI} (Harbin taken on 5 February; Ding Chao's army withdrew north-east down the Sungari and ceased resistance on 27 February); approximate`,
      front: { japan: [HARBIN, KOREA], volunteers: [DING_CHAO_SUNGARI] },
      moves: [{ force: "volunteers", formation: "Jilin Self-Defence Army withdraws down the Sungari", path: [[127.0, 45.85], [127.9, 45.8], [128.75, 45.95]] }],
      battles: [{ name: "Harbin", at: [126.63, 45.75], date: "1932-01-25", to: "1932-02-04" }],
    },
  ],
  hqs: [
    { force: "japan", unit: "Kwantung Army", name: "Kwantung Army headquarters, Port Arthur", label: "Kwantung Army HQ", kind: "army_hq", at: [121.25, 38.81], from: "1931-09-18", to: "1931-09-18", source: `${JM77}, p. 3 (headquarters at Port Arthur before the Incident)` },
    { force: "japan", unit: "Kwantung Army", name: "Kwantung Army headquarters, Mukden", label: "Kwantung Army HQ", kind: "army_hq", at: MUKDEN, from: "1931-09-19", to: "1932-02-26", source: `${JM77}, pp. 5, 8 (moved to Mukden at the outbreak of the Incident, to Hsinking after February 1932); the day of the move inferred, the building not placed` },
    { force: "china", unit: "Liaoning provincial government", name: "Liaoning provincial government at Jinzhou", label: "Liaoning government", at: [121.13, 41.1], from: "1931-10", to: "1932-01-02", source: `${FRUS} (Jinzhou the new seat of the Chinese provincial government by 8 October); the first day not given; position: the city` },
    { force: "china", unit: "Heilongjiang provincial government", name: "Ma Zhanshan, acting governor of Heilongjiang, Qiqihar", label: "Ma Zhanshan", at: [123.95, 47.34], from: "1931-10-20", to: "1931-11-18", source: `${WIKI} (Ma Zhanshan took office at Qiqihar on 20 October and left before the Japanese entered on 19 November); position: the city` },
    { force: "china", unit: "Heilongjiang provincial government", name: "Ma Zhanshan's headquarters, Hailun", label: "Ma Zhanshan", at: [126.93, 47.46], from: "1931-11-19", to: "1932-02-26", source: `${WIKI} (Ma Zhanshan withdrew to Hailun and went over to Manchukuo at the end of February); position: the town` },
  ],
  bases: [],
  civilians: [
    {
      kind: "bombed",
      name: "Jinzhou",
      at: [121.13, 41.1],
      date: "1931-10-08",
      text: "Twelve Japanese aircraft dropped some 36 bombs on Jinzhou, the new seat of the Liaoning provincial government; the university and the provincial government building were hit. The number of casualties was not known.",
      source: FRUS,
    },
  ],
};

const scene: Scene = {
  id: "japanese-invasion-of-manchuria",
  kind: "operational",
  forces: recordById("japanese-invasion-of-manchuria")!.forces,
  sources: [
    { title: "Japanese Monograph No. 77: Japanese Preparations for Operations in Manchuria (Prior to 1943)", author: "Office of the Chief of Military History", year: 1954, kind: "official", page: "pp. 3, 5, 8" },
    { title: "Foreign Relations of the United States, 1931, vol. III: The Far East", author: "US Department of State", year: 1946, kind: "official", page: "doc. 148, p. 144" },
    { title: "Japanese invasion of Manchuria", kind: "web", url: "https://en.wikipedia.org/wiki/Japanese_invasion_of_Manchuria" },
  ],
  summary:
    "On the night of 18 September 1931 officers of Japan's Kwantung Army blew up a stretch of the South Manchuria Railway north of Mukden and blamed Chinese troops. Without orders from Tokyo the Kwantung Army, reinforced from Korea, took Mukden and the railway towns within days, then pushed north to the Nen and Qiqihar, west to Jinzhou and the Great Wall, and in February to Harbin.",
  outcome:
    "Japanese victory. Zhang Xueliang's armies withdrew south of the Wall largely without fighting, on Nanjing's policy of non-resistance; Ma Zhanshan and the Jilin Self-Defence Army resisted and were driven back. Japan set up the puppet state of Manchukuo on 1 March 1932.",
  aftermath:
    "The League of Nations' Lytton Commission found that the Japanese action was not self-defence, and Japan left the League in 1933. Resistance by volunteer armies went on in Manchuria for years. A Chinese investigation counted 4,108 civilians killed from 18 September to 27 February (Academia Historica, as cited by Wikipedia).",
  civilians:
    "The bombing of Jinzhou on 8 October 1931 was one of the first air raids on a city after the First World War. Civilians were also killed in the fighting at Mukden, Qiqihar and Harbin and in Japanese reprisals; the Chinese count of 4,108 dead is cited above.",
  phases: [
    { date: "1931-09-18", title: "The Mukden Incident", text: "A small bomb on the railway north of Mukden serves as the pretext. The Kwantung Army attacks the Chinese barracks and takes Mukden the next day; Jilin falls on 21 September, and the Korea Army crosses the Yalu." },
    { date: "1931-09-22", title: "The railway zone", text: "Within days the Japanese hold the towns along the South Manchuria Railway from Dairen to Changchun, Jilin and the line to Andong." },
    { date: "1931-11-04", title: "The Nen bridge", text: "Advancing up the Taonan railway, the Japanese meet Ma Zhanshan's troops at the Nen River bridge. After two weeks of fighting they take Qiqihar on 19 November; Ma withdraws to Hailun." },
    { date: "1932-01-03", title: "Jinzhou", text: "The Japanese occupy Jinzhou, Zhang Xueliang's last seat in Manchuria, on 3 January and reach Shanhaiguan on the Great Wall the next day. The Jilin Self-Defence Army under Ding Chao holds Harbin." },
    { date: "1932-02-05", title: "Harbin", text: "After ten days of fighting Harbin falls on 5 February. Ding Chao's army withdraws down the Sungari and gives up on 27 February; Ma Zhanshan goes over to the new Manchukuo." },
  ],
  data,
};

export default scene;
