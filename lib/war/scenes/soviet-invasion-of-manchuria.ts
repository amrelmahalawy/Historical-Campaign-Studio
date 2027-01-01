/*
  The Soviet invasion of Manchuria, 9 August – 2 September 1945 (Task 8j):
  four phases from the crossing of the borders to Japan's surrender.

  The anchor is Glantz, August Storm (Leavenworth Papers 7, Combat Studies
  Institute 1983), read in the archive.org scan: map 8 (p. 27) for the
  Japanese dispositions and headquarters, map 17 (pp. 74–75) for the plan
  and the lines of 15 and 20 August, and the text for the day each place
  was taken. Page numbers are the printed ones (the scan's leaf less 20).

  The ground is drawn by hand from those maps, generalised to some
  20–50 km (geo/j-manchuria-fronts.ts); all of it is approximate. After the
  Kwantung Army's capitulation was announced on 18 August (p. 102) most of
  what the map still shades as Japanese was ground the Soviet armies had
  not yet reached, not ground anyone still fought for. Civilians are
  markers with sourced text, never targets: nothing is shown happening to
  them (spec §11).
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { MANCHURIA_LAND } from "./geo/j-manchuria";
import { M_JAPAN, M_SOVIET } from "./geo/j-manchuria-fronts";
import { CHRON, G, GEGENMIAO, M_BATTLES, M_CITIES, M_HQS, M_MOVES } from "./geo/j-manchuria-places";
import { clipAll } from "./geo/j-shapes";

const BBOX = { lon0: 110, lon1: 136, lat0: 38, lat1: 54 };

const data: OperationalData = {
  bbox: BBOX,
  land: clipAll(MANCHURIA_LAND, BBOX),
  rivers: [],
  labels: [
    { text: "Manchukuo", at: [125.6, 46.6], kind: "country" },
    { text: "Mongolia", at: [113.2, 46.6], kind: "country" },
    { text: "Soviet Union", at: [130.5, 51.6], kind: "country" },
    { text: "Korea", at: [127.0, 40.4], kind: "country" },
    { text: "Inner Mongolia", at: [116.0, 43.6], kind: "region" },
    { text: "Sea of Japan", at: [133.5, 40.6], kind: "sea" },
    { text: "Bohai", at: [120.0, 39.1], kind: "sea" },
  ],
  cities: M_CITIES,
  phases: [
    {
      date: "1945-08-09",
      source: `${G}, map 8 (p. 27: the Manchurian border and the Kwantung Army's dispositions) and map 17 (p. 74: the plan); the line in north China as in the Second Sino-Japanese War scene. Approximate`,
      front: { japan: M_JAPAN["1945-08-09"], "soviet-union": M_SOVIET["1945-08-09"] },
      moves: M_MOVES[0],
      battles: M_BATTLES[0],
    },
    {
      date: "1945-08-15",
      source: `${G}, map 17 (p. 75: the line of 15 August), pp. 100–106, 125, 147. Approximate`,
      front: { japan: M_JAPAN["1945-08-15"], "soviet-union": M_SOVIET["1945-08-15"] },
      moves: M_MOVES[1],
      battles: M_BATTLES[1],
    },
    {
      date: "1945-08-20",
      source: `${G}, map 17 (p. 75: the line of 20 August), pp. 102–104, 136, 147. Harbin is drawn as taken; Kirin, Changchun and Mukden lie on the line. Approximate`,
      front: { japan: M_JAPAN["1945-08-20"], "soviet-union": M_SOVIET["1945-08-20"] },
      moves: M_MOVES[2],
      battles: M_BATTLES[2],
    },
    {
      date: "1945-09-02",
      source: `${G}, pp. 103, 137 (Kailu, Chaoyang and Fuhsin occupied on 1 September; 25th Army at the 38th parallel by the end of August); ${CHRON}, p. 551; the line south of the Great Wall as in the Second Sino-Japanese War scene. Approximate`,
      front: { japan: M_JAPAN["1945-09-02"], "soviet-union": M_SOVIET["1945-09-02"] },
      moves: M_MOVES[3],
      battles: M_BATTLES[3],
    },
  ],
  hqs: M_HQS,
  bases: [],
  civilians: [GEGENMIAO],
};

const scene: Scene = {
  id: "soviet-invasion-of-manchuria",
  kind: "operational",
  forces: recordById("soviet-invasion-of-manchuria")!.forces,
  sources: [
    { title: "August Storm: The Soviet 1945 Strategic Offensive in Manchuria (Leavenworth Papers No. 7)", author: "David M. Glantz", year: 1983, kind: "official", page: "maps 8 (p. 27) and 17 (pp. 74–75); pp. 26, 73–77, 98–106, 124–129, 136–138, 147, 177, 219", url: "https://archive.org/details/DTIC_ADA144378" },
    { title: "Chronology 1941–1945 (United States Army in World War II: Special Studies)", author: "Mary H. Williams", year: 1960, kind: "official", page: "p. 551", url: "https://www.ibiblio.org/hyperwar/USA/USA-SS-Chronology/index.html" },
    { title: "Soviet invasion of Manchuria", kind: "web", url: "https://en.wikipedia.org/wiki/Soviet_invasion_of_Manchuria" },
    { title: "Gegenmiao massacre", kind: "web", url: "https://en.wikipedia.org/wiki/Gegenmiao_massacre" },
    { title: "葛根廟事件 (Gegenmiao incident)", author: "Japanese Wikipedia", kind: "web", url: "https://ja.wikipedia.org/wiki/%E8%91%9B%E6%A0%B9%E5%BB%9F%E4%BA%8B%E4%BB%B6" },
  ],
  summary:
    "On 8 August 1945 the Soviet Union declared war on Japan, effective the next day (Chronology, p. 551), and at one minute past midnight on the 9th three Soviet fronts invaded Manchuria from the west, north and east: the Trans-Baikal Front across the deserts of Inner Mongolia and the Grand Khingan, the 2nd Far Eastern Front over the Amur, and the 1st Far Eastern Front through the fortified hills east of Mutanchiang (Glantz, pp. 73–77, 177). The Kwantung Army was overwhelmed within a week.",
  outcome:
    "A Soviet victory. The emperor's cease-fire order of 14 August reached the Kwantung Army slowly; its capitulation was announced on 18 August, and Soviet troops, landed by air in the great cities, occupied Manchuria, northern Korea to the 38th parallel and Inner Mongolia to the Great Wall by the end of the month (Glantz, pp. 102–104, 137).",
  aftermath:
    "Soviet figures give 84,000 Japanese killed and 594,000 taken prisoner, against 8,000 Soviet dead and 24,000 wounded; Japanese figures are lower and leave out the missing, the Manchukuoan troops and the civilians caught up in the fighting (Glantz, p. 219, note 1). The prisoners were taken to labour camps in Siberia, where many died (Wikipedia, 'Soviet invasion of Manchuria'). Korea was divided at the 38th parallel, and the Soviets handed captured Japanese arms to the Chinese Communists (Glantz, p. 102).",
  civilians:
    "Japanese settlers fled the border regions when the invasion began. The marker at Gegenmiao, where more than 1,000 refugees, most of them women and children, were killed by Soviet troops on 14 August, names one of the worst incidents (Japanese and English Wikipedia). Glantz notes that Japanese reservists and civilians who joined the garrisons of the fortified regions are among the Soviet count of the dead (p. 219). Nothing is shown happening to them.",
  phases: [
    { date: "1945-08-09", title: "The invasion", text: "In the west the 6th Guards Tank Army crosses the Grand Khingan unopposed; the fortified regions on the borders, at Hailar, Hutou and Tungning, are bypassed and besieged. On 12 August Soviet troops enter Korea." },
    { date: "1945-08-15", title: "The cease-fire order", text: "On the evening of 14 August the emperor orders a cease-fire, but General Yamada at first contradicts it and the Soviets press on. Mutanchiang, Chiamussu and Taonan fall on the 16th, Chihfeng on the 17th; the capitulation of the Kwantung Army is announced on the 18th, and Tsitsihar is occupied on the 19th." },
    { date: "1945-08-20", title: "Occupation", text: "Soviet troops landed by air take the surrender of Harbin, Kirin, Changchun and Mukden; the tank armies follow, and move on by rail to Port Arthur and Dairen. The last Japanese strongpoint at Tungning falls on 25 August." },
    { date: "1945-09-02", title: "Surrender", text: "Japan signs the instrument of surrender in Tokyo Bay. The Soviet armies hold Manchuria, Inner Mongolia to the Great Wall and Korea to the 38th parallel." },
  ],
  data,
};

export default scene;
