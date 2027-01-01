/*
  The invasion of Poland, 1 September – 6 October 1939 (spec §11,
  "Operational"; plan Tasks 8d–8m, batch 8f): the ground Germany, Poland and,
  from 17 September, the Soviet Union held at five dated phases, the
  operations that opened them, the dated army-group HQs, and the civilians.

  Fronts are traced by hand from Kennedy's maps (named in each phase's
  `source`) and generalised to about 20–30 km; see geo/f-poland-fronts.ts.
  Everything is cut to the record's region (13–28.5°E, 47.8–56°N), which takes
  in all of Poland's 1939 territory. Lithuania, Latvia, Hungary and Romania
  are not shaded.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Region, Scene } from "../types";
import { POLAND_LAND } from "./geo/f-poland";
import { POLAND_CITIES, POLAND_LABELS, POLAND_RIVERS } from "./geo/f-poland-places";
import { COAST_POCKET, FRONT_09_09, FRONT_09_17, GERMAN_BAY, HEL_POCKET, KOCK_POCKET, LINE_09_22, LINE_BUG, MODLIN_POCKET, POLESIE_POCKET, WARSAW_POCKET, polishEastOf, sovietEastOf } from "./geo/f-poland-fronts";
import { EAST_PRUSSIA, EP_OUTER, PL_DE_WEST, PL_EP, PL_HU, PL_SK, POLAND_1939, REICH_OUTER, clipAll, rev, ring } from "./geo/f-shapes";

const BBOX: Region = { lon0: 13, lon1: 28.5, lat0: 47.8, lat1: 56 };
const cut = (rings: LonLat[][]) => clipAll(rings, BBOX);

/** German ground west of a line that runs from East Prussia (its first point on the East Prussian border) to the Hungarian border. */
function germanWestOf(line: LonLat[], fromEp: LonLat[] = []): LonLat[] {
  const south = line[line.length - 1];
  const hu = PL_HU.slice(0, PL_HU.findIndex((q) => q[0] === south[0] && q[1] === south[1]) + 1);
  return ring(rev(line), fromEp, EP_OUTER, GERMAN_BAY, rev(REICH_OUTER), hu.slice(1));
}
const EP_EAST_BACK = rev(PL_EP.slice(0, 5)).slice(1); // from the Pisa back north to the Lithuanian frontier

const KENNEDY = "Kennedy, The German Campaign in Poland (1939) (DA Pam 20-255, 1956)";

