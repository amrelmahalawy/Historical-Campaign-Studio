/*
  The China Burma India Theater, March 1942 – October 1944 (Task 8j): the
  American theater under General Stilwell, whose ground ran from India
  across Burma to China. The map shows the Allied-held ground of India,
  Burma and China on five dates, and the theater headquarters at Chungking.

  The anchors are Romanus and Sunderland's three CBI volumes (CMH 1953–59)
  and the CMH Chronology 1941–1945, read on HyperWar. The ground is traced
  by hand (geo/j-cbi.ts) and approximate; India is drawn with Nepal and
  Bhutan, and China west to the edge of Tibet. Rings over the sea are
  invisible (fills are clipped to the land). Japanese-held ports on the
  China coast are holes.
*/
import { recordById } from "../catalogue";
import type { CommandData, Scene } from "../types";
import { ASIA_LAND } from "./geo/j-asia";
import {
  CHINA_1942, CHINA_APR_1944, CHINA_AUG_1944, CHINA_OCT_1944, FUZHOU, GUANGZHOU_HONG_KONG, HAINAN, IMPHAL_PLAIN, INDIA, INDIA_APR_1944,
  INDIA_AUG_1944, INDIA_BURMA_CHINA_MAR_1942, SHANTOU, WEST_RIVER_OCT_1944, XIAMEN,
} from "./geo/j-cbi";
import { clip, clipAll } from "./geo/j-shapes";

const MISSION = "Romanus and Sunderland, Stilwell's Mission to China (CMH 1953)";
const TIME = "Romanus and Sunderland, Time Runs Out in CBI (CMH 1959)";
const CHRON = "Williams, Chronology 1941–1945 (CMH 1960)";
const ICHIGO = "Wikipedia, 'Operation Ichi-Go'";
const BBOX = { lon0: 70, lon1: 122, lat0: 8, lat1: 40 };
const COAST_HOLES = [GUANGZHOU_HONG_KONG, XIAMEN, SHANTOU, HAINAN];
// India's rings run south of Ceylon, beyond the map's edge at 8°N.
const [INDIA_1942, INDIA_APRIL, INDIA_AUGUST, ALL_MARCH] = [INDIA, INDIA_APR_1944, INDIA_AUG_1944, INDIA_BURMA_CHINA_MAR_1942].map((r) => clip(r, BBOX));

const data: CommandData = {
  bbox: BBOX,
  land: clipAll(ASIA_LAND, BBOX),
  labels: [
    { text: "India", at: [78.5, 22.0], kind: "country" },
    { text: "Burma", at: [95.6, 22.6], kind: "country" },
    { text: "China", at: [106.0, 33.0], kind: "country" },
    { text: "Tibet", at: [87.0, 32.5], kind: "region" },
    { text: "Thailand", at: [101.0, 15.6], kind: "country" },
    { text: "Indochina", at: [105.6, 15.0], kind: "country" },
    { text: "Bay of Bengal", at: [88.0, 15.0], kind: "sea" },
    { text: "Arabian Sea", at: [73.0, 14.5], kind: "sea" },
    { text: "South China Sea", at: [115.0, 16.5], kind: "sea" },
  ],
  cities: [
    { name: "New Delhi", at: [77.2, 28.61], capital: true },
    { name: "Calcutta", at: [88.36, 22.57] },
    { name: "Ledo", at: [95.73, 27.29] },
    { name: "Imphal", at: [93.94, 24.82] },
    { name: "Rangoon", at: [96.16, 16.8] },
    { name: "Mandalay", at: [96.08, 21.97] },
    { name: "Lashio", at: [97.75, 22.93] },
    { name: "Myitkyina", at: [97.4, 25.38] },
    { name: "Kunming", at: [102.71, 25.04] },
    { name: "Chengtu", at: [104.07, 30.67] },
    { name: "Hengyang", at: [112.57, 26.89] },
    { name: "Kweilin", at: [110.29, 25.27] },
    { name: "Hong Kong", at: [114.17, 22.3] },
    { name: "Nanking", at: [118.78, 32.06] },
    { name: "Peking", at: [116.4, 39.9] },
  ],
  areas: [
    {
      date: "1942-03-04",
      area: [ALL_MARCH, ...COAST_HOLES],
      source: `${MISSION}, p. 94 (the headquarters set up at Chungking on 4 March 1942); ${CHRON}, pp. 25–27 (the Sittang bridge blown on 23 February; Rangoon held until 7 March); China as in the Second Sino-Japanese War scene. Approximate`,
    },
    {
      date: "1942-05-20",
      area: [INDIA_1942, CHINA_1942, ...COAST_HOLES],
      source: `${CHRON}, pp. 35–38 (Lashio on 29 April, Bhamo on 4 May, Myitkyina on 8 May; the Japanese across the Salween on 12 May; the British reach Tamu in Assam on 14 May); ${MISSION}, pp. 137, 140. Fort Hertz in the far north of Burma, held throughout, is not drawn. Approximate`,
    },
    {
      date: "1944-04-17",
      area: [INDIA_APRIL, IMPHAL_PLAIN, CHINA_APR_1944, ...COAST_HOLES],
      source: `${CHRON}, pp. 39, 179, 184–187 (Jinhua lost on 28 May 1942; Walawbum on 9 March 1944 gives the Chinese the Hukawng valley; Shaduzup on 29 March; the Imphal–Kohima road cut on 29 March and IV Corps surrounded at Imphal by 9 April; the Japanese cross the Yellow River in Honan on 17 April). The Japanese ground in Manipur is generalised. Approximate`,
    },
    {
      date: "1944-08-03",
      area: [INDIA_AUGUST, CHINA_AUG_1944, ...COAST_HOLES],
      source: `${CHRON}, pp. 216, 219, 236, 242, 245 (the Kohima–Imphal road reopened on 22 June; Mogaung on 26 June; Myitkyina falls at 1545 on 3 August; Hengyang under siege, taken on 8 August); ${ICHIGO} (Honan in May, Changsha on 18 June). Approximate`,
    },
    {
      date: "1944-10-24",
      area: [INDIA_AUGUST, CHINA_OCT_1944, WEST_RIVER_OCT_1944, XIAMEN, SHANTOU, HAINAN, FUZHOU],
      source: `${TIME}, p. 6 (the theater divided: Sultan takes India-Burma on 24 October 1944, Wedemeyer China on 31 October); ${CHRON}, p. 272 (Tengchung taken by 14 September); ${ICHIGO} (Lingling and Chuanhsien in September; Wuchow on 22 September; Foochow in October). Approximate`,
    },
  ],
  hqs: [
    {
      force: "allies",
      name: "Headquarters, American Army Forces, China, Burma and India, Chungking (Stilwell)",
      label: "Stilwell (Chungking)",
      at: [106.55, 29.56],
      from: "1942-03-04",
      to: "1944-10-24",
      source: `${MISSION}, p. 94; ${TIME}, p. 6`,
    },
  ],
  subordinate: ["burma-campaign"],
};

