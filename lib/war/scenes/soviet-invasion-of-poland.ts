/*
  The Soviet invasion of Poland, 17 September – 6 October 1939 (spec §11,
  "Operational"; plan Tasks 8d–8m, batch 8f): the ground the Soviet Union,
  Germany (its co-belligerent, never its enemy here) and Poland held at four
  dated phases in the east of the country, the Soviet fronts' thrusts and
  the civilians.

  Fronts are traced by hand (geo/f-poland-fronts.ts), generalised to about
  20–30 km, and cut to the record's region (21–28.5°E, 48–56°N). No
  headquarters is shown: no source checked gives a dated position for the
  Belorussian or Ukrainian Front's HQ, or for a Polish command in the east,
  inside the record's dates.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Region, Scene } from "../types";
import { POLAND_LAND } from "./geo/f-poland";
import { POLAND_CITIES, POLAND_LABELS, POLAND_RIVERS } from "./geo/f-poland-places";
import { FRONT_09_17, GERMAN_BAY, KOCK_POCKET, LINE_09_22, LINE_BUG, POLESIE_POCKET, SU_BEYOND, USSR_1939, WARSAW_POCKET, polishEastOf, sovietEastOf } from "./geo/f-poland-fronts";
import { EP_OUTER, PL_EP, PL_HU, PL_LT, PL_RO, REICH_OUTER, clipAll, rev, ring } from "./geo/f-shapes";

const BBOX: Region = { lon0: 21, lon1: 28.5, lat0: 48, lat1: 56 };
const cut = (rings: LonLat[][]) => clipAll(rings, BBOX);

function germanWestOf(line: LonLat[], fromEp: LonLat[] = []): LonLat[] {
  const south = line[line.length - 1];
  const hu = PL_HU.slice(0, PL_HU.findIndex((q) => q[0] === south[0] && q[1] === south[1]) + 1);
  return ring(rev(line), fromEp, EP_OUTER, GERMAN_BAY, rev(REICH_OUTER), hu.slice(1));
}
const EP_EAST_BACK = rev(PL_EP.slice(0, 5)).slice(1);

/* 22 September: Białystok and Brześć handed to the Red Army, Grodno and Lwów taken; the Germans begin to pull back. */
const G22_NORTH: LonLat[] = [[22.8, 54.38], [23.1, 53.9], [22.95, 53.45], [23.4, 53.0]];
const SHARED_22: LonLat[] = [[23.4, 53.0], [23.6, 52.65], [23.75, 52.1]];
const G22: LonLat[] = [...G22_NORTH, ...SHARED_22.slice(1), ...FRONT_09_17.slice(FRONT_09_17.findIndex((p) => p[0] === 23.75 && p[1] === 51.95))];
const S22_NORTH: LonLat[] = [[23.5, 54.15], [23.9, 53.85], [23.6, 53.3], [23.4, 53.0]];
const S22_SOUTH: LonLat[] = [[23.75, 52.1], [24.3, 51.85], [24.6, 51.4], [24.4, 50.9], [24.25, 50.4], [24.15, 50.0], [24.05, 49.8], [24.3, 49.4], [24.2, 48.25]];
const S22: LonLat[] = [...S22_NORTH, ...SHARED_22.slice(1), ...S22_SOUTH.slice(1)];
const soviet22 = ring(S22, PL_HU.slice(PL_HU.findIndex((p) => p[0] === 24.2)), PL_RO, rev(SU_BEYOND), PL_LT.slice(0, PL_LT.findIndex((p) => p[0] === 23.5) + 1));
const polishNorth22 = ring(G22_NORTH, rev(S22_NORTH).slice(1), [[23.0, 54.3]]);
const polishSouth22 = ring(G22.slice(G22.findIndex((p) => p[0] === 23.75 && p[1] === 52.1)), [[24.2, 48.25]], rev(S22_SOUTH).slice(1));

const KENNEDY = "Kennedy, The German Campaign in Poland (1939) (DA Pam 20-255, 1956)";

