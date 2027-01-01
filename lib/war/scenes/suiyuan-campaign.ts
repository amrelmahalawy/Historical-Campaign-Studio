/*
  The Suiyuan campaign, November 1936 (Task 8d): the Japanese-backed
  attack of the Mongol Military Government and Wang Ying's Grand Han
  Righteous Army on Hongort, and Fu Zuoyi's counter-offensive that took
  Bailingmiao.

  The boundary between the ground of the Mongol Military Government (with
  the northern Chahar counties) and Chinese-held Suiyuan is drawn by hand,
  generalised to about 20 km, around the places the sources name:
  Shangdu and Dehua on the one side, Hongort, Wuchuan and Guisui on the
  other, Bailingmiao on the Mongol side until 24 November. Everything
  between them is approximate. The north and west of the map, Mongol
  banners under the Chinese government, are shaded as China.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import { NORTH_CHINA_LAND, NORTH_CHINA_RIVERS, citiesIn } from "./geo/d-north-china";

const JOWETT = "Jowett, Rays of the Rising Sun, vol. 1 (2004; as cited by Wikipedia)";
const FRUS = "FRUS 1936, vol. IV, doc. 380, p. 388 (Johnson, Peiping, 25 November 1936: four Suiyuan regiments captured Pailingmiao on the morning of the 24th; Nanjing told Teh Wang to withdraw from Pailingmiao)";
const WIKI = "Wikipedia, 'Suiyuan campaign'";
const PRESS = "Nelson Evening Mail, 26 November 1936, 'Chinese capture Pailingmiao', via Papers Past (Bailingmiao taken)";

const BBOX = { lon0: 106, lon1: 116, lat0: 39, lat1: 44 };

// The line between the two sides from the map's east edge west, around Hongort, to Bailingmiao and north.
const LINE_NOV: LonLat[] = [[116, 41.75], [115.6, 41.6], [115.0, 41.45], [114.3, 41.45], [113.45, 41.35], [113.45, 42.0], [112.5, 42.05], [111.3, 41.95], [110.8, 41.5], [110.1, 41.45], [109.5, 41.8], [109.3, 44]];
// After Bailingmiao: the Mongol forces back east of it.
const LINE_LATE_NOV: LonLat[] = [[116, 41.75], [115.6, 41.6], [115.0, 41.45], [114.3, 41.45], [113.45, 41.35], [113.45, 42.0], [112.6, 42.1], [112.2, 42.6], [112.0, 44]];

const mongol = (line: LonLat[]): LonLat[] => [[116, 44], ...line];
const chinese = (line: LonLat[]): LonLat[] => [[106, 39], [116, 39], ...line, [106, 44]];

const data: OperationalData = {
  bbox: BBOX,
  view: { lon0: 108.5, lon1: 116, lat0: 39.6, lat1: 43.2 },
  land: NORTH_CHINA_LAND,
  rivers: NORTH_CHINA_RIVERS,
  labels: [
    { text: "Suiyuan", at: [111.0, 40.2], kind: "region" },
    { text: "Chahar", at: [114.8, 42.4], kind: "region" },
    { text: "Shanxi", at: [112.8, 39.4], kind: "region" },
  ],
  cities: citiesIn(BBOX),
  phases: [
    {
      date: "1936-11-14",
      source: `${WIKI} (the attack on Hongort, 14/15–16 November); ${JOWETT} (Bailingmiao the Mongol headquarters). The line between the sides hand-drawn, approximate`,
      front: { japan: [mongol(LINE_NOV)], china: [chinese(LINE_NOV)] },
      moves: [{ force: "japan", formation: "Grand Han Righteous Army and Mongol cavalry on Hongort", path: [[113.95, 41.8], [113.6, 41.72], [113.32, 41.69]] }],
      battles: [{ name: "Hongort", at: [113.214, 41.685], date: "1936-11-14", to: "1936-11-16" }],
    },
    {
      date: "1936-11-17",
      source: `${WIKI} (the counter-attack at Hongort on 17 November); as on 14 November, approximate`,
      front: { japan: [mongol(LINE_NOV)], china: [chinese(LINE_NOV)] },
      moves: [{ force: "china", formation: "35th Army counter-attacks at Hongort", path: [[112.6, 41.35], [112.95, 41.55], [113.12, 41.66]] }],
      battles: [{ name: "Hongort", at: [113.214, 41.685], date: "1936-11-17" }],
    },
    {
      date: "1936-11-24",
      source: `${FRUS}; ${PRESS}; ${WIKI} (the night attack). The new line hand-drawn, approximate`,
      front: { japan: [mongol(LINE_LATE_NOV)], china: [chinese(LINE_LATE_NOV)] },
      moves: [{ force: "china", formation: "35th Army's night march on Bailingmiao", path: [[111.45, 41.1], [111.0, 41.42], [110.55, 41.66]] }],
      battles: [{ name: "Bailingmiao", at: [110.43, 41.698], date: "1936-11-23", to: "1936-11-24" }],
    },
  ],
  hqs: [
    {
      force: "japan",
      name: "Mongol headquarters at Bailingmiao",
      label: "Bailingmiao HQ",
      at: [110.43, 41.698],
      from: "1936-10",
      to: "1936-11-23",
      source: `${FRUS} (Teh Wang's forces at Pailingmiao until it was taken on the 24th); ${WIKI}, citing ${JOWETT} (Bailingmiao the Mongol headquarters). Position: the monastery town`,
    },
    {
      force: "china",
      name: "Suiyuan provincial government (Fu Zuoyi), Guisui",
      label: "Fu Zuoyi",
      at: [111.67, 40.82],
      from: "1936-10",
      to: "1936-11",
      source: `${WIKI} (Fu Zuoyi, chairman of Suiyuan province, commanded the defence); position: the provincial capital, the building not placed`,
    },
  ],
  bases: [],
};

const scene: Scene = {
  id: "suiyuan-campaign",
  kind: "operational",
  forces: recordById("suiyuan-campaign")!.forces,
  sources: [
    { title: "Foreign Relations of the United States, 1936, vol. IV: The Far East", author: "US Department of State", kind: "official", page: "doc. 380, p. 388", url: "https://history.state.gov/historicaldocuments/frus1936v04/d380" },
    { title: "Rays of the Rising Sun, vol. 1 (Jowett, 2004), as cited by Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Suiyuan_campaign" },
    { title: "Suiyuan campaign", kind: "web", url: "https://en.wikipedia.org/wiki/Suiyuan_campaign" },
    { title: "Chinese capture Pailingmiao", author: "Nelson Evening Mail, 26 November 1936, via Papers Past", kind: "archive", url: "https://paperspast.natlib.govt.nz/newspapers/NEM19361126.2.87" },
  ],
  summary:
    "In late 1936 the Mongol Military Government of Prince Demchugdongrub, with Wang Ying's Grand Han Righteous Army, Japanese advisers and aircraft, tried to take Suiyuan from the Chinese. Fu Zuoyi's 35th Army threw back the attack on Hongort and then took the Mongol base at Bailingmiao in a night attack.",
  outcome:
    "Chinese victory. Hongort held, Bailingmiao fell on 24 November, and a counter-attack by Wang Ying's army in December failed; the Grand Han Righteous Army broke up. The campaign was celebrated across China as the first defeat of a Japanese-backed force.",
  aftermath:
    "The victory added to the pressure on Chiang Kai-shek to stop fighting the Communists and resist Japan, which came to a head in the Xi'an Incident of December 1936. After the war began in 1937 the Japanese took Suiyuan, and the Mongol government became part of Mengjiang.",
  phases: [
    { date: "1936-11-14", title: "Hongort", text: "Japanese-backed Mongol troops and Wang Ying's Grand Han Righteous Army attack the Chinese garrison at Hongort, north-east of Guisui, with Japanese air support." },
    { date: "1936-11-17", title: "Counter-attack", text: "The 35th Army counter-attacks at Hongort and drives the attackers off." },
    { date: "1936-11-24", title: "Bailingmiao", text: "After a night march through the cold, Fu Zuoyi's troops attack Bailingmiao, the Mongol headquarters, and take it on 24 November." },
  ],
  data,
};

export default scene;
