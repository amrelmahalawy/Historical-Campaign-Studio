/*
  The Liberation of Finnmark, 23 October 1944 – 26 April 1945 (spec §11,
  "Operational"; plan Tasks 8d–8m, batch 8f): the ground the Soviet Union
  (with the Norwegian forces that joined it) and Germany held in Norway's
  far north at three dated phases, the German withdrawal and the forced
  evacuation of Finnmark.

  The map is cut to the record's region (21–31.5°E, 68.5–71.3°N). The
  allied ground takes in Petsamo (Soviet from the armistice of September
  1944) and the Soviet Kola coast; Finnish Lapland is left unshaded (it is
  the Lapland War scene's). The lines are our own approximations from the
  dated German positions on Ziemke's map 35 and the dated places in his text
  and Wikipedia's, generalised to about 20 km.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Region, Scene } from "../types";
import { NORDIC_LAND } from "./geo/f-nordic";
import { NORDIC_CITIES, NORDIC_LABELS, NORDIC_RIVERS, NOR_FIN, NOR_PETS, NOR_SEA, within } from "./geo/f-nordic-shapes";
import { clipAll, rev, ring } from "./geo/f-shapes";

const BBOX: Region = { lon0: 21, lon1: 31.5, lat0: 68.5, lat1: 71.3 };
const cut = (rings: LonLat[][]) => clipAll(rings, BBOX);

// Petsamo's border with Finland (1944) and the Soviet rear beyond the map's south and east edges.
const SOVIET_REAR: LonLat[] = [[28.93, 69.05], [28.45, 68.55], [28.4, 68.3], [32.0, 68.3], [32.0, 71.5]];
// Norway's north coast west of the Varanger peninsula, to Troms beyond the map's west edge (water).
const NORTH_COAST = NOR_SEA.slice(1, 7); // [31.4, 70.6] … [19.5, 70.5]

/* Fronts run north to south with Germany to the west. */
// 23 October: the Red Army at the gates of Kirkenes and along the Pasvik (from the Varangerfjord's mouth).
const F_OCT23: LonLat[] = [[31.4, 69.92], [30.5, 69.82], [30.15, 69.72], [29.95, 69.45]];
// 13 November: the Soviet reconnaissance force halted at Rustefjelbma, west of the Tana; from the Tanafjord's mouth to the Finnish border.
const F_NOV13: LonLat[] = [[28.6, 71.2], [28.15, 70.6], [27.95, 70.4], [28.0, 70.05], [28.4, 69.55]];

const data: OperationalData = {
  bbox: BBOX,
  land: clipAll(NORDIC_LAND, BBOX),
  rivers: NORDIC_RIVERS,
  labels: within(NORDIC_LABELS, BBOX),
  cities: within(NORDIC_CITIES, BBOX),
  phases: [
    {
      date: "1944-10-23",
      source: "Ziemke, Stalingrad to Berlin (CMH 1968), map 35, 'The Soviet Offensive Against XIX Mt Corps, 7–28 October 1944' (p. 398: the German positions of 22–25 October east of Kirkenes), and Wikipedia, 'Liberation of Finnmark' (citing Gebhardt 1989): the Norwegian border reached on 19 October, the fight for Kirkenes from 23 October; Ziemke, Stalingrad to Berlin (CMH 1968), ch. XVIII: Pechenga given up from 13 October, the XIX Mountain Corps' last troops west onto Reichsstrasse 50 on 24 October. The line is our own approximation",
      front: {
        allies: cut([ring(F_OCT23, rev(NOR_PETS).slice(3), SOVIET_REAR.slice(1))]),
        germany: cut([ring(rev(F_OCT23), NORTH_COAST, [[20.55, 69.06]], NOR_FIN.slice(1), NOR_PETS.slice(1, 3))]),
      },
      moves: [
        { force: "allies", formation: "Soviet 14th Army on Kirkenes", path: [[31.3, 69.55], [30.95, 69.6], [30.65, 69.65]] },
        { force: "germany", formation: "XIX Mountain Corps west on Reichsstrasse 50", path: [[29.9, 69.65], [29.0, 69.8], [28.4, 70.0]] },
      ],
      battles: [
        { name: "Kirkenes", at: [30.05, 69.73], date: "1944-10-23", to: "1944-10-25" },
        { name: "Neiden", at: [29.4, 69.7], date: "1944-10-27" },
        { name: "Varangerbotn", at: [28.6, 70.17], date: "1944-11-06" },
      ],
    },
    {
      date: "1944-11-13",
      source: "Wikipedia, 'Liberation of Finnmark' (Nordlys, citing Bård A. Berg): the Soviet reconnaissance force halted at Rustefjelbma on the Tana on 13 November, after the last fighting at Varangerbotn on 6 November; the Norwegian force from Britain in Finnmark from 10 November. Ziemke (1968), p. 401 and map 34: the Russians followed as far as Tana Fiord ('end of Russian pursuit'). The ground west of the Tana is drawn as German until the withdrawal; the line is approximate",
      front: {
        allies: cut([ring(F_NOV13, NOR_FIN.slice(9), SOVIET_REAR.slice(1))]),
        germany: cut([ring(NORTH_COAST.slice(2), [[20.55, 69.06]], NOR_FIN.slice(1, 9), rev(F_NOV13))]),
      },
      moves: [
        { force: "allies", formation: "Soviet reconnaissance force to Rustefjelbma", path: [[29.3, 69.9], [28.8, 70.1], [28.3, 70.35]] },
        { force: "allies", formation: "Norwegian force from Murmansk (10 November)", path: [[31.4, 69.95], [30.9, 69.85], [30.5, 69.8]] },
        { force: "germany", formation: "20th Mountain Army west to the Lyngen line", path: [[26.5, 70.1], [24.5, 69.9], [22.8, 69.75], [21.6, 69.55]] },
      ],
      battles: [],
    },
    {
      date: "1945-04-26",
      source: "Wikipedia, 'Liberation of Finnmark': Finnmark declared free on 26 April 1945, with over 3,000 Norwegian soldiers in the north by April; Ziemke (1968), p. 401: small detachments at Hammerfest and Alta evacuated supplies until February 1945. The German Lyngen line in Troms lies west of the map",
      front: {
        allies: cut([ring(NOR_FIN, SOVIET_REAR.slice(1), NORTH_COAST.slice(1))]),
      },
      moves: [],
      battles: [],
    },
  ],
  hqs: [
    { force: "allies", kind: "command_post", name: "Norwegian military mission (Colonel Dahl), Bjørnevatn", label: "Dahl", at: [30.03, 69.67], from: "1944-11-10", to: "1945-04-26", source: "Wikipedia, 'Liberation of Finnmark' (the mission headquartered at Bjørnevatn). Shown from the force's arrival in Finnmark on 10 November; the end date is the record's" },
  ],
  bases: [],
  civilians: [
    { kind: "refugees", name: "Bjørnevatn mine", at: [30.03, 69.67], date: "1944-10-23", to: "1944-10-25", text: "While Kirkenes was fought over and burned, about 3,000 people sheltered in a single tunnel of the Bjørnevatn mine.", source: "Wikipedia, 'Liberation of Finnmark'" },
    { kind: "evacuation", name: "The forced evacuation of Finnmark", at: [[29.9, 69.97], [31.0, 70.12], [31.3, 70.5], [30.6, 70.8], [28.6, 71.18], [25.8, 71.25], [23.5, 71.0], [22.0, 70.5], [21.2, 70.1]], date: "1944-10-26", to: "1945-02-28", text: "As it withdrew the German army forced some 43,000–45,000 people out of Finnmark, mostly by small boats, and burned the towns and villages behind it: Hammerfest, Vardø and almost all of Kirkenes among them. Some 20,000–25,000 hid in huts, caves and mines; over 300 civilians died in the evacuation. The route is schematic and the dates approximate.", source: "Ziemke, Stalingrad to Berlin (1968), p. 401 (some 43,000 evacuated, mostly by small boats); Ziemke, Northern Theater (1959), p. 308; Wikipedia, 'Liberation of Finnmark'" },
  ],
};

