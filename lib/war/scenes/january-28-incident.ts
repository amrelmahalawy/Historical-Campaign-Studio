/*
  The January 28 incident (the Shanghai war of 1932), 28 January – 3 March
  1932 (Task 8d): an operational scene on a map of Shanghai and its
  northern suburbs, with the ground the Japanese held at five dated
  phases, the operations, the battles and the civilians.

  Only the Japanese ground is shaded. It is drawn by hand, generalised to
  about 1 km, from the accounts named in each phase's source: the Japanese
  defence sector of the International Settlement (Hongkou and Yangshupu),
  the ground won at Jiangwan, the landing at Liuhe, and the ground the
  Chinese gave up on 1–3 March. The landing places the Japanese held along
  the Huangpu toward Wusong in February are not drawn. All outlines are
  approximate.

  Civilians are markers with sourced text; no operation's arrow is drawn
  in the phase where they are marked, and nothing is shown happening to
  them (spec §11).
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import { SHANGHAI_CITIES, SHANGHAI_LAND, SHANGHAI_RIVERS } from "./geo/d-shanghai";

const JORDAN = "Jordan, China's Trial by Fire: The Shanghai War of 1932 (2001; as cited by Wikipedia)";
const FRUS = "FRUS 1932, vol. III, doc. 106, p. 89 (Cunningham, Shanghai, 29 January 1932: the Japanese navy occupied Chapei about midnight with slight resistance)";
const WIKI = "Wikipedia, 'January 28 incident'";

/** The Japanese defence sector of the International Settlement north of Suzhou Creek, with the extra-settlement roads to Hongkou Park. */
const HONGKOU: LonLat[] = [[121.478, 31.247], [121.53, 31.252], [121.535, 31.268], [121.5, 31.276], [121.48, 31.274]];
/** The same with Jiangwan, taken at the end of February. */
const HONGKOU_JIANGWAN: LonLat[] = [[121.478, 31.247], [121.53, 31.252], [121.535, 31.268], [121.51, 31.3], [121.49, 31.316], [121.474, 31.3], [121.48, 31.274]];
/** The 11th Division's landing ground at Qiyakou and Liuhe, 1 March (runs out over the Yangtze; drawn clipped to the land). */
const LIUHE: LonLat[] = [[121.18, 31.585], [121.25, 31.55], [121.3, 31.525], [121.34, 31.56], [121.25, 31.635]];
/** The ground the Chinese gave up on 1–3 March: Zhabei, Jiangwan, Dachang, Miaohang, Wusong, Nanxiang, Jiading, Liuhe (approximate). */
const MARCH_3: LonLat[] = [[121.43, 31.245], [121.478, 31.247], [121.53, 31.252], [121.535, 31.3], [121.53, 31.36], [121.56, 31.4], [121.38, 31.5], [121.36, 31.58], [121.27, 31.67], [121.14, 31.63], [121.15, 31.52], [121.2, 31.42], [121.24, 31.36], [121.3, 31.285], [121.37, 31.262], [121.4, 31.245]];