const data: OperationalData = {
  bbox: BBOX,
  land: clipAll(POLAND_LAND, BBOX),
  rivers: POLAND_RIVERS,
  labels: POLAND_LABELS.filter((l) => l.at[0] >= BBOX.lon0 && l.at[0] <= BBOX.lon1),
  cities: POLAND_CITIES.filter((c) => c.at[0] >= BBOX.lon0 && c.at[0] <= BBOX.lon1 && c.at[1] >= BBOX.lat0 && c.at[1] <= BBOX.lat1),
  phases: [
    {
      date: "1939-09-17",
      source: `${KENNEDY}, map 10 ('German Situation, 17 September 1939') and pp. 98–108, 122–125; the pre-war Polish–Soviet border from map 1 ('General Reference Map', facing p. 1)`,
      front: {
        "soviet-union": cut([USSR_1939]),
        germany: cut([germanWestOf(FRONT_09_17), WARSAW_POCKET]),
        poland: cut([polishEastOf(FRONT_09_17), WARSAW_POCKET]),
      },
      moves: [
        { force: "soviet-union", formation: "Belorussian Front toward Grodno", path: [[28.3, 53.7], [27.0, 53.75], [25.5, 53.7], [24.1, 53.68]] },
        { force: "soviet-union", formation: "Belorussian Front toward Wilno", path: [[28.3, 54.9], [27.0, 54.8], [25.55, 54.7]] },
        { force: "soviet-union", formation: "Ukrainian Front by Równe and Łuck", path: [[27.6, 50.6], [26.25, 50.62], [25.3, 50.75], [24.6, 50.8]] },
        { force: "soviet-union", formation: "Ukrainian Front by Tarnopol toward Lwów", path: [[26.4, 49.55], [25.6, 49.55], [24.9, 49.65], [24.35, 49.8]] },
        { force: "soviet-union", formation: "Ukrainian Front toward Stanisławów", path: [[26.2, 49.0], [25.4, 48.95], [24.75, 48.92]] },
      ],
      battles: [
        { name: "Wilno", at: [25.28, 54.69], date: "1939-09-18", to: "1939-09-19" },
        { name: "Grodno", at: [23.83, 53.68], date: "1939-09-20", to: "1939-09-22" },
        { name: "Lwów", at: [24.03, 49.84], date: "1939-09-12", to: "1939-09-22" },
        { name: "Tomaszów Lubelski", at: [23.42, 50.45], date: "1939-09-17", to: "1939-09-26", ref: "invasion-of-poland" },
      ],
    },
    {
      date: "1939-09-22",
      source: `${KENNEDY}, pp. 116–118 (the German withdrawal ordered on 20 September; Lwów left to the Russians on 21–22 September; Brześć handed over by XIX Corps on 22 September); map 10 (the demarcation line of 17 September). The Soviet line on 22 September and the Polish ground between the armies are our own approximation`,
      front: {
        "soviet-union": cut([soviet22]),
        germany: cut([germanWestOf(G22), WARSAW_POCKET]),
        poland: cut([polishNorth22, polishSouth22, WARSAW_POCKET]),
      },
      moves: [{ force: "soviet-union", formation: "Belorussian Front by Pińsk to Brześć", path: [[26.1, 52.1], [25.0, 52.15], [24.1, 52.12]] }],
      battles: [
        { name: "Grodno", at: [23.83, 53.68], date: "1939-09-20", to: "1939-09-22" },
        { name: "Lwów", at: [24.03, 49.84], date: "1939-09-12", to: "1939-09-22" },
        { name: "Tomaszów Lubelski", at: [23.42, 50.45], date: "1939-09-17", to: "1939-09-26", ref: "invasion-of-poland" },
        { name: "Brześć handed over", kind: "occupation", at: [23.65, 52.08], date: "1939-09-22", text: "XIX Corps turned Brześć over to the Red Army in a formal ceremony.", source: "Kennedy, p. 117" },
      ],
    },
    {
      date: "1939-09-28",
      source: `${KENNEDY}, pp. 116–118: the line agreed on 22 September (the Pisa, the Narew, the Vistula and the San), drawn as the line between the two armies, though on 28 September they were still moving to it (an approximation); Group Polesie's ground is our own approximation from Wikipedia, 'Independent Operational Group Polesie', and Kennedy, p. 119 (its surrender at Kock on 6 October)`,
      front: {
        "soviet-union": cut([sovietEastOf(LINE_09_22), POLESIE_POCKET]),
        germany: cut([germanWestOf(LINE_09_22, EP_EAST_BACK)]),
        poland: cut([POLESIE_POCKET]),
      },
      moves: [{ force: "poland", formation: "Group Polesie (Kleeberg) marches west", path: [[24.2, 52.0], [23.6, 51.8], [23.0, 51.7]] }],
      battles: [
        { name: "Szack", at: [23.92, 51.49], date: "1939-09-28", to: "1939-09-29" },
        { name: "Wytyczno", at: [23.2, 51.42], date: "1939-10-01" },
      ],
    },
    {
      date: "1939-10-06",
      source: `${KENNEDY}, pp. 118–119: the line of the German–Soviet treaty of 28 September (the Pisa, the Narew and the Bug), taken up from 1 October; the Kock group surrendered on 6 October`,
      front: {
        "soviet-union": cut([sovietEastOf(LINE_BUG)]),
        germany: cut([germanWestOf(LINE_BUG, EP_EAST_BACK), KOCK_POCKET]),
        poland: cut([KOCK_POCKET]),
      },
      moves: [],
      battles: [{ name: "Kock", at: [22.45, 51.64], date: "1939-10-02", to: "1939-10-06", ref: "invasion-of-poland" }],
    },
  ],
  hqs: [],
  bases: [],
  civilians: [
    { kind: "refugees", name: "Refugees from the west", at: [[22.57, 51.25], [23.5, 51.15], [24.7, 51.2]], date: "1939-09-17", text: "Civilians who had fled east from the German armies were in Volhynia and Polesie when the Red Army crossed the border. Their numbers are not known with any precision. The route is schematic.", source: `${KENNEDY}, ch. 6 (thousands of Polish civilians on the roads before the German advance); where they were on 17 September is our own approximation` },
    { kind: "siege", name: "Lwów", at: [24.03, 49.84], date: "1939-09-12", to: "1939-09-22", text: "Surrounded by German troops from 12 September and then by the Red Army; the city surrendered to the Soviets on 22 September and was annexed with the rest of the east.", source: `${KENNEDY}, pp. 108, 118; Wikipedia, 'Battle of Lwów (1939)'` },
  ],
};

