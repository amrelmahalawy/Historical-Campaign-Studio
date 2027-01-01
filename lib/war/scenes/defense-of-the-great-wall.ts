/*
  The Defense of the Great Wall, 1 January – 31 May 1933 (Task 8d): the
  fight for Shanhaiguan, the Japanese and Manchukuoan conquest of Rehe
  (Jehol), the battles at the passes of the Wall, the advance into
  Luandong and toward Beiping, and the Tanggu Truce.

  Only the ground of Japan and Manchukuo is shaded. It is drawn by hand,
  generalised to about 10 km: the Liaoning–Rehe boundary, the line of the
  Great Wall from Shanhaiguan to Gubeikou, the Luan river, and on 31 May
  the line named in the Tanggu Truce (Yanqing, Changping, Shunyi,
  Tongzhou, Xianghe, Baodi, Lutai), which the Japanese had reached
  between Huairou and the sea. Approximate throughout; each phase's
  source names what it follows.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import { NORTH_CHINA_LAND, NORTH_CHINA_RIVERS, citiesIn } from "./geo/d-north-china";

const HSU = "Hsu Long-hsuen and Chang Ming-kai, History of the Sino-Japanese War (1937–1945) (1971; as cited by Wikipedia)";
const TANGGU = "The Tanggu Truce, 31 May 1933, in FRUS, Japan 1931–1941, vol. I, doc. 92, p. 120 (the Chinese to withdraw west and south of the line Yanqing, Changping, Gaoliying, Shunyi, Tongzhou, Xianghe, Baodi, Lintingkou, Ninghe, Lutai; the Japanese to withdraw to the Great Wall)";
const WIKI = "Wikipedia, 'Defense of the Great Wall'";
const JAWIKI = "Japanese Wikipedia, '熱河作戦' (the Wall crossed on 10 April against orders; a return order to the forward units on 19 April, the withdrawal complete on 23 April; the advance south of the Wall ordered on 3 May and begun on 7 May)";

const BBOX = { lon0: 115, lon1: 122, lat0: 38.5, lat1: 42.5 };

// The map's north-east and the sea off Liaodong and Shanhaiguan (water is not drawn).
const NE: LonLat[] = [[122, 42.5], [122, 38.5], [119.8, 38.5], [119.9, 39.85]];
// The Liaoning–Rehe boundary from the Wall north to the map's top edge.
const LIAONING_REHE: LonLat[] = [[119.84, 40.1], [120.3, 40.6], [120.75, 41.2], [121.3, 41.8], [121.8, 42.5]];
// The Great Wall from Shanhaiguan west to Gubeikou, through Jielingkou, Lengkou and Xifengkou (generalised).
const WALL: LonLat[] = [[119.756, 39.999], [119.35, 40.22], [118.75, 40.34], [118.3, 40.43], [117.7, 40.28], [117.15, 40.69]];
// Rehe's boundary with Chahar, from Gubeikou north to the map's top edge.
const REHE_WEST: LonLat[] = [[116.6, 40.95], [116.45, 41.4], [116.7, 42.0], [116.6, 42.5]];
// The Luan from its mouth up to Xifengkou, the western edge of Luandong.
const LUAN: LonLat[] = [[119.15, 39.3], [118.95, 39.5], [118.75, 39.7], [118.7, 39.95], [118.6, 40.2]];
// The line of the Tanggu Truce from the sea (Lutai, Baodi, Xianghe, Tongzhou, Shunyi) to Huairou, then north to Rehe; Changping, Gaoliying and Yanqing lie west of the ground the Japanese reached.
const TRUCE_LINE: LonLat[] = [[118.2, 38.9], [117.9, 39.15], [117.82, 39.33], [117.3, 39.72], [117.0, 39.76], [116.66, 39.91], [116.65, 40.13], [116.6, 40.33], [116.62, 40.62]];

const MANCHUKUO_1932: LonLat[] = [...NE, [119.756, 39.999], ...LIAONING_REHE];
const MANCHUKUO_REHE: LonLat[] = [...NE, ...WALL, ...REHE_WEST];
const LUANDONG: LonLat[] = [[122, 42.5], [122, 38.5], [119.8, 38.5], ...LUAN, ...WALL.slice(3), ...REHE_WEST];
const MAY_31: LonLat[] = [[122, 42.5], [122, 38.5], [119.8, 38.5], ...TRUCE_LINE, ...REHE_WEST];

const data: OperationalData = {
  bbox: BBOX,
  land: NORTH_CHINA_LAND,
  rivers: NORTH_CHINA_RIVERS,
  labels: [
    { text: "Rehe", at: [118.6, 41.6], kind: "region" },
    { text: "Manchukuo", at: [121.3, 42.2], kind: "country" },
    { text: "Hebei", at: [116.6, 39.2], kind: "region" },
    { text: "Bohai", at: [119.6, 39.0], kind: "sea" },
    { text: "Great Wall", at: [118.0, 40.45], kind: "region" },
  ],
  cities: citiesIn(BBOX),
  phases: [
    {
      date: "1933-01-01",
      source: `${WIKI}; Manchukuo's boundary with Rehe generalised by hand from a modern map of the old provinces, approximate`,
      front: { japan: [MANCHUKUO_1932] },
      moves: [],
      battles: [{ name: "Shanhaiguan", at: [119.756, 39.999], date: "1933-01-01", to: "1933-01-03" }],
    },
    {
      date: "1933-02-23",
      source: `As on 1 January (${WIKI}: the Rehe offensive opens on 23 February); approximate`,
      front: { japan: [MANCHUKUO_1932] },
      moves: [
        { force: "japan", formation: "8th Division", path: [[121.13, 41.1], [120.44, 41.58], [119.4, 41.24]] },
        { force: "japan", formation: "4th Cavalry Brigade", path: [[120.3, 42.45], [119.6, 42.35], [118.98, 42.3]] },
        { force: "japan", formation: "Cavalry and the 1st Special Tank Company to Chengde", path: [[119.4, 41.24], [118.7, 41.05], [118.02, 40.97]] },
      ],
      battles: [
        { name: "Chaoyang", at: [120.44, 41.58], date: "1933-02-25" },
        { name: "Chifeng", at: [118.943, 42.281], date: "1933-03-02" },
      ],
    },
    {
      date: "1933-03-11",
      source: `${WIKI} (Chengde taken on 4 March; the Japanese reach the Wall on 11 March); ${HSU}. Rehe's boundaries and the Wall generalised by hand, approximate`,
      front: { japan: [MANCHUKUO_REHE] },
      moves: [
        { force: "japan", formation: "8th Division's 16th Brigade", path: [[117.95, 40.95], [117.5, 40.85], [117.2, 40.72]] },
        { force: "japan", formation: "14th Mixed Brigade", path: [[118.2, 40.9], [118.3, 40.65], [118.32, 40.48]] },
        { force: "china", formation: "29th Army (Song Zheyuan)", path: [[117.6, 40.0], [117.95, 40.2], [118.25, 40.38]] },
      ],
      battles: [
        { name: "Lengkou Pass", at: [118.75, 40.34], date: "1933-03-04", to: "1933-04-11" },
        { name: "Gubeikou", at: [117.15, 40.69], date: "1933-03-07" },
        { name: "Xifengkou", at: [118.3, 40.43], date: "1933-03-09", to: "1933-04-08" },
      ],
    },
    {
      date: "1933-04-11",
      source: `${WIKI} (Xifengkou evacuated on 8 April, Lengkou retaken on 11 April); ${JAWIKI}. Luandong bounded by the Luan, generalised by hand, approximate; it is shown held for the whole phase, though the Kwantung Army was back on the Wall from 23 April until 7 May`,
      front: { japan: [LUANDONG] },
      moves: [{ force: "japan", formation: "Kwantung Army across the Wall into Luandong", path: [[119.3, 40.35], [119.1, 40.05], [118.95, 39.8]] }],
      battles: [
        { name: "Lengkou Pass", at: [118.75, 40.34], date: "1933-03-04", to: "1933-04-11" },
        { name: "Xifengkou", at: [118.3, 40.43], date: "1933-03-09", to: "1933-04-08" },
      ],
    },
    {
      date: "1933-05-31",
      source: `${TANGGU}; ${WIKI} (the May advance). The truce line generalised from the places the truce names; where the Japanese stood behind it is approximate`,
      front: { japan: [MAY_31] },
      moves: [
        { force: "japan", formation: "Kwantung Army's May offensive toward Beiping", path: [[117.15, 40.66], [116.95, 40.48], [116.75, 40.3]] },
        { force: "japan", formation: "Kwantung Army across the Luan", path: [[118.7, 39.95], [118.2, 39.8], [117.6, 39.7]] },
      ],
      battles: [],
    },
  ],
  hqs: [
    { force: "china", unit: "Beiping Branch Military Council", name: "Beiping Branch of the Military Affairs Commission (Zhang Xueliang)", label: "Zhang Xueliang", at: [116.39, 39.91], from: "1933-01-01", to: "1933-03-11", source: `${WIKI} (Zhang Xueliang resigned to He Yingqin on 12 March). Position: Beiping, the building not placed` },
    { force: "china", unit: "Beiping Branch Military Council", name: "Beiping Branch of the Military Affairs Commission (He Yingqin)", label: "He Yingqin", at: [116.39, 39.91], from: "1933-03-12", to: "1933-05-31", source: `${WIKI}. Position: Beiping, the building not placed` },
    { force: "china", name: "Rehe provincial government (Tang Yulin), Chengde", label: "Tang Yulin", at: [117.93, 40.98], from: "1933-01-01", to: "1933-03-03", source: `${WIKI} (Tang Yulin abandoned Chengde before the Japanese entered on 4 March; the day he left is not given: shown to 3 March)` },
  ],
  bases: [],
};

const scene: Scene = {
  id: "defense-of-the-great-wall",
  kind: "operational",
  forces: recordById("defense-of-the-great-wall")!.forces,
  sources: [
    { title: "Papers Relating to the Foreign Relations of the United States: Japan, 1931–1941, vol. I", author: "US Department of State", year: 1943, kind: "official", page: "doc. 92, p. 120 (the Tanggu Truce)", url: "https://history.state.gov/historicaldocuments/frus1931-41v01/d92" },
    { title: "History of the Sino-Japanese War (1937–1945) (Hsu and Chang, 1971), as cited by Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Defense_of_the_Great_Wall" },
    { title: "熱河作戦 (Operation Nekka)", author: "Japanese Wikipedia", kind: "web", url: "https://ja.wikipedia.org/wiki/%E7%86%B1%E6%B2%B3%E4%BD%9C%E6%88%A6" },
    { title: "Defense of the Great Wall", kind: "web", url: "https://en.wikipedia.org/wiki/Defense_of_the_Great_Wall" },
  ],
  summary:
    "After Manchuria, the Kwantung Army turned on Rehe (Jehol), the province between Manchukuo and the Great Wall, and then on the Wall's passes north-east of Beiping. Chinese armies held the passes at Gubeikou, Xifengkou and Lengkou for weeks with heavy losses, until Japanese advances south of the Wall brought them close to Beiping and Tianjin.",
  outcome:
    "Japanese victory. Rehe was joined to Manchukuo, and under the Tanggu Truce of 31 May 1933 the Chinese army withdrew west and south of the line Yanqing–Changping–Gaoliying–Shunyi–Tongzhou–Xianghe–Baodi–Lintingkou–Ninghe–Lutai and undertook not to cross it, the Japanese were to withdraw to the Wall, and Chinese police kept order in the zone between.",
  aftermath:
    "The demilitarised zone opened eastern Hebei to Japanese influence; in 1935 it became the East Hebei Autonomous Council, a Japanese client regime. Figures for the losses vary widely between the sources: Chinese reports give some 16,000 killed and 22,600 wounded from January to 24 May, but which forces they count is not clear (as cited by Wikipedia).",
  phases: [
    { date: "1933-01-01", title: "Shanhaiguan", text: "A staged incident at Shanhaiguan, where the Wall meets the sea, is followed on 3 January by an attack of the Japanese 8th Division with armoured trains, tanks, bombers and the guns of the 2nd Fleet. The Chinese 626th Regiment gives up the pass." },
    { date: "1933-02-23", title: "Rehe", text: "Japanese and Manchukuoan forces invade Rehe. Chaoyang falls on 25 February and Chifeng on 2 March; on 4 March cavalry and a tank company enter Chengde, which its governor Tang Yulin had abandoned." },
    { date: "1933-03-11", title: "The passes", text: "The Japanese reach the Wall. Chinese armies fight for the passes: the 29th Army's night raids at Xifengkou, the 67th Army and the Central Army's divisions at Gubeikou, the 32nd Army at Lengkou. Zhang Xueliang resigns on 12 March and He Yingqin takes his place." },
    { date: "1933-04-11", title: "Luandong", text: "Xifengkou is evacuated on 8 April and Lengkou retaken on 11 April; the Kwantung Army crosses the Wall into the country east of the Luan. Recalled on 19 April, it is back on the Wall by 23 April; on 3 May it is ordered south again, and the new advance begins on 7 May." },
    { date: "1933-05-31", title: "The Tanggu Truce", text: "A renewed Japanese advance in May reaches Miyun and the outskirts of Beiping; the Chinese give up their last positions on the Wall on 20 May. The truce signed at Tanggu on 31 May ends the campaign." },
  ],
  data,
};

export default scene;