const scene: Scene = {
  id: "liberation-of-finnmark",
  kind: "operational",
  forces: recordById("liberation-of-finnmark")!.forces,
  sources: [
    { title: "Stalingrad to Berlin: The German Defeat in the East", author: "Earl F. Ziemke", year: 1968, kind: "official", page: "pp. 397–401; maps 34 (p. 392) and 35 (p. 398)", url: "https://ibiblio.org/hyperwar/USA/USA-EF-Defeat/USA-EF-Defeat-18.html" },
    { title: "Gebhardt, The Petsamo-Kirkenes Operation (Leavenworth Papers No. 17, 1989), pp. 65–83, as cited by Wikipedia; not checked", kind: "web", url: "https://en.wikipedia.org/wiki/Liberation_of_Finnmark" },
    { title: "The German Northern Theater of Operations, 1940–1945 (DA Pam 20-271)", author: "Earl F. Ziemke", year: 1959, kind: "official", page: "pp. 305–308", url: "https://archive.org/details/PAM20-271" },
    { title: "Wikipedia: 'Liberation of Finnmark'", kind: "web" },
  ],
  summary:
    "The Red Army's Petsamo–Kirkenes offensive, opened on 7 October 1944, drove the German XIX Mountain Corps out of Petsamo and across the Norwegian border. Soviet troops took Kirkenes on 25 October, the first Norwegian town to be freed, and followed the Germans as far as the Tana.",
  outcome:
    "Allied victory. The Germans gave up Finnmark and fell back to the Lyngen line in Troms, holding Hammerfest and Alta into February 1945. A Norwegian force from Britain arrived on 10 November, and Finnmark was declared free on 26 April 1945. The article gives Norway 10 killed; its Soviet figures differ (611 dead and 1,501 wounded by one count, nearly 2,900 dead by another).",
  aftermath:
    "The Soviet troops left Norway on 25 September 1945. Finnmark, burned under the German scorched-earth order, was rebuilt over the following decade.",
  civilians:
    "The German army forced most of Finnmark's people to leave and burned their homes behind them; thousands hid in the hills, caves and mines rather than go. The map shows the shelter at Bjørnevatn and the forced evacuation with their sources; it never shows anything done to civilians.",
  phases: [
    { date: "1944-10-23", title: "Into Norway", text: "Soviet troops cross from Petsamo and fight for Kirkenes; the town's people shelter in the Bjørnevatn mine." },
    { date: "1944-11-13", title: "The Tana", text: "The Soviet advance stops at the Tana. West of it the Germans withdraw, driving the people out and burning everything behind them; a Norwegian force lands in the liberated east." },
    { date: "1945-04-26", title: "Finnmark free", text: "The Germans hold only the Lyngen line in Troms, and Finnmark is declared free." },
  ],
  data,
};

export default scene;