const data: OperationalData = {
  bbox: { lon0: 120.9, lon1: 122.0, lat0: 30.7, lat1: 31.7 },
  view: { lon0: 121.05, lon1: 121.75, lat0: 31.1, lat1: 31.68 },
  land: SHANGHAI_LAND,
  rivers: SHANGHAI_RIVERS,
  labels: [
    { text: "Yangtze", at: [121.62, 31.5], kind: "sea" },
    { text: "Huangpu", at: [121.535, 31.33], kind: "region" },
    { text: "Zhabei", at: [121.455, 31.268], kind: "region" },
    { text: "International Settlement", at: [121.46, 31.225], kind: "region" },
    { text: "Chongming", at: [121.7, 31.58], kind: "region" },
  ],
  cities: SHANGHAI_CITIES,
  phases: [
    {
      date: "1932-01-28",
      source: `${FRUS}; ${WIKI} (the Japanese sector in Hongkou, from which some 3,000 sailors attacked Zhabei shortly before midnight); outline hand-drawn, approximate`,
      front: { japan: [HONGKOU] },
      moves: [],
      battles: [{ name: "Zhabei", at: [121.455, 31.26], date: "1932-01-28", to: "1932-03-02" }],
    },
    {
      date: "1932-02-14",
      source: `As on 28 January (${WIKI}; ${JORDAN}). The Japanese landing places toward Wusong are not drawn`,
      front: { japan: [HONGKOU] },
      moves: [
        { force: "china", formation: "5th Army (87th and 88th Divisions)", path: [[121.22, 31.34], [121.32, 31.335], [121.4, 31.33]] },
        { force: "japan", formation: "9th Division", path: [[121.58, 31.43], [121.525, 31.37], [121.515, 31.3]] },
      ],
      battles: [{ name: "Zhabei", at: [121.455, 31.26], date: "1932-01-28", to: "1932-03-02" }],
    },
    {
      date: "1932-02-20",
      source: `As on 14 February (${WIKI}; ${JORDAN})`,
      front: { japan: [HONGKOU] },
      moves: [{ force: "japan", formation: "9th Division's general attack", path: [[121.51, 31.29], [121.48, 31.31], [121.44, 31.325]] }],
      battles: [
        { name: "Zhabei", at: [121.455, 31.26], date: "1932-01-28", to: "1932-03-02" },
        { name: "Jiangwan and Miaohang", at: [121.45, 31.32], date: "1932-02-20", to: "1932-03-01" },
      ],
    },
    {
      date: "1932-03-01",
      source: `${WIKI} (Jiangwan taken on 28 February; the 11th Division's advance guard lands near Liuhe on 1 March); outlines hand-drawn, approximate`,
      front: { japan: [HONGKOU_JIANGWAN, LIUHE] },
      moves: [
        { force: "japan", formation: "11th Division lands at Qiyakou", path: [[121.45, 31.57], [121.33, 31.585], [121.24, 31.575]] },
        { force: "china", formation: "19th Route Army and 5th Army withdraw", path: [[121.42, 31.3], [121.33, 31.32], [121.2, 31.36]] },
      ],
      battles: [
        { name: "Zhabei", at: [121.455, 31.26], date: "1932-01-28", to: "1932-03-02" },
        { name: "Jiangwan and Miaohang", at: [121.45, 31.32], date: "1932-02-20", to: "1932-03-01" },
        { name: "Landing at Liuhe", at: [121.25, 31.56], date: "1932-03-01" },
      ],
    },
    {
      date: "1932-03-03",
      source: `${WIKI} (the Japanese commander ordered a halt on 3 March) and ${JORDAN}; the line the Chinese withdrew to is generalised and approximate`,
      front: { japan: [MARCH_3] },
      moves: [],
      battles: [],
    },
  ],
  hqs: [
    {
      force: "japan",
      name: "Japanese naval landing party headquarters, North Sichuan Road, Hongkou",
      label: "Naval landing party HQ",
      at: [121.479, 31.267],
      from: "1932-01-28",
      to: "1932-03-03",
      source: `${WIKI} (Chinese troops fired on Japanese sailors leaving their headquarters in Hongkou); ${JORDAN}. Position on North Sichuan Road approximate`,
    },
  ],
  bases: [
    { force: "china", kind: "airfield", name: "Hongqiao aerodrome", label: "Hongqiao", at: [121.334, 31.198], source: `${WIKI} (the Chinese Air Force sent nine aircraft to Hongqiao aerodrome on 28 January); position the modern airport's, approximate` },
  ],
  civilians: [
    {
      kind: "bombed",
      name: "Zhabei",
      at: [121.465, 31.257],
      date: "1932-01-29",
      to: "1932-02-01",
      text: "From 29 January Japanese naval aircraft bombed Zhabei, a crowded working-class district. The Commercial Press and its Oriental Library, one of the largest libraries in China, were burned. Much of the district was destroyed in the weeks of fighting.",
      source: `${JORDAN}; ${WIKI} (the Commercial Press and the Oriental Library destroyed)`,
    },
    {
      kind: "refugees",
      name: "Refugees into the International Settlement",
      at: [121.47, 31.236],
      date: "1932-01-29",
      text: "People fled Zhabei and Hongkou across Suzhou Creek into the International Settlement and the French Concession, which stayed outside the fighting.",
      source: `${WIKI}, citing ${JORDAN}; the Settlement and the Concession stayed outside the fighting`,
    },
  ],
};

