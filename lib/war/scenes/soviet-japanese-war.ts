/*
  The Soviet–Japanese War, 8 August – 2 September 1945 (Task 8j): the
  invasion of Manchuria (the child record soviet-invasion-of-manchuria,
  whose lines, operations and headquarters this scene shares), with
  northern Korea, southern Sakhalin and the Kuril Islands.

  Manchuria and Korea follow Glantz, August Storm (Leavenworth Papers 7,
  1983), maps 8 and 17. Glantz does not narrate Sakhalin and the Kurils;
  their dates are from Wikipedia and marked as such. Southern Sakhalin and
  the Kurils are shaded Japanese until their occupation was complete (25
  August and 1 September): the Soviet gains in them before then are shown
  by the operations' arrows and markers, not drawn as ground. Japan's home
  islands north of 35°N are shaded Japanese throughout. Every outline is
  approximate (geo/j-manchuria-fronts.ts).
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { MANCHURIA_LAND } from "./geo/j-manchuria";
import { W_JAPAN, W_SOVIET } from "./geo/j-manchuria-fronts";
import { CHRON, G, GEGENMIAO, M_BATTLES, M_CITIES, M_HQS, M_MOVES } from "./geo/j-manchuria-places";

const SAKH = "Wikipedia, 'Invasion of South Sakhalin'";
const KUR = "Wikipedia, 'Invasion of the Kuril Islands'";

const data: OperationalData = {
  bbox: { lon0: 110, lon1: 157, lat0: 35, lat1: 56 },
  land: MANCHURIA_LAND,
  rivers: [],
  labels: [
    { text: "Manchukuo", at: [125.6, 46.6], kind: "country" },
    { text: "Mongolia", at: [113.2, 46.6], kind: "country" },
    { text: "Soviet Union", at: [131.0, 52.0], kind: "country" },
    { text: "Korea", at: [127.0, 40.4], kind: "country" },
    { text: "Japan", at: [140.4, 39.4], kind: "country" },
    { text: "Sakhalin", at: [142.8, 50.6], kind: "region" },
    { text: "Kuril Islands", at: [152.6, 46.6], kind: "region" },
    { text: "Sea of Japan", at: [134.5, 40.2], kind: "sea" },
    { text: "Sea of Okhotsk", at: [148.5, 52.5], kind: "sea" },
    { text: "Pacific Ocean", at: [150.0, 40.0], kind: "sea" },
    { text: "Yellow Sea", at: [123.6, 36.4], kind: "sea" },
  ],
  cities: [
    ...M_CITIES,
    { name: "Toyohara", at: [142.73, 46.96] },
    { name: "Maoka", at: [142.05, 47.05] },
    { name: "Sapporo", at: [141.35, 43.06] },
    { name: "Tokyo", at: [139.69, 35.69], capital: true },
    { name: "Seoul", at: [126.98, 37.57] },
  ],
  phases: [
    {
      date: "1945-08-09",
      source: `${G}, map 8 (p. 27: the Manchurian border and the Kwantung Army's dispositions) and map 17 (p. 74: the plan); ${SAKH} (the border crossed on 11 August); the line in north China as in the Second Sino-Japanese War scene. Approximate`,
      front: { japan: W_JAPAN["1945-08-09"], "soviet-union": W_SOVIET["1945-08-09"] },
      moves: [...M_MOVES[0], { force: "soviet-union", formation: "16th Army into southern Sakhalin", path: [[142.7, 50.7], [142.65, 50.0], [142.6, 49.4]] }],
      battles: [
        ...M_BATTLES[0],
        { name: "South Sakhalin", at: [142.6, 49.6], date: "1945-08-11", to: "1945-08-25", text: "Soviet troops crossed the border on the 50th parallel early on 11 August; the occupation of southern Sakhalin was complete on 25 August.", source: SAKH },
      ],
    },
    {
      date: "1945-08-15",
      source: `${G}, map 17 (p. 75: the line of 15 August), pp. 100–106, 125, 147; ${SAKH}; ${KUR}. Southern Sakhalin and the Kurils left Japanese until their occupation was complete. Approximate`,
      front: { japan: W_JAPAN["1945-08-15"], "soviet-union": W_SOVIET["1945-08-15"] },
      moves: [
        ...M_MOVES[1],
        { force: "soviet-union", formation: "Landing at Toro", path: [[141.2, 49.5], [141.7, 49.3], [142.05, 49.17]] },
        { force: "soviet-union", formation: "Landing on Shumshu", path: [[157, 51.6], [156.7, 51.1], [156.4, 50.75]] },
      ],
      battles: [
        ...M_BATTLES[1],
        { name: "Japan accepts the Allied terms", at: [139.75, 35.68], date: "1945-08-14", kind: "surrender", text: "Japan accepted the Allied terms on 14 August; offensive action ended on the 15th.", source: `${CHRON}, p. 551` },
        { name: "Toro landing", at: [142.05, 49.17], date: "1945-08-16", source: SAKH },
        { name: "Shumshu", at: [156.3, 50.72], date: "1945-08-18", to: "1945-08-23", text: "Soviet troops landed on Shumshu, the northernmost Kuril island, on 18 August; the Japanese garrisons were ordered to surrender on the 23rd.", source: KUR },
      ],
    },
    {
      date: "1945-08-20",
      source: `${G}, map 17 (p. 75: the line of 20 August), pp. 102–104, 136, 147; ${SAKH}; ${KUR}. Harbin is drawn as taken; Kirin, Changchun and Mukden lie on the line. Approximate`,
      front: { japan: W_JAPAN["1945-08-20"], "soviet-union": W_SOVIET["1945-08-20"] },
      moves: [...M_MOVES[2], { force: "soviet-union", formation: "Down the Kurils to Urup", path: [[155.6, 50.1], [152.0, 47.3], [150.0, 45.9]] }],
      battles: [
        ...M_BATTLES[2],
        { name: "Maoka landing", at: [141.75, 47.0], date: "1945-08-20", source: SAKH },
        { name: "Shumshu", at: [156.3, 50.72], date: "1945-08-18", to: "1945-08-23", source: KUR },
        { name: "Kurils occupied to Urup", at: [150.0, 45.9], date: "1945-08-22", to: "1945-08-28", kind: "occupation", text: "Troops from Kamchatka occupied the islands from Urup northward between 22 and 28 August.", source: KUR },
        { name: "Toyohara", at: [142.73, 46.96], date: "1945-08-24", kind: "occupation", source: SAKH },
        { name: "Otomari", at: [142.75, 46.64], date: "1945-08-25", kind: "occupation", text: "The landing at Otomari on 25 August completed the occupation of southern Sakhalin.", source: SAKH },
      ],
    },
    {
      date: "1945-09-02",
      source: `${G}, pp. 103, 137; ${CHRON}, p. 551; ${KUR} (Kunashir and Shikotan on 1 September); the line south of the Great Wall as in the Second Sino-Japanese War scene; Korea south of the 38th parallel still Japanese until the American landings of 8 September. The Habomai islets, occupied after 2 September, are left with Hokkaido. Approximate`,
      front: { japan: W_JAPAN["1945-09-02"], "soviet-union": W_SOVIET["1945-09-02"] },
      moves: [],
      battles: [
        ...M_BATTLES[3],
        { name: "Kunashir and Shikotan", at: [146.0, 44.0], date: "1945-09-01", kind: "occupation", source: KUR },
      ],
    },
  ],
  hqs: M_HQS,
  bases: [],
  civilians: [
    GEGENMIAO,
    {
      kind: "bombed",
      name: "Maoka",
      at: [142.05, 47.05],
      date: "1945-08-20",
      text: "The port held more than 15,000 residents and evacuees when Soviet troops landed on 20 August. About 1,000 Japanese civilians are reported to have died, and some two-thirds of the town burned.",
      source: SAKH,
    },
    {
      kind: "bombed",
      name: "Toyohara",
      at: [142.73, 46.96],
      date: "1945-08-22",
      text: "On 22 August Soviet aircraft bombed the station square, where evacuees had gathered: over 100 casualties and about 400 houses destroyed; Japanese military reports give 400 to 500 dead.",
      source: SAKH,
    },
  ],
};

const scene: Scene = {
  id: "soviet-japanese-war",
  kind: "operational",
  forces: recordById("soviet-japanese-war")!.forces,
  sources: [
    { title: "August Storm: The Soviet 1945 Strategic Offensive in Manchuria (Leavenworth Papers No. 7)", author: "David M. Glantz", year: 1983, kind: "official", page: "maps 8 (p. 27) and 17 (pp. 74–75); pp. 26, 73–77, 98–106, 124–129, 136–138, 147, 177, 219", url: "https://archive.org/details/DTIC_ADA144378" },
    { title: "Chronology 1941–1945 (United States Army in World War II: Special Studies)", author: "Mary H. Williams", year: 1960, kind: "official", page: "pp. 550–551", url: "https://www.ibiblio.org/hyperwar/USA/USA-SS-Chronology/index.html" },
    { title: "Invasion of South Sakhalin", kind: "web", url: "https://en.wikipedia.org/wiki/Invasion_of_South_Sakhalin" },
    { title: "Invasion of the Kuril Islands", kind: "web", url: "https://en.wikipedia.org/wiki/Invasion_of_the_Kuril_Islands" },
    { title: "Soviet invasion of Manchuria", kind: "web", url: "https://en.wikipedia.org/wiki/Soviet_invasion_of_Manchuria" },
    { title: "Gegenmiao massacre", kind: "web", url: "https://en.wikipedia.org/wiki/Gegenmiao_massacre" },
    { title: "葛根廟事件 (Gegenmiao incident)", author: "Japanese Wikipedia", kind: "web", url: "https://ja.wikipedia.org/wiki/%E8%91%9B%E6%A0%B9%E5%BB%9F%E4%BA%8B%E4%BB%B6" },
  ],
  summary:
    "On 8 August 1945, two days after Hiroshima, the Soviet Union declared war on Japan, effective the next day (Chronology, pp. 550–551). Its armies invaded Manchuria and northern Korea from three sides at one minute past midnight on 9 August (Glantz, p. 177), crossed into southern Sakhalin on the 11th and landed in the Kuril Islands from the 18th.",
  outcome:
    "A Soviet victory. Japan accepted the Allied terms on 14 August; the Kwantung Army's capitulation was announced on 18 August (Glantz, p. 102), but fighting went on in places until late in the month. By 2 September, when Japan signed the surrender, Soviet troops held Manchuria, Inner Mongolia to the Great Wall, Korea to the 38th parallel, southern Sakhalin and the Kurils.",
  aftermath:
    "The Soviet Union kept southern Sakhalin and the Kurils; Japan still claims the southernmost islands (Wikipedia, 'Invasion of the Kuril Islands'). Korea was divided at the 38th parallel. Soviet figures give 84,000 Japanese killed and 594,000 taken prisoner in Manchuria and Korea, against 8,000 Soviet dead (Glantz, p. 219); the prisoners were taken to labour camps in Siberia, where many died (Wikipedia).",
  civilians:
    "Japanese settlers fled across Manchuria and Sakhalin. More than 1,000 refugees, most of them women and children, were killed by Soviet troops at Gegenmiao on 14 August; about 1,000 civilians are reported to have died at Maoka on Sakhalin on 20 August, and the bombing of Toyohara on 22 August hit evacuees at the station (Wikipedia). In all, 3,500 to 3,700 civilians are counted dead on southern Sakhalin. The markers state these; nothing is shown happening to anyone.",
  phases: [
    { date: "1945-08-09", title: "The Soviet Union enters the war", text: "Three Soviet fronts invade Manchuria from the west, north and east; in the west the 6th Guards Tank Army crosses the Grand Khingan unopposed. On 11 August Soviet troops cross into southern Sakhalin, and on the 12th into Korea." },
    { date: "1945-08-15", title: "The cease-fire order", text: "Japan accepts the Allied terms on 14 August, but the fighting goes on: Mutanchiang falls on the 16th, there are landings at Toro on Sakhalin on the 16th and on Shumshu in the Kurils on the 18th, and the Kwantung Army's capitulation is announced only on the 18th." },
    { date: "1945-08-20", title: "Occupation", text: "Soviet troops landed by air take the surrender of Harbin, Kirin, Changchun and Mukden. On Sakhalin they land at Maoka on the 20th and take Toyohara on the 24th; the Kurils are occupied south to Urup by the 28th." },
    { date: "1945-09-02", title: "Surrender", text: "Kunashir and Shikotan are occupied on 1 September. On 2 September Japan signs the instrument of surrender in Tokyo Bay." },
  ],
  data,
};

export default scene;