const scene: Scene = {
  id: "soviet-invasion-of-poland",
  kind: "operational",
  forces: recordById("soviet-invasion-of-poland")!.forces,
  sources: [
    { title: "The German Campaign in Poland (1939)", author: "Robert M. Kennedy", year: 1956, kind: "official", page: "pp. 116–125; map 10 (inside back cover, seen in the archive.org scan)", url: "https://ibiblio.org/hyperwar/USA/DAP-Poland/index.html" },
    { title: "Gross, Revolution from Abroad (1988), as cited by Wikipedia; not checked", kind: "web", url: "https://en.wikipedia.org/wiki/Soviet_invasion_of_Poland" },
    { title: "Wikipedia: 'Soviet invasion of Poland', 'Battle of Lwów (1939)', 'Katyn massacre'", kind: "web" },
  ],
  summary:
    "On 17 September 1939, with the Polish army fighting the Germans in the west, the Red Army's Belorussian and Ukrainian Fronts crossed Poland's eastern border under the secret protocol of the Molotov–Ribbentrop Pact. Germany and the Soviet Union acted as co-belligerents: they never fought each other.",
  outcome:
    "Soviet occupation of eastern Poland. Most Polish units were ordered not to fight the Red Army except in self-defence; some did, at Grodno, Szack and Wytyczno. Krivosheev gives Soviet losses as 1,475 killed (as cited by Wikipedia).",
  aftermath:
    "The German–Soviet treaty of 28 September moved the line to the Bug. The Soviet Union annexed the east after staged elections; the Soviet–Lithuanian treaty of 10 October gave Wilno to Lithuania, which took it over at the end of October. Hundreds of thousands of Polish soldiers became Soviet prisoners; in the spring of 1940 the NKVD shot about 22,000 Polish officers, police and others at Katyn and other sites.",
  civilians:
    "Refugees from the west were already in the east when the Red Army came. After the invasion Soviet troops and local militias killed prisoners and civilians in a number of places, and between February 1940 and June 1941 the Soviet authorities deported several hundred thousand people from the annexed east to Siberia and Kazakhstan (NKVD records give about 320,000; older Polish estimates are higher). The map shows the refugees and the siege of Lwów, with their sources; it never shows anything done to civilians. Sources: Wikipedia, 'Soviet invasion of Poland' (citing Gross, Revolution from Abroad, 1988).",
  phases: [
    { date: "1939-09-17", title: "The Red Army crosses", text: "Two Soviet fronts cross the border from the Daugava to the Dniester. Polish forces in the east are thin: most are fighting the Germans in the west." },
    { date: "1939-09-22", title: "Grodno and Lwów", text: "Grodno falls after three days of street fighting; Lwów surrenders to the Red Army; the Germans hand Brześć and Białystok to Soviet troops and begin to pull back to the agreed line." },
    { date: "1939-09-28", title: "The armies meet on the line", text: "German and Soviet troops close up to the line of 22 September. Group Polesie marches west between them; the Border Protection Corps fights the Red Army at Szack and Wytyczno." },
    { date: "1939-10-06", title: "The new border", text: "Under the treaty of 28 September the line moves east to the Bug. Group Polesie, the last Polish field force, surrenders to the Germans at Kock." },
  ],
  data,
};

export default scene;
