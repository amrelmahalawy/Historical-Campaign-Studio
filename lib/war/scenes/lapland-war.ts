/*
  The Lapland War, 1 October 1944 – 27 April 1945 (spec §11, "Operational";
  plan Tasks 8d–8m, batch 8f): the ground Finland and the German 20th
  Mountain Army held in Finnish Lapland at five dated phases, the German
  withdrawal to Norway, and the civilians.

  The map is cut to the record's region (20–30.5°E, 64–70.2°N) and shades
  only Finland in its borders of the armistice of 19 September 1944.
  Petsamo, ceded that day and fought over by the Red Army and the German
  XIX Mountain Corps from 7 October, belongs to the Liberation of Finnmark
  scene; Norway and Sweden are left unshaded. The lines are our own
  approximations from the dated places in Ziemke's text and Wikipedia's
  and Ziemke's map 34 (the withdrawal routes and dated places, not daily fronts), generalised to about 25 km.
  The last German ground (the Sturmbock line and the Kilpisjärvi corner) is
  drawn a little inside the borders, so the morph can see it lie within the
  ground it shrinks from.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Region, Scene } from "../types";
import { NORDIC_LAND } from "./geo/f-nordic";
import { FIN_1944, FIN_SWE, NORDIC_CITIES, NORDIC_LABELS, NORDIC_RIVERS, NOR_FIN, within } from "./geo/f-nordic-shapes";
import { clipAll, rev, ring } from "./geo/f-shapes";

const BBOX: Region = { lon0: 20, lon1: 30.5, lat0: 64, lat1: 70.2 };
const cut = (rings: LonLat[][]) => clipAll(rings, BBOX);

// The Gulf of Bothnia off Oulu (water), from the map's south-west to Tornio.
const BOTHNIA: LonLat[] = [[21.0, 63.6], [23.0, 65.3]];
// Finland's eastern border of 1944 from the Norwegian frontier south past the map's edge.
const EAST = FIN_1944.slice(0, 9);

// 1 October: the Finns north of Oulu and at Pudasjärvi (west to east, coast to border), and the bridgehead at Tornio.
const L_OCT1: LonLat[] = [[24.6, 65.45], [25.4, 65.45], [26.2, 65.35], [27.0, 65.35], [27.8, 65.5], [28.8, 65.6], [29.9, 65.7]];
const TORNIO: LonLat[] = [[24.15, 65.8], [24.45, 65.75], [24.45, 65.92], [24.05, 66.0]];
// 16 October: Rovaniemi given up to the Finns; the line from the Swedish border at Pello by Rovaniemi and Kemijärvi to Salla.
const L_OCT16: LonLat[] = [[23.72, 66.77], [24.4, 66.8], [25.1, 66.7], [25.72, 66.62], [26.4, 66.68], [27.1, 66.72], [27.8, 66.78], [29.0, 66.85]];
// 26 November: the Sturmbock line west of Karesuando, across Finland's north-western arm (south to north).
const STURMBOCK: LonLat[] = [[22.25, 68.5], [22.1, 68.7], [22.05, 68.9]];
// The German ground behind it, a little inside the Swedish and Norwegian borders.
const ARM: LonLat[] = [[22.25, 68.52], [22.08, 68.7], [22.03, 68.88], [21.25, 69.27], [20.62, 69.06]];
// April 1945: the positions round Kilpisjärvi covering the Lyngen line in Norway.
const KILPISJARVI: LonLat[] = [[20.7, 69.03], [20.95, 68.98], [21.05, 69.08], [20.85, 69.15]];

const FINLAND_ALL = ring(NOR_FIN, EAST.slice(1), BOTHNIA, FIN_SWE);

const data: OperationalData = {
  bbox: BBOX,
  land: clipAll(NORDIC_LAND, BBOX),
  rivers: NORDIC_RIVERS,
  labels: within(NORDIC_LABELS, BBOX),
  cities: within(NORDIC_CITIES, BBOX),
  phases: [
    {
      date: "1944-10-01",
      source: "Ziemke, Stalingrad to Berlin (CMH 1968), p. 391 (Birke began on 6 September), p. 395 (fighting at Kemi and Tornio from 1 October) and map 34, 'The German Withdrawal From Finland' (p. 392: the Finnish attack at Pudasjärvi on 28 September, Kampfgruppe West at Oulu); Wikipedia, 'Lapland War' (Ahto 1980): first shots near Pudasjärvi on 28 September, the landings at Tornio from 30 September. The line north of Oulu and Pudasjärvi and the bridgehead's extent are our own approximation",
      front: {
        finland: cut([ring(L_OCT1, EAST.slice(6), BOTHNIA), TORNIO]),
        germany: cut([ring([[24.6, 65.45], [24.45, 65.75], [24.45, 65.92], [24.05, 66.0]], FIN_SWE.slice(1), NOR_FIN.slice(1), EAST.slice(1, 6), rev(L_OCT1))]),
      },
      moves: [
        { force: "finland", formation: "Finnish 3rd Division by sea to Tornio", path: [[25.3, 65.1], [24.75, 65.45], [24.35, 65.75]] },
        { force: "finland", formation: "Finnish III Corps from Pudasjärvi toward Rovaniemi", path: [[26.6, 65.4], [26.4, 65.8], [26.0, 66.2]] },
        { force: "germany", formation: "XXXVI Mountain Corps withdraws by Kemijärvi", path: [[28.9, 66.75], [27.9, 66.95], [27.2, 67.3]] },
      ],
      battles: [
        { name: "Tornio", at: [24.15, 65.85], date: "1944-10-01", to: "1944-10-08" },
        { name: "Kemi", at: [24.56, 65.74], date: "1944-10-07", to: "1944-10-08" },
      ],
    },
    {
      date: "1944-10-16",
      source: "Wikipedia, 'Lapland War' (Ahto 1980, pp. 251–252): Rovaniemi left to the Finns, mostly burned, on 16 October; the Germans out of Tornio and Kemi on 8 October. Ziemke (1968), pp. 395–396 (the main forces of both corps through Rovaniemi, falling back on the roads to Muonio and Ivalo; no date for Rovaniemi in the text) and map 34, and Ziemke (1959), map 22: the withdrawal from Tornio–Kemi from 8 October and 'Rovaniemi 16 Oct' on the maps. The 16 October date rests on the two maps and Wikipedia. The line from Pello to Salla is our own approximation",
      front: {
        finland: cut([ring(L_OCT16, EAST.slice(4), BOTHNIA, FIN_SWE.slice(0, 2))]),
        germany: cut([ring(L_OCT16.slice(0, 1), FIN_SWE.slice(2), NOR_FIN.slice(1), EAST.slice(1, 4), rev(L_OCT16))]),
      },
      moves: [
        { force: "germany", formation: "XVIII Mountain Corps by Muonio toward Norway", path: [[25.3, 66.85], [24.4, 67.5], [23.7, 68.0], [22.7, 68.42]] },
        { force: "germany", formation: "XXXVI Mountain Corps by Ivalo toward Norway", path: [[27.0, 67.0], [26.65, 67.5], [27.4, 68.3], [26.6, 68.95], [25.95, 69.3]] },
        { force: "finland", formation: "Finnish pursuit from Rovaniemi", path: [[25.72, 66.65], [25.2, 67.15], [24.3, 67.7]] },
      ],
      battles: [
        { name: "Rovaniemi", kind: "occupation", at: [25.72, 66.5], date: "1944-10-16", text: "The Germans left Rovaniemi, mostly burned, to the Finns on 16 October.", source: "The date from Ziemke, Stalingrad to Berlin (1968), map 34, and Ziemke, The German Northern Theater of Operations (1959), map 22 (Ziemke's text gives none); Wikipedia, 'Lapland War' (citing Ahto 1980, pp. 251–252)" },
        { name: "Muonio", at: [23.68, 67.95], date: "1944-10-26" },
      ],
    },
    {
      date: "1944-11-26",
      source: "Wikipedia, 'Lapland War' (Ahto 1980): Ivalo reached by 5 November, Karigasniemi left on 25 November, the Sturmbock-Stellung manned from 26 November and held to 10 January 1945. Ziemke (1968), p. 401 and map 34: Ivalo given up on 3 November, the XVIII Mountain Corps on the Sturmbock line west of Karesuando, held to 12 January. The line is placed approximately",
      front: {
        finland: cut([ring(STURMBOCK, NOR_FIN.slice(2), EAST.slice(1), BOTHNIA, FIN_SWE.slice(0, 5))]),
        germany: cut([ARM]),
      },
      moves: [],
      battles: [],
    },
    {
      date: "1945-04-25",
      source: "Wikipedia, 'Lapland War' (Ahto 1980): German positions covering the Lyngen line reached across the border at Kilpisjärvi, with no major fighting; Ziemke (1968), p. 401: a small slice of Finnish territory at the north-western tip, included in the Lyngen position, stayed in German hands until the last week of April 1945. The corner held is approximate",
      front: {
        finland: cut([FINLAND_ALL, KILPISJARVI]),
        germany: cut([KILPISJARVI]),
      },
      moves: [],
      battles: [],
    },
    {
      date: "1945-04-27",
      source: "Wikipedia, 'Lapland War' (Ahto 1980): the last German troops left Finland on 27 April 1945, and the Finnish flag was raised at the three-country cairn",
      front: {
        finland: cut([FINLAND_ALL]),
      },
      moves: [],
      battles: [],
    },
  ],
  hqs: [],
  bases: [],
  civilians: [
    {
      kind: "refugees",
      name: "Lapland evacuated",
      at: [[25.72, 66.5], [24.9, 66.65], [23.97, 66.77], [23.4, 66.85]],
      date: "1944-09-07",
      to: "1944-10-31",
      text: "Finland asked Sweden on 7 September 1944 to take in the people of Lapland, and Sweden agreed the same day. About 56,000 Finns crossed into Sweden in September and October; others went south to Ostrobothnia. The route is schematic: people crossed at many points along the border rivers.",
      source: "Yle (yle.fi/a/3-8314921: the request to Sweden on 7 September; 56,000 fled to Sweden in September and October); Wikipedia, 'Lapland War'",
    },
  ],
};

const scene: Scene = {
  id: "lapland-war",
  kind: "operational",
  forces: recordById("lapland-war")!.forces,
  sources: [
    { title: "Stalingrad to Berlin: The German Defeat in the East", author: "Earl F. Ziemke", year: 1968, kind: "official", page: "pp. 391–401; map 34 (p. 392)", url: "https://ibiblio.org/hyperwar/USA/USA-EF-Defeat/USA-EF-Defeat-18.html" },
    { title: "The German Northern Theater of Operations, 1940–1945 (DA Pam 20-271)", author: "Earl F. Ziemke", year: 1959, kind: "official", page: "map 22 (facing p. 297)", url: "https://archive.org/details/PAM20-271" },
    { title: "Ahto, Aseveljet vastakkain: Lapin sota 1944–1945 (1980), as cited by Wikipedia; not checked", kind: "web", url: "https://en.wikipedia.org/wiki/Lapland_War" },
    { title: "Yle news report on the evacuation of Lapland to Sweden, September 1944", author: "Yle", kind: "web", url: "https://yle.fi/a/3-8314921" },
    { title: "Wikipedia: 'Lapland War'", kind: "web" },
  ],
  summary:
    "The Moscow Armistice of 19 September 1944 bound Finland to drive out or disarm the German 20th Mountain Army in Lapland. After a few weeks of staged withdrawal, real fighting began with the Finnish landing at Tornio on 1 October; the Germans fell back north to Norway, burning as they went.",
  outcome:
    "Finnish victory: the Germans left north-eastern Lapland at Karigasniemi on 25 November, held the Sturmbock line west of Karesuando into January 1945, and were gone from Finland by 27 April 1945. Ahto counts 774 Finns killed, 262 missing and 2,904 wounded, and about 1,000 Germans killed and 4,300 casualties in all.",
  aftermath:
    "Lapland lay in ruins: some 14,900 buildings, 40–46% of the province's property, were destroyed (Kallioniemi 1989, as cited by Wikipedia), and its people came back after a year to rebuild. Mines and explosives left behind killed and maimed civilians for years after.",
  civilians:
    "Most of Lapland's people were evacuated before the fighting, about 56,000 of them to Sweden. The German army burned Rovaniemi and much of the province as it withdrew. The map shows the evacuation with its source; it never shows anything done to civilians.",
  phases: [
    { date: "1944-10-01", title: "Tornio", text: "Finnish troops land behind the German lines at Tornio, and the war between the former allies turns into open fighting." },
    { date: "1944-10-16", title: "Rovaniemi", text: "The Germans leave a burned Rovaniemi to the Finns and withdraw on the roads to Muonio and Ivalo, toward Norway." },
    { date: "1944-11-26", title: "The Sturmbock line", text: "The last German corps stands in Finland's north-western arm west of Karesuando, covering the way to the Lyngen fjord." },
    { date: "1945-04-25", title: "The last corner", text: "Only a few German positions round Kilpisjärvi remain, covering the Lyngen line in Norway." },
    { date: "1945-04-27", title: "Lapland free", text: "The last Germans leave Finland, and the Finnish flag goes up at the three-country cairn." },
  ],
  data,
};

export default scene;