const scene: Scene = {
  id: "january-28-incident",
  kind: "operational",
  forces: recordById("january-28-incident")!.forces,
  sources: [
    { title: "Foreign Relations of the United States, 1932, vol. III: The Far East", author: "US Department of State", kind: "official", page: "doc. 106, p. 89", url: "https://history.state.gov/historicaldocuments/frus1932v03/d106" },
    { title: "China's Trial by Fire: The Shanghai War of 1932 (Jordan, 2001), as cited by Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/January_28_incident" },
    { title: "Eight Hundred Heroes (Robinson, 2022), as cited by Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/January_28_incident" },
    { title: "January 28 incident", kind: "web", url: "https://en.wikipedia.org/wiki/January_28_incident" },
  ],
  summary:
    "A short undeclared war at Shanghai. After weeks of boycotts and clashes, Japanese marines attacked the Chinese district of Zhabei on the night of 28 January 1932 and met the Chinese 19th Route Army, which fought back for five weeks, joined in mid-February by the 5th Army. Japan brought in three army divisions; a landing behind the Chinese line at Liuhe on 1 March forced the Chinese to withdraw.",
  outcome:
    "The Chinese withdrew on 1–3 March and the Japanese commander ordered a halt on 3 March. The Shanghai Ceasefire Agreement of 5 May 1932 demilitarised the area around the city, where Chinese troops could no longer be stationed, while Japan kept a garrison in the Settlement.",
  aftermath:
    "The 19th Route Army's stand made it famous across China; it was moved to Fujian and rose against Chiang Kai-shek in November 1933. Losses: the Chinese count 14,801 killed, wounded and missing; Japan gave 738 killed and 2,257 wounded (as cited by Wikipedia).",
  civilians:
    "Zhabei, one of Shanghai's most crowded districts, was bombed and largely burned; the Commercial Press and its Oriental Library were destroyed, and people fled into the International Settlement and the French Concession. Western accounts put the civilian dead at some 10,000 (Robinson 2022, as cited by Wikipedia).",
  phases: [
    { date: "1932-01-28", title: "The attack on Zhabei", text: "Shortly before midnight some 3,000 Japanese sailors move out of Hongkou into Zhabei and meet the 19th Route Army. From the next day aircraft bomb the district." },
    { date: "1932-02-14", title: "Reinforcements", text: "Chiang Kai-shek sends the 5th Army, the 87th and 88th Divisions, to hold the line from Jiangwan to Miaohang; the Japanese army's 9th Division arrives." },
    { date: "1932-02-20", title: "The general attack", text: "The 9th Division attacks between Jiangwan and Miaohang under heavy bombardment. The Chinese line holds for a week; Jiangwan falls on 28 February." },
    { date: "1932-03-01", title: "Landing at Liuhe", text: "The 11th Division lands at Qiyakou near Liuhe, behind the Chinese left; the Chinese armies withdraw west." },
    { date: "1932-03-03", title: "Halt", text: "The Japanese commander orders a halt to the fighting; the League of Nations calls for a ceasefire the next day, and talks lead to the agreement of 5 May." },
  ],
  data,
};

export default scene;
