/*
  Action in Inner Mongolia: the Chahar People's Anti-Japanese Army, 26 May
  – early October 1933 (Task 8d). Feng Yuxiang's volunteer army is
  proclaimed at Kalgan, retakes the northern Chahar towns and Duolun from
  the Japanese and Manchukuoan forces, is disowned by Nanjing and breaks
  up; its last columns under Fang Zhenwu and Ji Hongchang cross the Great
  Wall into the demilitarised zone and are surrounded near Changping.

  Ground is drawn by hand, generalised to about 10–20 km, from the
  accounts named in each phase's source. Where the army or the Japanese
  stood between the towns the sources name is not known: every outline is
  approximate. The Tanggu Truce's demilitarised zone is left unshaded
  after May; the Japanese are shown back on the Wall from July (the day
  they left the zone is not given).
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import { NORTH_CHINA_LAND, NORTH_CHINA_RIVERS, citiesIn } from "./geo/d-north-china";

const FRUS_423 = "FRUS 1933, vol. III, doc. 423, p. 381 (Grew, Tokyo, 28 July 1933: Feng's forces occupied Dolonor on 11 July; the Japanese put them at 60,000 men)";
const FRUS_427 = "FRUS 1933, vol. III, doc. 427 (Johnson, Peiping, 15 August 1933: Feng left Kalgan the day before; Dolonor retaken by Manchukuo forces on 7 August)";
const FRUS_441 = "FRUS 1933, vol. III, doc. 441 (Grew, Tokyo, 27 September 1933: Fang Zhenwu and Ji Hongchang marched from the Dolonor area to Huairou in the neutral zone; the Kwantung Army would drive them out)";
const WIKI = "Wikipedia, 'Actions in Inner Mongolia (1933–1936)', section on the Chahar People's Anti-Japanese Army";

const BBOX = { lon0: 112, lon1: 120, lat0: 39, lat1: 44 };

// Manchukuo south of the Wall at Shanhaiguan, and the sea (water is not drawn).
const EAST: LonLat[] = [[120, 44], [120, 39.5], [119.8, 39.5], [119.9, 39.85]];
// The Great Wall from Shanhaiguan to Gubeikou (generalised), then Rehe's boundary with Chahar north to Duolun's latitude.
const WALL_AND_REHE: LonLat[] = [[119.756, 39.999], [119.35, 40.22], [118.75, 40.34], [118.3, 40.43], [117.7, 40.28], [117.15, 40.69], [116.6, 40.95], [116.45, 41.4], [116.7, 42.0], [116.6, 42.5]];
// Rehe's northern boundary to the map's top edge.
const REHE_NORTH: LonLat[] = [[117.0, 43.0], [117.4, 43.6], [117.7, 44]];
// The Tanggu Truce line from the coast to Huairou.
const TRUCE: LonLat[] = [[118.05, 39.0], [117.9, 39.15], [117.82, 39.33], [117.3, 39.72], [117.0, 39.76], [116.66, 39.91], [116.65, 40.13], [116.6, 40.33], [116.62, 40.62], [116.6, 40.95], [116.45, 41.4]];
// Duolun and Guyuan, held by the Japanese and Manchukuoan forces in May (and Duolun again from August).
const DUOLUN_GUYUAN: LonLat[] = [[115.55, 41.5], [115.5, 41.85], [116.0, 42.45], [116.6, 42.55]];
const DUOLUN: LonLat[] = [[116.1, 41.75], [116.05, 42.4], [116.6, 42.55]];

const JAPAN_MAY: LonLat[] = [[120, 44], [120, 39], ...TRUCE, ...DUOLUN_GUYUAN, ...REHE_NORTH];
const JAPAN_REHE: LonLat[] = [...EAST, ...WALL_AND_REHE, ...REHE_NORTH];
const JAPAN_REHE_DUOLUN: LonLat[] = [...EAST, ...WALL_AND_REHE.slice(0, 8), ...DUOLUN, ...REHE_NORTH];

// The army's ground: Kalgan and the plateau north of it; then with Kangbao, Baochang, Guyuan and Duolun.
const KALGAN: LonLat[] = [[114.3, 40.5], [115.5, 40.45], [115.75, 41.0], [115.4, 41.55], [114.6, 41.6], [113.95, 41.1]];
const KALGAN_DUOLUN: LonLat[] = [[114.3, 40.5], [115.5, 40.45], [115.9, 40.9], [116.3, 41.4], [116.55, 41.95], [116.5, 42.4], [116.0, 42.5], [115.0, 42.2], [114.4, 41.95], [113.95, 41.3]];
// The remnants under Fang Zhenwu and Ji Hongchang, round Dushikou and Yunzhou (Chicheng).
const DUSHIKOU: LonLat[] = [[115.45, 41.1], [115.95, 41.0], [116.1, 41.45], [115.6, 41.55]];
// Their march south-east through the Wall into the demilitarised zone, to Huairou, Miyun and Changping.
const TO_THE_WALL: LonLat[] = [[115.45, 41.3], [115.6, 41.6], [116.15, 41.5], [116.4, 41.0], [116.85, 40.5], [116.6, 40.08], [116.1, 40.05], [115.85, 40.6], [115.5, 41.0]];
// Surrounded between Changping and Xiaotangshan.
const CHANGPING: LonLat[] = [[116.15, 40.12], [116.5, 40.12], [116.52, 40.3], [116.2, 40.32]];
// Kalgan and southern Chahar under the Nationalist government's Song Zheyuan after Feng's departure.
const CHAHAR_SOUTH: LonLat[] = [[113.95, 40.45], [115.2, 40.4], [115.35, 40.95], [115.1, 41.6], [114.5, 41.75], [113.9, 41.2]];

const data: OperationalData = {
  bbox: BBOX,
  land: NORTH_CHINA_LAND,
  rivers: NORTH_CHINA_RIVERS,
  labels: [
    { text: "Chahar", at: [114.2, 42.6], kind: "region" },
    { text: "Rehe", at: [118.4, 41.6], kind: "region" },
    { text: "Hebei", at: [116.4, 39.3], kind: "region" },
    { text: "Bohai", at: [119.3, 39.2], kind: "sea" },
  ],
  cities: citiesIn(BBOX),
  phases: [
    {
      date: "1933-05-26",
      source: `${WIKI} (the army proclaimed at Kalgan; Duolun taken by the Japanese on 11 May, Baochang and Kangbao in early June). The Japanese ground runs to the truce line they had reached; all outlines approximate`,
      front: { "chahar-army": [KALGAN], japan: [JAPAN_MAY] },
      moves: [{ force: "chahar-army", formation: "Ji Hongchang's advance north", path: [[114.9, 40.95], [114.95, 41.4], [114.68, 41.75]] }],
      battles: [
        { name: "Baochang", at: [115.278, 41.889], date: "1933-06-04", kind: "occupation" },
        { name: "Kangbao", at: [114.6, 41.85], date: "1933-06-05", to: "1933-06-22" },
      ],
    },
    {
      date: "1933-07-12",
      source: `${WIKI} (Kangbao retaken on 22 June, Baochang and Guyuan at the end of June, Duolun after four days); ${FRUS_423}. The Japanese shown back on the Wall, the day not given; approximate`,
      front: { "chahar-army": [KALGAN_DUOLUN], japan: [JAPAN_REHE] },
      moves: [{ force: "chahar-army", formation: "Ji Hongchang and Fang Zhenwu on Duolun", path: [[115.3, 41.85], [115.9, 42.05], [116.35, 42.18]] }],
      battles: [
        { name: "Kangbao", at: [114.6, 41.85], date: "1933-06-22" },
        { name: "Duolun", at: [116.479, 42.2], date: "1933-07-08", to: "1933-07-11" },
      ],
    },
    {
      date: "1933-08-14",
      source: `${FRUS_427}; ${WIKI} (Feng announced the army's end on 5 August; Kalgan passed to Song Zheyuan). Where the remnants stood in August is approximate`,
      front: { "chahar-army": [DUSHIKOU], japan: [JAPAN_REHE_DUOLUN], china: [CHAHAR_SOUTH] },
      moves: [],
      battles: [],
    },
    {
      date: "1933-09-20",
      source: `${FRUS_441}; ${WIKI} (the columns crossed the Wall on 20–21 September toward Huairou and Miyun, and fought at Gaoliying on 25 September); approximate`,
      front: { "chahar-army": [TO_THE_WALL], japan: [JAPAN_REHE_DUOLUN], china: [CHAHAR_SOUTH] },
      moves: [
        { force: "chahar-army", formation: "Ji Hongchang's column", path: [[116.05, 41.2], [116.4, 40.7], [116.6, 40.36]] },
        { force: "chahar-army", formation: "Fang Zhenwu's column", path: [[116.25, 41.2], [116.65, 40.75], [116.8, 40.42]] },
      ],
      battles: [
        { name: "Huairou", at: [116.626, 40.315], date: "1933-09-21" },
        { name: "Gaoliying", at: [116.495, 40.169], date: "1933-09-25" },
      ],
    },
    {
      date: "1933-10",
      source: `${WIKI} (surrounded near Changping by Japanese and Nationalist troops; the breakout at Xiaotangshan failed and some 4,500 men laid down their arms in early October); outline approximate`,
      front: { "chahar-army": [CHANGPING], japan: [JAPAN_REHE_DUOLUN], china: [CHAHAR_SOUTH] },
      moves: [{ force: "china", formation: "Nationalist troops close in from Beiping", path: [[116.0, 39.88], [116.15, 39.98], [116.25, 40.08]] }],
      battles: [{ name: "Changping and Xiaotangshan", at: [116.3, 40.2], date: "1933-10" }],
    },
  ],
  hqs: [
    {
      force: "chahar-army",
      name: "Feng Yuxiang's headquarters, Kalgan",
      label: "Feng Yuxiang",
      at: [114.878, 40.817],
      from: "1933-05-26",
      to: "1933-08-14",
      source: `${WIKI} (the army proclaimed at Kalgan); ${FRUS_427} (Feng left Kalgan on 14 August). Position: the city, the building not placed`,
    },
  ],
  bases: [],
};

const scene: Scene = {
  id: "action-in-inner-mongolia",
  kind: "operational",
  forces: recordById("action-in-inner-mongolia")!.forces,
  sources: [
    { title: "Foreign Relations of the United States, 1933, vol. III: The Far East", author: "US Department of State", kind: "official", page: "docs. 423 (p. 381), 427 and 441", url: "https://history.state.gov/historicaldocuments/frus1933v03/d423" },
    { title: "Actions in Inner Mongolia (1933–1936)", kind: "web", url: "https://en.wikipedia.org/wiki/Actions_in_Inner_Mongolia_(1933%E2%80%931936)" },
  ],
  summary:
    "On 26 May 1933, as the Tanggu Truce was being settled, Feng Yuxiang proclaimed the Chahar People's Anti-Japanese Allied Army at Kalgan with the generals Ji Hongchang and Fang Zhenwu. In June and July it drove the Japanese and Manchukuoan forces out of northern Chahar and retook Duolun.",
  outcome:
    "Nanjing, which had just agreed a truce with Japan, refused to support the army and moved troops against it. Feng gave up command in August and Kalgan passed to Song Zheyuan; the columns of Fang Zhenwu and Ji Hongchang marched into the demilitarised zone and were surrounded near Changping in October, where some 4,500 men surrendered.",
  aftermath:
    "Duolun went back to the Japanese and Manchukuoan forces. Ji Hongchang joined the Communist Party and was executed by the Nationalists in 1934; Fang Zhenwu went abroad. Northern Chahar passed under Japanese influence in 1935–36.",
  phases: [
    { date: "1933-05-26", title: "The army proclaimed", text: "Feng Yuxiang proclaims the Chahar People's Anti-Japanese Allied Army at Kalgan. Japanese and Manchukuoan forces hold Duolun and push on to Baochang and Kangbao." },
    { date: "1933-07-12", title: "Duolun retaken", text: "Ji Hongchang retakes Kangbao on 22 June; Baochang and Guyuan follow, and after four days of fighting the army occupies Duolun on 11 July." },
    { date: "1933-08-14", title: "Feng leaves Kalgan", text: "Without help from Nanjing, Feng announces the end of the army on 5 August and leaves Kalgan on 14 August. Kalgan passes to Song Zheyuan; Manchukuoan forces have retaken Duolun on 7 August. Fang Zhenwu and Ji Hongchang keep part of the army together." },
    { date: "1933-09-20", title: "Through the Wall", text: "Reorganised at Yunzhou, the columns of Fang Zhenwu and Ji Hongchang cross the Great Wall into the demilitarised zone near Huairou and Miyun, and fight at Gaoliying on 25 September." },
    { date: "1933-10", title: "Changping", text: "Surrounded near Changping by Japanese and Nationalist troops, the army fails to break out at Xiaotangshan; some 4,500 men lay down their arms." },
  ],
  data,
};

export default scene;