const scene: Scene = {
  id: "china-burma-india-theater",
  kind: "command",
  forces: recordById("china-burma-india-theater")!.forces,
  sources: [
    { title: "Stilwell's Mission to China (United States Army in World War II: China-Burma-India Theater)", author: "Charles F. Romanus and Riley Sunderland", year: 1953, kind: "official", page: "pp. 94, 105, 127–140", url: "https://www.ibiblio.org/hyperwar/USA/USA-CBI-Mission/index.html" },
    { title: "Time Runs Out in CBI (United States Army in World War II: China-Burma-India Theater)", author: "Charles F. Romanus and Riley Sunderland", year: 1959, kind: "official", page: "p. 6", url: "https://www.ibiblio.org/hyperwar/USA/USA-CBI-Time/index.html" },
    { title: "Chronology 1941–1945 (United States Army in World War II: Special Studies)", author: "Mary H. Williams", year: 1960, kind: "official", page: "pp. 25–39, 179–272", url: "https://www.ibiblio.org/hyperwar/USA/USA-SS-Chronology/index.html" },
    { title: "Operation Ichi-Go", kind: "web", url: "https://en.wikipedia.org/wiki/Operation_Ichi-Go" },
    { title: "China Burma India Theater", kind: "web", url: "https://en.wikipedia.org/wiki/China_Burma_India_Theater" },
  ],
  summary:
    "The American theater of war in China, Burma and India. General Joseph Stilwell set up its headquarters at Chungking on 4 March 1942 (Romanus and Sunderland, Mission, p. 94); he was at once Chiang Kai-shek's chief of staff and commander of the American forces. Its work was to keep China in the war: by the air route over the Hump from India once Burma was lost, and by the Ledo Road through northern Burma.",
  outcome:
    "The theater was divided in October 1944, after Stilwell's recall: General Sultan took the India-Burma Theater on 24 October and General Wedemeyer the China Theater on 31 October (Time Runs Out, p. 6).",
  aftermath:
    "Northern Burma was cleared in the months that followed, opening the land route to China again. In China the Ichi-go offensive went on to take Kweilin and Liuchow on 10 November 1944 (Chronology, p. 322).",
  phases: [
    { date: "1942-03-04", title: "The theater formed", text: "Stilwell's headquarters opens at Chungking. In Burma the Japanese have crossed the Sittang; Rangoon is given up on 7 March." },
    { date: "1942-05-20", title: "Burma lost", text: "Lashio falls on 29 April, cutting the Burma Road, and Myitkyina on 8 May. Stilwell walks out to India, and the British forces reach Tamu in Assam on 14 May. China can now be supplied only by air over the Hump." },
    { date: "1944-04-17", title: "Hukawng, Imphal and Honan", text: "Chinese and American troops have cleared the Hukawng valley in northern Burma; the Japanese have surrounded the British at Imphal and Kohima; and on 17 April Japan opens Ichi-go, its last great offensive in China." },
    { date: "1944-08-03", title: "Myitkyina", text: "Myitkyina, under attack since May, falls on 3 August. The Japanese have been thrown back from India, but in China they have taken Honan and Changsha and are besieging Hengyang." },
    { date: "1944-10-24", title: "The theater divided", text: "With Stilwell recalled, the theater is split into India-Burma under Sultan and China under Wedemeyer. The Japanese have reached northern Kwangsi and are closing on Kweilin." },
  ],
  data,
};

export default scene;