const data: OperationalData = {
  bbox: BBOX,
  land: clipAll(POLAND_LAND, BBOX),
  rivers: POLAND_RIVERS,
  labels: POLAND_LABELS.filter((l) => l.at[0] >= BBOX.lon0 && l.at[0] <= BBOX.lon1),
  cities: POLAND_CITIES.filter((c) => c.at[0] >= BBOX.lon0 && c.at[0] <= BBOX.lon1 && c.at[1] >= BBOX.lat0 && c.at[1] <= BBOX.lat1),
  phases: [
    {
      date: "1939-09-01",
      source: `${KENNEDY}, map 7 ('German Dispositions and Objectives for the First Day, as of 0445, 1 September 1939'): the borders of 1 September; Danzig, Slovakia and the Protectorate shown with Germany`,
      front: {
        germany: cut([ring(PL_DE_WEST, PL_SK, REICH_OUTER), EAST_PRUSSIA]),
        poland: cut([POLAND_1939]),
      },
      moves: [
        { force: "germany", formation: "4th Army (Kluge) across the Corridor", path: [[16.9, 53.75], [17.6, 53.6], [18.35, 53.45]] },
        { force: "germany", formation: "3rd Army (Küchler) from East Prussia", path: [[20.5, 53.6], [20.4, 53.1], [20.8, 52.8], [21.05, 52.72]] },
        { force: "germany", formation: "8th Army (Blaskowitz)", path: [[17.8, 51.35], [18.6, 51.6], [19.3, 51.75]] },
        { force: "germany", formation: "10th Army (Reichenau)", path: [[18.4, 50.85], [19.1, 51.0], [19.7, 51.4], [20.3, 51.75]] },
        { force: "germany", formation: "14th Army (List)", path: [[18.9, 49.9], [19.5, 50.0], [19.85, 50.05]] },
        { force: "germany", formation: "XXII Corps and the Slovak Field Army Bernolák", path: [[20.5, 49.2], [20.7, 49.6], [21.0, 49.95]] },
      ],
      battles: [
        { name: "Westerplatte", at: [18.67, 54.41], date: "1939-09-01", to: "1939-09-07" },
        { name: "Mława", at: [20.38, 53.11], date: "1939-09-01", to: "1939-09-03" },
        { name: "Tuchola Forest", at: [17.9, 53.6], date: "1939-09-01", to: "1939-09-05" },
        { name: "Mokra", at: [18.85, 50.92], date: "1939-09-01" },
        { name: "Jordanów", at: [19.83, 49.65], date: "1939-09-01", to: "1939-09-02" },
      ],
    },
    {
      date: "1939-09-09",
      source: `${KENNEDY}, map 8 ('Army Group North, 3 September 1939') and map 9 ('Army Group South, 6 September 1939'), carried forward to 9 September from the text, pp. 93–105 (Kraków taken 6 September, XVI Corps at Warsaw's suburbs on the 8th, XIX Corps across the Narew at Wizna on 9–10 September). The line for 9 September is our own approximation between the dated maps`,
      front: {
        germany: cut([germanWestOf(FRONT_09_09)]),
        poland: cut([polishEastOf(FRONT_09_09), COAST_POCKET]),
      },
      moves: [
        { force: "germany", formation: "XVI Corps to the edge of Warsaw (8 September)", path: [[19.7, 51.4], [20.2, 51.75], [20.6, 52.0]] },
        { force: "germany", formation: "XIX Corps (Guderian) by Wizna to Brześć", path: [[22.3, 53.25], [22.55, 52.9], [23.1, 52.45], [23.6, 52.15]] },
        { force: "germany", formation: "3rd Army to the Bug", path: [[21.2, 52.75], [21.6, 52.4], [21.85, 52.1]] },
        { force: "germany", formation: "14th Army toward Lwów", path: [[21.5, 50.0], [22.4, 49.9], [23.3, 49.85], [23.8, 49.85]] },
        { force: "poland", formation: "Armies Poznań and Pomorze over the Bzura", path: [[19.3, 52.2], [19.5, 52.0], [19.75, 51.9]] },
      ],
      battles: [
        { name: "The Bzura", at: [19.7, 52.15], date: "1939-09-09", to: "1939-09-22" },
        { name: "Warsaw", at: [21.01, 52.23], date: "1939-09-08", to: "1939-09-28" },
        { name: "Wizna", at: [22.4, 53.2], date: "1939-09-07", to: "1939-09-10" },
        { name: "Radom (Iłża)", at: [21.24, 51.16], date: "1939-09-08", to: "1939-09-09" },
      ],
    },
    {
      date: "1939-09-17",
      source: `${KENNEDY}, map 10 ('German Situation, 17 September 1939'), and pp. 98–108; p. 140 (chronology, 19 September: Army Group South reports that the Polish President and Commander in Chief have fled to Romania; Wikipedia, 'Edward Rydz-Śmigły', gives the crossing on the night of 17–18 September); the Polish pocket at Warsaw and Modlin also holds the Bzura armies' remnants in the Kampinos forest`,
      front: {
        germany: cut([germanWestOf(FRONT_09_17), WARSAW_POCKET]),
        poland: cut([polishEastOf(FRONT_09_17), WARSAW_POCKET, COAST_POCKET]),
        // The Soviet Union's ground is shaded only from the next phase, once its armies are across the border (the strip of it inside this map's edge would not morph cleanly).
      },
      moves: [
        { force: "soviet-union", formation: "Belorussian Front toward Grodno", path: [[28.3, 53.7], [27.0, 53.75], [25.5, 53.7], [24.1, 53.68]] },
        { force: "soviet-union", formation: "Belorussian Front toward Wilno", path: [[28.3, 54.9], [27.0, 54.8], [25.55, 54.7]] },
        { force: "soviet-union", formation: "Ukrainian Front by Równe", path: [[27.6, 50.6], [26.25, 50.62], [25.3, 50.75], [24.6, 50.8]] },
        { force: "soviet-union", formation: "Ukrainian Front by Tarnopol toward Lwów", path: [[26.4, 49.55], [25.6, 49.55], [24.9, 49.65], [24.35, 49.8]] },
      ],
      battles: [
        { name: "The Bzura", at: [19.7, 52.15], date: "1939-09-09", to: "1939-09-22" },
        { name: "Warsaw", at: [21.01, 52.23], date: "1939-09-08", to: "1939-09-28" },
        { name: "Brześć", at: [23.65, 52.08], date: "1939-09-14", to: "1939-09-17" },
        { name: "Lwów", at: [24.03, 49.84], date: "1939-09-12", to: "1939-09-22" },
        { name: "Tomaszów Lubelski", at: [23.42, 50.45], date: "1939-09-17", to: "1939-09-26" },
        { name: "Grodno", at: [23.83, 53.68], date: "1939-09-20", to: "1939-09-22", ref: "soviet-invasion-of-poland" },
      ],
    },
    {
      date: "1939-09-28",
      source: `${KENNEDY}, pp. 112–118: Warsaw capitulated on 28 September, Modlin on the 29th; the German–Soviet line agreed on 22 September (the Pisa, the Narew, the Vistula and the San) is drawn as the line between the two armies, though on 28 September German troops were still withdrawing to it and Soviet troops still moving up (an approximation); Group Polesie's ground is our own approximation from Wikipedia, 'Independent Operational Group Polesie', and Kennedy, p. 119 (its surrender at Kock on 6 October)`,
      front: {
        germany: cut([germanWestOf(LINE_09_22, EP_EAST_BACK), MODLIN_POCKET]),
        poland: cut([POLESIE_POCKET, MODLIN_POCKET, HEL_POCKET]),
        "soviet-union": cut([sovietEastOf(LINE_09_22), POLESIE_POCKET]),
      },
      moves: [{ force: "poland", formation: "Group Polesie (Kleeberg) marches west", path: [[24.2, 52.0], [23.6, 51.8], [23.0, 51.7]] }],
      battles: [
        { name: "Warsaw", at: [21.01, 52.23], date: "1939-09-08", to: "1939-09-28" },
        { name: "Modlin", at: [20.7, 52.43], date: "1939-09-13", to: "1939-09-29" },
        { name: "Hel", at: [18.8, 54.6], date: "1939-09-01", to: "1939-10-02" },
        { name: "Szack", at: [23.92, 51.49], date: "1939-09-28", to: "1939-09-29", ref: "soviet-invasion-of-poland" },
      ],
    },
    {
      date: "1939-10-06",
      source: `${KENNEDY}, pp. 118–119: the line of the German–Soviet treaty of 28 September (the Pisa, the Narew and the Bug), taken up from 1 October; the Kock group surrendered on 6 October`,
      front: {
        germany: cut([germanWestOf(LINE_BUG, EP_EAST_BACK), KOCK_POCKET]),
        poland: cut([KOCK_POCKET]),
        "soviet-union": cut([sovietEastOf(LINE_BUG)]),
      },
      moves: [],
      battles: [
        { name: "Kock", at: [22.45, 51.64], date: "1939-10-02", to: "1939-10-06" },
        { name: "Hel", at: [18.8, 54.6], date: "1939-09-01", to: "1939-10-02" },
      ],
    },
  ],
  hqs: [
    { force: "poland", kind: "command_post", unit: "Polish Commander-in-Chief", name: "Commander-in-Chief's headquarters (Rydz-Śmigły), Warsaw", label: "Polish GHQ", at: [21.01, 52.23], from: "1939-09-01", to: "1939-09-06", source: "Wikipedia, 'Edward Rydz-Śmigły' (left Warsaw with the government on 7 September)" },
    { force: "poland", kind: "command_post", unit: "Polish Commander-in-Chief", name: "Commander-in-Chief's headquarters, the fortress of Brześć", label: "Polish GHQ", at: [23.65, 52.08], from: "1939-09-07", to: "1939-09-11", source: "Wikipedia, 'Edward Rydz-Śmigły' (in Brześć on 11 September); the day of arrival and of leaving are approximate. The later posts (Włodzimierz, Młynów, Kołomyja) are not shown: no source with dates was checked" },
    { force: "germany", unit: "Army Group South", name: "Army Group South HQ (Rundstedt), Lubliniec", label: "HG Süd", at: [18.68, 50.67], from: "1939-09-07", to: "1939-09-12", source: `${KENNEDY}, p. 88 (moved to Lubliniec, just inside the Polish frontier; Kennedy gives no date, so 7 September is our inference) and p. 101 (to Kielce on 13 September)` },
    { force: "germany", unit: "Army Group South", name: "Army Group South HQ (Rundstedt), Kielce (Oberost from 3 October)", label: "HG Süd", at: [20.63, 50.87], from: "1939-09-13", to: "1939-10-06", source: `${KENNEDY}, p. 101 (moved there 13 September, 'where it remained until the end of operations') and p. 119 (the army group became Oberost on 3 October); shown to the end of the campaign` },
    { force: "germany", name: "Army Group North HQ (Bock), Allenstein", label: "HG Nord", at: [20.49, 53.78], from: "1939-09-06", to: "1939-10-06", source: `${KENNEDY}, p. 94 (moved to Allenstein, East Prussia, on 6 September, 'and remained there to the end of the campaign')` },
    { force: "germany", unit: "Tenth Army", name: "Tenth Army HQ (Reichenau), Końskie", label: "10th Army", at: [20.4, 51.19], from: "1939-09-09", to: "1939-09-09", source: `${KENNEDY}, p. 100 (moved to Końskie on 9 September)` },
    { force: "germany", unit: "Tenth Army", name: "Tenth Army HQ (Reichenau), south-west of Warsaw", label: "10th Army", at: [20.75, 52.08], from: "1939-09-17", to: "1939-09-17", source: `${KENNEDY}, p. 106 ('a short distance southwest of Warsaw' by 17 September); the position is approximate` },
    { force: "germany", name: "Fourteenth Army HQ (List), south-east of Kraków", label: "14th Army", at: [20.1, 50.0], from: "1939-09-09", to: "1939-09-09", source: `${KENNEDY}, p. 101 (south-east of Cracow on 9 September); the position is approximate` },
  ],
  bases: [
    { force: "poland", kind: "depot", name: "Military Transit Depot, Westerplatte", label: "Westerplatte", at: [18.67, 54.41], from: "1939-09-01", to: "1939-09-07", source: `${KENNEDY}, p. 81; Wikipedia, 'Battle of Westerplatte' (surrendered 7 September)` },
    { force: "poland", kind: "port", name: "Gdynia, Poland's port and naval base", label: "Gdynia", at: [18.53, 54.52], from: "1939-09-01", to: "1939-09-14", source: `Wikipedia, 'Battle of Gdynia' (the town taken on 14 September, the Oksywie heights on the 19th)` },
    { force: "poland", kind: "port", name: "Hel, naval base", label: "Hel", at: [18.8, 54.6], from: "1939-09-01", to: "1939-10-02", source: `${KENNEDY}, p. 115 (Hela's surrender accepted at 1700 on 1 October; the garrison marched out on the 2nd)` },
  ],
  civilians: [
    { kind: "bombed", name: "Wieluń", at: [18.57, 51.22], date: "1939-09-01", text: "Bombed by the Luftwaffe at dawn on the first day of the war. The number of dead is disputed: Poland's Institute of National Remembrance identified 127 beyond doubt (2004); older accounts give about 1,200 or more.", source: "Institute of National Remembrance report (2004) and Piątkowski (2013), as cited by Wikipedia, 'Bombing of Wieluń'; Norman Davies (2009) gives 1,290" },
    { kind: "siege", name: "Warsaw", at: [21.01, 52.23], date: "1939-09-08", to: "1939-09-28", text: "Bombed from 1 September, besieged from 8 September; the garrison capitulated on 28 September. About 18,000 of the city's civilians died; some 10% of its buildings were destroyed and 40% badly damaged.", source: "Zaloga, Poland 1939 (2002), p. 78, as cited by Wikipedia, 'Siege of Warsaw (1939)'; Kennedy (1956), p. 112" },
    { kind: "refugees", name: "Refugees on the roads east", at: [[21.1, 52.15], [22.0, 51.55], [22.57, 51.25], [23.5, 51.15], [24.7, 51.2]], date: "1939-09-04", to: "1939-09-17", text: "Civilians fled east from western Poland and Warsaw ahead of the German armies, toward Lublin and Volhynia, crowding the roads the armies needed. Their numbers are not known with any precision. The route is schematic.", source: `${KENNEDY}, ch. 6 ('Thousands of Polish civilians also took to the roads before the German advance'); the route and the dates are our own approximation` },
  ],
};

const scene: Scene = {
  id: "invasion-of-poland",
  kind: "operational",
  forces: recordById("invasion-of-poland")!.forces,
  sources: [
    { title: "The German Campaign in Poland (1939) (DA Pam 20-255)", author: "Robert M. Kennedy", year: 1956, kind: "official", page: "pp. 78–119; maps 7–10 (inside back cover, seen in the archive.org scan)", url: "https://ibiblio.org/hyperwar/USA/DAP-Poland/index.html" },
    { title: "Zaloga, Poland 1939: The Birth of Blitzkrieg (2002), p. 78, as cited by Wikipedia; not checked", kind: "web", url: "https://en.wikipedia.org/wiki/Siege_of_Warsaw_(1939)" },
    { title: "Rossino, Hitler Strikes Poland (2003), as cited by Wikipedia; not checked", kind: "web", url: "https://en.wikipedia.org/wiki/Invasion_of_Poland" },
    { title: "Invasion of Poland, Fall 1939", author: "United States Holocaust Memorial Museum, Holocaust Encyclopedia", kind: "web", url: "https://encyclopedia.ushmm.org/content/en/article/invasion-of-poland-fall-1939" },
    { title: "Wikipedia: 'Bombing of Wieluń', 'Siege of Warsaw (1939)', 'Edward Rydz-Śmigły'", kind: "web" },
  ],
  summary:
    "Germany, with a Slovak army in the south, invaded Poland on 1 September 1939 from Pomerania, East Prussia, Silesia and Slovakia; on 17 September the Soviet Union invaded from the east under the secret protocol of the Molotov–Ribbentrop Pact. Britain and France declared war on Germany on 3 September.",
  outcome:
    "Polish defeat. Warsaw capitulated on 28 September, Modlin on the 29th, Hel on 2 October, and the last field force surrendered at Kock on 6 October. Kennedy gives the German Army's losses as 8,082 killed, 27,278 wounded and 5,029 missing (p. 120).",
  aftermath:
    "Germany and the Soviet Union divided Poland along the Bug. Germany annexed the west and set up the General Government in the centre; the Soviet Union annexed the east. Polish forces and the government escaped through Romania and fought on from France and Britain, and an underground state formed at home.",
  civilians:
    "Polish towns were bombed from the first morning (Wieluń, Warsaw) and civilians crowded the roads east. From the first days German Einsatzgruppen, police and army units shot Polish civilians, members of the intelligentsia and Jews in many places, among them Bydgoszcz, Częstochowa and Przemyśl; in Bydgoszcz on 3 September ethnic Germans were also killed, and the German reprisals that followed killed many more Poles. Soviet forces too shot prisoners and civilians, and from 1940 deported hundreds of thousands from the east. The map shows the bombed and besieged cities and the refugees, with their sources; it never shows anything done to civilians. Sources (as cited by Wikipedia, not checked): Rossino, Hitler Strikes Poland (2003); the USHMM Holocaust Encyclopedia.",
  phases: [
    { date: "1939-09-01", title: "Fall Weiss", text: "At dawn German armies cross the Polish border from Pomerania, East Prussia, Silesia and Slovakia; the old battleship Schleswig-Holstein opens fire on the Westerplatte depot in Danzig." },
    { date: "1939-09-09", title: "Warsaw and the Bzura", text: "The Corridor is closed, Kraków has fallen and German tanks stand at the edge of Warsaw. The Poznań and Pomorze armies strike south across the Bzura into the German flank, the largest Polish counterattack of the campaign." },
    { date: "1939-09-17", title: "The Soviet invasion", text: "With Warsaw surrounded, the Bzura armies broken and the Germans at Brześć and Lwów, the Red Army crosses Poland's eastern border. The Polish command orders its forces to make for Romania and Hungary, and on the night of 17–18 September the President and the Commander-in-Chief cross into Romania." },
    { date: "1939-09-28", title: "Warsaw capitulates", text: "Warsaw capitulates after three weeks of siege; Modlin follows the next day. German troops pull back to the line agreed with the Soviet Union while Group Polesie marches west between the two armies." },
    { date: "1939-10-06", title: "Kock", text: "Hel has surrendered on 2 October. The last Polish field force, Group Polesie, lays down its arms at Kock; Germany and the Soviet Union hold the new line of the Bug." },
  ],
  data,
};

export default scene;
