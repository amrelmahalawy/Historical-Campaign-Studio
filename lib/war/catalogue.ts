/**
 * The whole war (spec §11): one record per entry on Wikipedia's "List of
 * theaters and campaigns of World War II" (fetched 2026-12-05), in the list
 * page's order. Entries the page gives under several headings are one record
 * with several `headings`.
 *
 * Dates follow the list page. Where it gives none, or where the linked
 * article or another source differs, `datesNote` says where the dates come
 * from and what the difference is. Infobox facts were checked against the
 * linked Wikipedia articles on 2026-12-05.
 *
 * How forces are coloured (spec §11: a country is coloured by its role in
 * the record, not by what it later became):
 * - Before 1 September 1939 there was no Allied or Axis coalition, so records
 *   that end before then use neither bloc. Their two main sides are "other"
 *   (violet and ochre); anti-Japanese volunteer armies and other resistance
 *   stay "resistance". Khalkhin Gol, which ends on 16 September 1939 between
 *   two states outside the European war, is treated the same way.
 *   tests/war.test.ts holds the rule for records ending before 1939-09-01.
 * - "axis": from September 1939, Germany, Italy (to September 1943; the
 *   Italian Social Republic after) and Japan, their client states and
 *   proxies, and states that had joined the Tripartite Pact by the record's
 *   time. Records that run across the date (the Second Sino-Japanese War)
 *   are coloured for the war they became part of.
 * - "allies": states at war with the Axis as members of the Allied
 *   coalition at the record's time (China counts from 1937 in the Second
 *   Sino-Japanese War).
 * - "other": states and movements outside both blocs, such as the USSR in
 *   1939–40 (never an Axis member), Finland, Vichy France, and both sides of
 *   wars outside the Allied/Axis split; two sides take the violet and ochre
 *   tones.
 * - "neutral": neutral states drawn in (Denmark 1940, Iran 1941).
 * - "resistance" and "civilians" as named. Civilians are never in `enemies`.
 *
 * Light by design: names, dates, places and forces only. Scenes (the
 * animation and text) are separate modules in lib/war/scenes.
 */
import type {
  Bloc,
  ForceDef,
  Kind,
  LonLat,
  RecordMeta,
  Region,
  Section,
} from "./types";

const W = (title: string) => `https://en.wikipedia.org/wiki/${title}`;
const R = (lon0: number, lon1: number, lat0: number, lat1: number): Region => ({
  lon0,
  lon1,
  lat0,
  lat1,
});
function f(
  id: string,
  name: string,
  bloc: Bloc,
  nations: string[],
  tone?: "violet" | "ochre",
): ForceDef {
  return tone ? { id, name, bloc, nations, tone } : { id, name, bloc, nations };
}
const civ = (...nations: string[]) =>
  f("civilians", "Civilians", "civilians", nations);

/** Every heading of the list page, in its order. */
export const HEADINGS: string[][] = [
  ["prewar", "Asia"],
  ["prewar", "Europe and Africa"],
  ["war", "European Theatre", "Invasion of Poland"],
  ["war", "European Theatre", "Nordic Front"],
  ["war", "European Theatre", "Western Front"],
  ["war", "European Theatre", "Eastern Front"],
  ["war", "Mediterranean and Middle East"],
  ["war", "Pacific-Asian"],
  ["war", "Other theatres"],
  ["war", "Naval wars"],
  ["war", "Air wars"],
  ["contemporary"],
];

export const SECTION_NAME: Record<Section, string> = {
  prewar: "Before the war, 1931–39",
  war: "The war by theatre and front",
  contemporary: "Contemporary wars",
};

export const KIND_LABEL: Record<Kind, string> = {
  tactical: "Battle",
  operational: "Campaign or front",
  naval: "War at sea",
  air: "Air war",
  command: "Command",
};

const ASIA = ["prewar", "Asia"];
const EUAF = ["prewar", "Europe and Africa"];
const POLAND = ["war", "European Theatre", "Invasion of Poland"];
const NORDIC = ["war", "European Theatre", "Nordic Front"];
const WEST = ["war", "European Theatre", "Western Front"];
const EAST = ["war", "European Theatre", "Eastern Front"];
const MED = ["war", "Mediterranean and Middle East"];
const PAC = ["war", "Pacific-Asian"];
const OTHER = ["war", "Other theatres"];
const NAVAL = ["war", "Naval wars"];
const AIR = ["war", "Air wars"];
const CONTEMPORARY = ["contemporary"];

type Entry = Omit<RecordMeta, "section">;
const rec = (e: Entry): RecordMeta => ({
  ...e,
  section: e.headings[0][0] as Section,
});

const at = (lon: number, lat: number): LonLat => [lon, lat];

export const CATALOGUE: RecordMeta[] = [
  /* =================================================== Pre-war: Asia */
  rec({
    id: "japanese-invasion-of-manchuria",
    name: "Japanese invasion of Manchuria",
    headings: [ASIA],
    kind: "operational",
    start: "1931-09-18",
    end: "1932-02-26",
    datesNote:
      "List page dates. The Wikipedia infobox ends on 27 February 1932.",
    at: at(123.43, 41.8),
    region: R(118, 135, 38, 50),
    forces: [
      f("japan", "Japan", "other", [
        "Japan (Kwantung Army)",
        "Chinese collaborators",
      ], "ochre"),
      f("china", "China", "other", ["Republic of China (Northeastern Army)"], "violet"),
      f("volunteers", "Anti-Japanese Volunteer Armies", "resistance", [
        "Northeast China",
      ]),
      civ("Manchuria"),
    ],
    enemies: [
      ["japan", "china"],
      ["volunteers", "japan"],
    ],
    wikipedia: W("Japanese_invasion_of_Manchuria"),
  }),
  rec({
    id: "january-28-incident",
    name: "January 28 incident",
    headings: [ASIA],
    kind: "operational",
    start: "1932-01-28",
    end: "1932-03-03",
    at: at(121.47, 31.23),
    region: R(120.9, 122.0, 30.7, 31.7),
    forces: [
      f("china", "China", "other", [
        "Republic of China (19th Route Army, 5th Army)",
      ], "violet"),
      f("japan", "Japan", "other", ["Japan (Imperial Japanese Navy and Army)"], "ochre"),
      civ("Shanghai"),
    ],
    enemies: [["china", "japan"]],
    wikipedia: W("January_28_incident"),
  }),
  rec({
    id: "defense-of-the-great-wall",
    name: "Defense of the Great Wall",
    headings: [ASIA],
    kind: "operational",
    start: "1933-01-01",
    end: "1933-05-31",
    at: at(118.0, 40.4),
    region: R(115, 122, 38.5, 42.5),
    forces: [
      f("china", "China", "other", ["Republic of China"], "violet"),
      f("japan", "Japan and Manchukuo", "other", ["Japan", "Manchukuo"], "ochre"),
    ],
    enemies: [["china", "japan"]],
    wikipedia: W("Defense_of_the_Great_Wall"),
  }),
  rec({
    id: "action-in-inner-mongolia",
    name: "Action in Inner Mongolia (Chahar People's Anti-Japanese Army)",
    headings: [ASIA],
    kind: "operational",
    start: "1933-05-26",
    end: "1933-10",
    datesNote:
      "List page dates. They cover the section of 'Actions in Inner Mongolia (1933–1936)' the list links to: the Chahar People's Anti-Japanese Army was proclaimed on 26 May 1933 and its remnants were defeated in early October 1933.",
    at: at(114.88, 40.82),
    region: R(112, 120, 39, 44),
    forces: [
      f("chahar-army", "Chahar People's Anti-Japanese Army", "resistance", [
        "Volunteer army of Feng Yuxiang, Ji Hongchang and Fang Zhenwu",
      ]),
      f("japan", "Japan and Manchukuo", "other", ["Japan", "Manchukuo"], "ochre"),
      f("china", "Nationalist government", "other", [
        "Republic of China (troops sent against the army in autumn 1933)",
      ], "violet"),
    ],
    enemies: [
      ["chahar-army", "japan"],
      ["chahar-army", "china"],
    ],
    wikipedia: W(
      "Actions_in_Inner_Mongolia_(1933%E2%80%931936)#The_Chahar_People's_Anti-Japanese_Army",
    ),
  }),
  rec({
    id: "suiyuan-campaign",
    name: "Suiyuan campaign",
    headings: [ASIA],
    kind: "operational",
    start: "1936-10",
    end: "1936-11",
    datesNote:
      "List page dates. The Wikipedia infobox gives 20 October – 19 December 1936.",
    at: at(110.43, 41.7),
    region: R(106, 116, 39, 44),
    forces: [
      f("china", "China", "other", [
        "Republic of China (Fu Zuoyi's 35th Army)",
      ], "violet"),
      f("japan", "Japanese-backed forces", "other", [
        "Mongol Military Government",
        "Grand Han Righteous Army",
        "Japan (advisers and aircraft)",
      ], "ochre"),
    ],
    enemies: [["china", "japan"]],
    wikipedia: W("Suiyuan_campaign"),
  }),
  rec({
    id: "soviet-japanese-border-war",
    name: "Soviet–Japanese Border War (Khalkhin Gol)",
    headings: [ASIA, CONTEMPORARY],
    kind: "operational",
    start: "1939-05-11",
    end: "1939-09-16",
    datesNote:
      "List page dates, those of the Battles of Khalkhin Gol (the link redirects there). The list's 'Soviet–Japanese border conflicts' entry under contemporary wars is merged here; that article runs from 1 March 1932 to 16 September 1939.",
    at: at(118.0, 47.7),
    region: R(115, 121, 46, 49.5),
    forces: [
      f(
        "soviet-union",
        "Soviet Union and Mongolia",
        "other",
        ["Soviet Union", "Mongolian People's Republic"],
        "violet",
      ),
      f("japan", "Japan and Manchukuo", "other", [
        "Japan (Kwantung Army)",
        "Manchukuo",
      ], "ochre"),
    ],
    enemies: [["soviet-union", "japan"]],
    wikipedia: W("Soviet-Japanese_Border_War_(1939)"),
  }),
  rec({
    id: "second-sino-japanese-war",
    name: "Second Sino-Japanese War",
    headings: [ASIA, PAC, CONTEMPORARY],
    kind: "operational",
    start: "1937-07-07",
    end: "1945-09-09",
    datesNote:
      "One record for the list's two spans, 7 July 1937 – 7 December 1941 and 8 December 1941 – 9 September 1945 (the surrender at Nanjing). The Wikipedia infobox ends on 2 September 1945.",
    at: at(113.0, 32.0),
    region: R(97, 126, 18, 46),
    forces: [
      f("china", "China", "allies", [
        "Republic of China (National Revolutionary Army)",
        "Chinese Communist forces (Eighth Route Army, New Fourth Army)",
        "Soviet Volunteer Group (aircrew and advisers, 1937–41)",
      ]),
      f("allied-support", "Allied support", "allies", [
        "American Volunteer Group (1941–42)",
        "United States and United Kingdom (from December 1941)",
        "Soviet Union and Mongolia (August 1945)",
      ]),
      f("japan", "Japan and its client states", "axis", [
        "Japan",
        "Manchukuo",
        "Mengjiang",
        "Wang Jingwei regime",
      ]),
      civ("China"),
    ],
    enemies: [
      ["china", "japan"],
      ["allied-support", "japan"],
    ],
    wikipedia: W("Second_Sino-Japanese_War"),
  }),

  /* ====================================== Pre-war: Europe and Africa */
  rec({
    id: "july-putsch",
    name: "July Putsch",
    headings: [EUAF],
    kind: "operational",
    start: "1934-07-25",
    end: "1934-07-30",
    at: at(16.37, 48.21),
    region: R(9.5, 17.2, 46.3, 49.1),
    forces: [
      f(
        "austrian-nazis",
        "Austrian Nazis",
        "other",
        [
          "Austrian Nazi Party",
          "SS-Standarte 89",
          "Austrian Legion",
          "supported by Germany",
        ],
        "violet",
      ),
      f(
        "austria",
        "Federal State of Austria",
        "other",
        ["Federal Army", "Gendarmerie", "Heimwehr", "supported by Italy"],
        "ochre",
      ),
    ],
    enemies: [["austrian-nazis", "austria"]],
    wikipedia: W("July_Putsch"),
  }),
  rec({
    id: "sudeten-german-uprising",
    name: "Sudeten German uprising",
    headings: [EUAF],
    kind: "operational",
    start: "1938-09",
    end: "1938-10",
    datesNote:
      "List page dates. Wikipedia: from 12/13 September 1938, with no end day.",
    at: at(13.0, 50.4),
    region: R(11.8, 19.0, 48.5, 51.2),
    forces: [
      f("freikorps", "Sudeten German Freikorps", "other", [
        "Sudetendeutsches Freikorps",
        "Sudeten German Party supporters",
        "Germany (SS, SA and Abwehr support)",
      ], "ochre"),
      f("czechoslovakia", "Czechoslovakia", "other", [
        "Czechoslovak Army",
        "State Defence Guard",
      ], "violet"),
      civ("Sudetenland"),
    ],
    enemies: [["freikorps", "czechoslovakia"]],
    wikipedia: W("Sudeten_German_uprising"),
  }),
  rec({
    id: "second-italo-abyssinian-war",
    name: "Second Italo-Abyssinian War",
    headings: [EUAF],
    kind: "operational",
    start: "1935-10-03",
    end: "1937-02-19",
    datesNote:
      "List page dates. The linked article (now 'Second Italo-Ethiopian War') ends the war on 5 May 1936, when Italian troops entered Addis Ababa; Ethiopian resistance went on after.",
    at: at(39.5, 10.5),
    region: R(33, 48, 3, 18),
    forces: [
      f("italy", "Italy", "other", [
        "Italy",
        "Eritrean and Somali colonial troops",
      ], "ochre"),
      f("ethiopia", "Ethiopia", "other", ["Ethiopian Empire"], "violet"),
      f("arbegnoch", "Arbegnoch (Ethiopian Patriots)", "resistance", [
        "Ethiopia",
      ]),
      civ("Ethiopia"),
    ],
    enemies: [
      ["italy", "ethiopia"],
      ["arbegnoch", "italy"],
    ],
    wikipedia: W("Second_Italo-Abyssinian_War"),
  }),
  rec({
    id: "spanish-civil-war",
    name: "Spanish Civil War",
    headings: [EUAF],
    kind: "operational",
    start: "1936-07-17",
    end: "1939-04-01",
    at: at(-3.7, 40.4),
    region: R(-10, 4.5, 35.5, 44),
    forces: [
      f(
        "republicans",
        "Republicans",
        "other",
        [
          "Spanish Republic (People's Army, Popular Front militias, CNT-FAI, POUM, Basque and Catalan forces)",
          "Soviet Union (advisers, tanks, aircraft)",
          "Mexico (arms)",
          "International Brigades and other foreign volunteers",
        ],
        "violet",
      ),
      f(
        "nationalists",
        "Nationalists",
        "other",
        [
          "Nationalist Spain (National Army, Army of Africa, Falange, Requetés)",
          "Germany (Condor Legion)",
          "Italy (Corpo Truppe Volontarie)",
          "Portuguese volunteers (Viriatos)",
        ],
        "ochre",
      ),
      civ("Spain"),
    ],
    enemies: [["republicans", "nationalists"]],
    wikipedia: W("Spanish_Civil_War"),
  }),
  rec({
    id: "s-plan",
    name: "S-Plan",
    headings: [EUAF, CONTEMPORARY],
    kind: "operational",
    start: "1939-01-16",
    end: "1940-03",
    at: at(-1.5, 52.4),
    region: R(-6, 1, 50.5, 55.5),
    forces: [
      f("ira", "Irish Republican Army", "other", ["IRA"], "violet"),
      f(
        "united-kingdom",
        "United Kingdom",
        "other",
        ["British police and security services"],
        "ochre",
      ),
      civ("Britain"),
    ],
    enemies: [["ira", "united-kingdom"]],
    wikipedia: W("S-Plan"),
  }),
  rec({
    id: "hungarian-invasion-of-carpatho-ukraine",
    name: "Hungarian invasion of Carpatho-Ukraine",
    headings: [EUAF],
    kind: "operational",
    start: "1939-03-14",
    end: "1939-03-18",
    datesNote:
      "List page dates. The Wikipedia infobox starts on 13 March 1939. Poland is on Hungary's side because the infobox names it there.",
    at: at(23.3, 48.18),
    region: R(22.0, 24.8, 47.8, 49.2),
    forces: [
      f(
        "hungary",
        "Hungary",
        "other",
        ["Hungary", "Poland", "supported by Germany"],
        "ochre",
      ),
      f(
        "carpatho-ukraine",
        "Carpatho-Ukraine",
        "other",
        [
          "Carpathian Sich",
          "OUN volunteers",
          "Czechoslovak Army units (until 16 March)",
        ],
        "violet",
      ),
      civ("Carpatho-Ukraine"),
    ],
    enemies: [["hungary", "carpatho-ukraine"]],
    wikipedia: W("Hungarian_invasion_of_Carpatho-Ukraine"),
  }),
  rec({
    id: "slovak-hungarian-war",
    name: "Slovak–Hungarian War",
    headings: [EUAF],
    kind: "operational",
    start: "1939-03-23",
    end: "1939-03-31",
    at: at(22.1, 48.9),
    region: R(20.3, 22.8, 48.4, 49.3),
    forces: [
      f("hungary", "Hungary", "other", ["Hungary"], "ochre"),
      f("slovakia", "Slovakia", "other", ["Slovak Republic"], "violet"),
      civ("Eastern Slovakia"),
    ],
    enemies: [["hungary", "slovakia"]],
    wikipedia: W("Slovak-Hungarian_War"),
  }),
  rec({
    id: "italian-invasion-of-albania",
    name: "Italian invasion of Albania",
    headings: [EUAF],
    kind: "operational",
    start: "1939-04-07",
    end: "1939-04-12",
    at: at(19.45, 41.32),
    region: R(19.0, 21.1, 39.6, 42.7),
    forces: [
      f("italy", "Italy", "other", ["Italy"], "ochre"),
      f("albania", "Albania", "other", ["Kingdom of Albania"], "violet"),
    ],
    enemies: [["italy", "albania"]],
    wikipedia: W("Italian_invasion_of_Albania"),
  }),

  /* ============================================== European Theatre */
  rec({
    id: "invasion-of-poland",
    name: "Invasion of Poland (Fall Weiss)",
    headings: [POLAND],
    kind: "operational",
    start: "1939-09-01",
    end: "1939-10-06",
    datesNote:
      "The list gives no dates and links the plan, 'Fall Weiss'. Dates from the Wikipedia 'Invasion of Poland' infobox, as in the United States Holocaust Memorial Museum Encyclopedia ('Invasion of Poland, Fall 1939'): from 1 September to the last Polish surrender on 6 October 1939.",
    at: at(19.0, 52.0),
    region: R(13, 28.5, 47.8, 56),
    forces: [
      f("germany", "Germany and Slovakia", "axis", [
        "Germany",
        "Slovak Republic (Field Army Bernolák)",
      ]),
      f(
        "soviet-union",
        "Soviet Union (from 17 September)",
        "other",
        ["Soviet Union"],
        "violet",
      ),
      f("poland", "Poland", "allies", ["Poland"]),
      civ("Poland"),
    ],
    enemies: [
      ["germany", "poland"],
      ["soviet-union", "poland"],
    ],
    wikipedia: W("Invasion_of_Poland"),
  }),
  rec({
    id: "soviet-invasion-of-poland",
    name: "Soviet invasion of Poland",
    headings: [POLAND],
    parent: "invasion-of-poland",
    kind: "operational",
    start: "1939-09-17",
    end: "1939-10-06",
    datesNote:
      "The list gives no dates. Wikipedia infobox and the United States Holocaust Memorial Museum Encyclopedia ('Invasion of Poland, Fall 1939'): the Soviet invasion began on 17 September and the fighting ended on 6 October 1939.",
    at: at(25.5, 52.0),
    region: R(21, 28.5, 48, 56),
    forces: [
      f("soviet-union", "Soviet Union", "other", ["Soviet Union"], "violet"),
      f("germany", "Germany (co-belligerent)", "axis", ["Germany"]),
      f("poland", "Poland", "allies", ["Poland"]),
      civ("Eastern Poland"),
    ],
    enemies: [
      ["soviet-union", "poland"],
      ["germany", "poland"],
    ],
    wikipedia: W("Soviet_invasion_of_Poland"),
  }),
  rec({
    id: "invasion-of-denmark-and-norway",
    name: "Invasion of Denmark and Norway (Weserübung)",
    headings: [NORDIC],
    kind: "operational",
    start: "1940-04",
    end: "1940-06",
    datesNote:
      "List page dates. The Wikipedia infobox gives 9 April – 10 June 1940.",
    at: at(10.0, 62.0),
    region: R(4, 31, 54.5, 71.5),
    forces: [
      f("germany", "Germany", "axis", ["Germany"]),
      f("allies", "Norway and the Allies", "allies", [
        "Norway",
        "United Kingdom",
        "France",
        "Poland (Independent Highland Brigade)",
      ]),
      f("denmark", "Denmark", "neutral", ["Denmark"]),
      civ("Norway"),
    ],
    enemies: [
      ["germany", "allies"],
      ["germany", "denmark"],
    ],
    wikipedia: W("Operation_Weser%C3%BCbung"),
  }),
  rec({
    id: "continuation-war",
    name: "Continuation War",
    headings: [NORDIC, EAST],
    kind: "operational",
    start: "1941-06-25",
    end: "1944-09-19",
    at: at(32.0, 62.5),
    region: R(20, 42, 59, 70.5),
    forces: [
      f("finland", "Finland", "other", ["Finland"], "ochre"),
      f("germany", "Germany", "axis", [
        "Germany",
        "Italy (naval detachment on Lake Ladoga)",
      ]),
      f("soviet-union", "Soviet Union", "allies", [
        "Soviet Union",
        "United Kingdom (air support, 1941)",
      ]),
      civ("Finland and Soviet Karelia"),
    ],
    enemies: [
      ["finland", "soviet-union"],
      ["germany", "soviet-union"],
    ],
    wikipedia: W("Continuation_War"),
  }),
  rec({
    id: "lapland-war",
    name: "Lapland War",
    headings: [NORDIC, EAST],
    kind: "operational",
    start: "1944-10-01",
    end: "1945-04-27",
    datesNote:
      "Dates from the list's Nordic Front entry. Its Eastern Front entry gives September 1944 – April 1945, and the Wikipedia infobox 15 September 1944 – 27 April 1945.",
    at: at(25.73, 66.5),
    region: R(20, 30.5, 64, 70.2),
    forces: [
      f("finland", "Finland", "other", ["Finland"], "ochre"),
      f("germany", "Germany", "axis", ["Germany (20th Mountain Army)"]),
      civ("Finnish Lapland"),
    ],
    enemies: [["finland", "germany"]],
    wikipedia: W("Lapland_War"),
  }),
  rec({
    id: "liberation-of-finnmark",
    name: "Liberation of Finnmark",
    headings: [NORDIC],
    kind: "operational",
    start: "1944-10-23",
    end: "1945-04-26",
    at: at(30.05, 69.73),
    region: R(21, 31.5, 68.5, 71.3),
    forces: [
      f("allies", "Soviet Union and Norway", "allies", [
        "Soviet Union",
        "Norway",
        "United Kingdom and Canada (naval)",
      ]),
      f("germany", "Germany", "axis", ["Germany", "Quisling government"]),
      civ("Finnmark"),
    ],
    enemies: [["allies", "germany"]],
    wikipedia: W("Liberation_of_Finnmark"),
  }),
  rec({
    id: "phoney-war",
    name: "Phoney War",
    headings: [WEST],
    kind: "operational",
    start: "1939-10",
    end: "1940-04",
    datesNote:
      "List page dates. Wikipedia (no infobox) dates the Phoney War from 3 September 1939 to 10 May 1940.",
    at: at(7.0, 49.2),
    region: R(-5, 15, 46, 55),
    forces: [
      f("allies", "France and Britain", "allies", ["France", "United Kingdom"]),
      f("germany", "Germany", "axis", ["Germany"]),
      civ("Alsace and Moselle"),
    ],
    enemies: [["allies", "germany"]],
    wikipedia: W("Phoney_War"),
  }),
  rec({
    id: "battle-of-france",
    name: "Battle of France (Fall Gelb)",
    headings: [WEST],
    kind: "operational",
    start: "1940-05",
    end: "1940-06",
    datesNote:
      "List page dates. The Wikipedia infobox gives 10 May – 25 June 1940.",
    at: at(3.0, 49.5),
    region: R(-5, 13, 42.5, 54),
    forces: [
      f("germany", "Germany and Italy", "axis", [
        "Germany",
        "Italy (from 10 June)",
      ]),
      f("allies", "Allies", "allies", [
        "France",
        "United Kingdom",
        "Belgium",
        "Netherlands",
        "Poland",
        "Czechoslovakia (in exile)",
        "Luxembourg",
        "Canada",
      ]),
      civ("France, Belgium and the Netherlands"),
    ],
    enemies: [["germany", "allies"]],
    reviews: ["dunkirk"],
    wikipedia: W("Battle_of_France"),
  }),
  rec({
    id: "battle-of-britain",
    name: "Battle of Britain",
    headings: [WEST, AIR],
    kind: "air",
    start: "1940-07",
    end: "1940-10",
    datesNote:
      "List page dates. British dating, as in the Wikipedia infobox: 10 July – 31 October 1940; German historians often run it to May 1941. Operation Sea Lion, the invasion it was meant to prepare, was never launched.",
    at: at(-0.1, 51.5),
    region: R(-8, 12, 47, 60),
    forces: [
      f("raf", "United Kingdom", "allies", [
        "United Kingdom (RAF Fighter Command)",
        "pilots from Poland, Czechoslovakia, Canada, New Zealand, Australia, South Africa and other Allied nations",
      ]),
      f("germany", "Germany and Italy", "axis", [
        "Germany (Luftwaffe)",
        "Italy (Corpo Aereo Italiano, from October)",
      ]),
      civ("Britain"),
    ],
    enemies: [["raf", "germany"]],
    reviews: ["britain"],
    wikipedia: W("Battle_of_Britain"),
  }),
  rec({
    id: "western-front-1944-45",
    name: "Western Front, 1944–45",
    headings: [WEST],
    kind: "operational",
    start: "1944-06-06",
    end: "1945-05-08",
    datesNote:
      "The list gives this heading no dates. Wikipedia 'Western Front (World War II)' infobox, second phase: 6 June 1944 – 8 May 1945.",
    at: at(5.0, 50.0),
    region: R(-5, 16, 42, 55),
    forces: [
      f("allies", "Allies", "allies", [
        "United States",
        "United Kingdom",
        "Canada",
        "France",
        "Poland",
        "Belgium",
        "Netherlands",
        "Luxembourg",
        "Norway",
        "Czechoslovakia",
      ]),
      f("germany", "Germany", "axis", ["Germany"]),
      f("resistance", "Resistance", "resistance", [
        "French Forces of the Interior (FFI)",
        "Belgian and Dutch resistance",
      ]),
      civ("France, the Low Countries and Germany"),
    ],
    enemies: [
      ["allies", "germany"],
      ["resistance", "germany"],
    ],
    wikipedia: W("Western_Front_(World_War_II)"),
  }),
  rec({
    id: "shaef",
    name: "Supreme Headquarters Allied Expeditionary Force (SHAEF)",
    headings: [WEST],
    parent: "western-front-1944-45",
    kind: "command",
    start: "1943-12",
    end: "1945-05",
    datesNote:
      "List page dates ('late 1943 – May 1945'). Wikipedia: formed from December 1943 and dissolved on 14 July 1945. Pogue's official history, The Supreme Command (1954), dates the headquarters' formal establishment to February 1944.",
    at: at(2.13, 48.81),
    region: R(-6, 16, 42.5, 55.5),
    forces: [
      f("allies", "Allied Expeditionary Force", "allies", [
        "United States",
        "United Kingdom",
        "Canada",
        "France",
        "Poland",
        "Belgium",
        "Netherlands",
        "Norway",
        "Czechoslovakia",
      ]),
      f("germany", "Germany", "axis", ["Germany"]),
    ],
    enemies: [["allies", "germany"]],
    wikipedia: W("Supreme_Headquarters_Allied_Expeditionary_Force"),
  }),
  rec({
    id: "battle-of-normandy",
    name: "Battle of Normandy (Operation Overlord)",
    headings: [WEST],
    parent: "western-front-1944-45",
    kind: "tactical",
    start: "1944-06",
    end: "1944-08",
    datesNote:
      "List page dates. The Wikipedia 'Operation Overlord' infobox gives 6 June – 30 August 1944.",
    at: at(-0.6, 49.25),
    region: R(-2.0, 1.5, 48.3, 49.9),
    forces: [
      f("allies", "Allied Expeditionary Force", "allies", [
        "United States",
        "United Kingdom",
        "Canada",
        "Free France",
        "Poland",
        "Australia",
        "New Zealand",
        "Belgium",
        "Czechoslovakia",
        "Greece",
        "Netherlands",
        "Norway",
      ]),
      f("germany", "Germany", "axis", ["Germany"]),
      f("french-resistance", "French Resistance", "resistance", [
        "French Forces of the Interior (FFI)",
      ]),
      civ("Normandy"),
    ],
    enemies: [
      ["allies", "germany"],
      ["french-resistance", "germany"],
    ],
    reviews: ["normandy"],
    wikipedia: W("Operation_Overlord"),
  }),
  rec({
    id: "northern-france",
    name: "Northern France",
    headings: [WEST],
    parent: "western-front-1944-45",
    kind: "operational",
    start: "1944-07",
    end: "1944-09",
    datesNote:
      "List page dates. The list's link redirects to the Siegfried Line campaign article; there is no Northern France article. The US Army campaign of that name runs 25 July – 14 September 1944 (CMH Pub 72-30, 'Northern France', U.S. Army Campaigns of World War II).",
    at: at(2.35, 48.86),
    region: R(-5.5, 8.5, 47, 52.5),
    forces: [
      f("allies", "Allies", "allies", [
        "United States",
        "United Kingdom",
        "Canada",
        "France",
        "Poland",
      ]),
      f("germany", "Germany", "axis", ["Germany"]),
      f("french-resistance", "French Resistance", "resistance", [
        "French Forces of the Interior (FFI)",
      ]),
      civ("Northern France"),
    ],
    enemies: [
      ["allies", "germany"],
      ["french-resistance", "germany"],
    ],
    wikipedia: W("Allied_advance_from_Paris_to_the_Rhine"),
  }),
  rec({
    id: "southern-france",
    name: "Southern France (Operation Dragoon)",
    headings: [WEST, MED],
    parent: "western-front-1944-45",
    kind: "operational",
    start: "1944-08-15",
    end: "1944-09-14",
    at: at(6.64, 43.27),
    region: R(2.5, 8, 42.8, 48),
    forces: [
      f("allies", "Allies", "allies", [
        "United States",
        "France (French Army B)",
        "United Kingdom",
        "Canada",
      ]),
      f("germany", "Germany", "axis", ["Germany (Army Group G)"]),
      f("french-resistance", "French Resistance", "resistance", [
        "French Forces of the Interior (FFI)",
      ]),
    ],
    enemies: [
      ["allies", "germany"],
      ["french-resistance", "germany"],
    ],
    wikipedia: W("Operation_Dragoon"),
  }),
  rec({
    id: "siegfried-line",
    name: "Siegfried Line (Rhineland, Ardennes–Alsace)",
    headings: [WEST],
    parent: "western-front-1944-45",
    kind: "operational",
    start: "1944-08",
    end: "1944-12",
    datesNote:
      "List page dates. The Wikipedia 'Siegfried Line campaign' infobox gives 28 August – 16 December 1944. The US Army campaigns run Rhineland 15 September 1944 – 21 March 1945 and Ardennes–Alsace 16 December 1944 – 25 January 1945; the scene here is the Ardennes offensive.",
    at: at(6.1, 50.4),
    region: R(2.5, 9, 47.5, 53),
    forces: [
      f("allies", "Allies", "allies", [
        "United States",
        "United Kingdom",
        "Canada",
        "France",
        "Poland",
        "Belgium",
        "Netherlands",
      ]),
      f("germany", "Germany", "axis", ["Germany"]),
      civ("Belgium, Luxembourg, the Netherlands and the German border"),
    ],
    enemies: [["allies", "germany"]],
    reviews: ["market-garden", "ardennes"],
    wikipedia: W("Battle_of_the_Siegfried_Line"),
  }),
  rec({
    id: "central-europe",
    name: "Central Europe",
    headings: [WEST],
    parent: "western-front-1944-45",
    kind: "operational",
    start: "1944-10-01",
    end: "1945-04-25",
    datesNote:
      "List page dates. The list's link redirects to 'Western Allied invasion of Germany' (22 March – 8 May 1945); the US Army Central Europe campaign runs 22 March – 11 May 1945.",
    at: at(10.5, 51.0),
    region: R(4, 16, 46, 55),
    forces: [
      f("allies", "Allies", "allies", [
        "United States",
        "United Kingdom",
        "France",
        "Canada",
        "Poland",
        "Belgium",
      ]),
      f("germany", "Germany", "axis", ["Germany"]),
      civ("Germany"),
    ],
    enemies: [["allies", "germany"]],
    wikipedia: W("Central_Europe_Campaign"),
  }),
  rec({
    id: "eastern-front",
    name: "Eastern Front",
    headings: [EAST],
    kind: "operational",
    start: "1941-06",
    end: "1945-05",
    datesNote:
      "List page dates. The Wikipedia infobox gives 22 June 1941 – 8 May 1945 (9 May in Moscow).",
    at: at(35.0, 52.0),
    region: R(10, 60, 40, 70),
    forces: [
      f("soviet-union", "Soviet Union and allies", "allies", [
        "Soviet Union",
        "Mongolia",
        "Poland (Polish Armed Forces in the East, from 1943)",
        "Czechoslovak Army Corps",
        "Romania (from August 1944)",
        "Bulgaria (from September 1944)",
      ]),
      f("axis", "Axis", "axis", [
        "Germany",
        "Romania (to August 1944)",
        "Hungary",
        "Italy (to 1943)",
        "Slovakia",
        "Croatia",
      ]),
      f(
        "finland",
        "Finland",
        "other",
        ["Finland (to September 1944)"],
        "ochre",
      ),
      f("soviet-partisans", "Soviet partisans", "resistance", [
        "Belarus, Ukraine and occupied Russia",
      ]),
      f("home-army", "Polish Home Army", "resistance", ["Armia Krajowa"]),
      civ("Soviet Union and Eastern Europe"),
    ],
    enemies: [
      ["soviet-union", "axis"],
      ["finland", "soviet-union"],
      ["soviet-partisans", "axis"],
      ["home-army", "axis"],
    ],
    reviews: ["stalingrad", "bagration", "berlin"],
    wikipedia: W("Eastern_Front_(World_War_II)"),
  }),
  rec({
    id: "kursk-1943",
    name: "Battle of Kursk",
    headings: [EAST],
    parent: "eastern-front",
    kind: "tactical",
    start: "1943-07-05",
    end: "1943-08-23",
    datesNote:
      "Not an entry of its own on the list page: the Eastern Front's battle scene (the Battle of Prokhorovka on 12 July 1943), listed under the Eastern Front. Dates: Glantz and House, The Battle of Kursk (1999), and Ziemke, Stalingrad to Berlin (CMH 1968), ch. VII: Citadel opened on 5 July; Kharkov was retaken on 23 August 1943.",
    at: at(36.19, 51.73),
    region: R(35.5, 37.5, 50.2, 53.2),
    forces: [
      f("soviet-union", "Soviet Union", "allies", ["Soviet Union"]),
      f("axis", "Germany", "axis", ["Germany"]),
      civ("Kursk and Belgorod regions"),
    ],
    enemies: [["soviet-union", "axis"]],
    reviews: ["kursk"],
    wikipedia: W("Battle_of_Kursk"),
  }),

  /* ===================================== Mediterranean and Middle East */
  rec({
    id: "afhq",
    name: "Allied Force Headquarters (AFHQ)",
    headings: [MED],
    kind: "command",
    start: "1942-11",
    end: "1945-05",
    datesNote:
      "List page dates ('late 1942 – May 1945'). Wikipedia: formed on 11 August 1942 and in command of Allied forces in the Mediterranean until May 1945; the headquarters itself existed until 17 September 1947.",
    at: at(14.33, 41.07),
    region: R(-6, 30, 30, 47),
    forces: [
      f("allies", "Allies", "allies", [
        "United States",
        "United Kingdom",
        "France",
        "Canada",
        "Poland",
        "Brazil",
        "Greece",
      ]),
      f("axis", "Axis", "axis", [
        "Germany",
        "Italy (to September 1943)",
        "Italian Social Republic",
      ]),
    ],
    enemies: [["allies", "axis"]],
    wikipedia: W("Allied_Force_Headquarters"),
  }),
  rec({
    id: "gibraltar",
    name: "Gibraltar",
    headings: [MED],
    kind: "naval",
    start: "1939-09-09",
    end: "1944-05-28",
    datesNote:
      "List page dates. The linked article has no infobox: 9 September 1939 is when No. 202 Squadron RAF was ordered to Gibraltar, and 28 May 1944 when the first party of evacuated civilians left Madeira for home.",
    at: at(-5.35, 36.14),
    region: R(-6.5, -4.5, 35.5, 36.8),
    forces: [
      f("uk", "United Kingdom", "allies", ["United Kingdom"]),
      f("axis", "Italy and Germany", "axis", [
        "Italy (frogmen and bombers)",
        "Germany (Abwehr sabotage)",
      ]),
      f(
        "vichy",
        "Vichy France",
        "other",
        ["Vichy France (air raids, 1940)"],
        "ochre",
      ),
      civ("Gibraltar"),
    ],
    enemies: [
      ["axis", "uk"],
      ["vichy", "uk"],
    ],
    wikipedia: W("Military_history_of_Gibraltar_during_World_War_II"),
  }),
  rec({
    id: "adriatic",
    name: "Adriatic campaign",
    headings: [MED],
    kind: "naval",
    start: "1939-04-07",
    end: "1945-05-15",
    at: at(16.0, 43.0),
    region: R(12, 20.5, 39.5, 46),
    forces: [
      f("allies", "Allies", "allies", [
        "United Kingdom",
        "Yugoslavia (1941)",
        "Greece",
        "Free France",
        "United States",
        "Italy (co-belligerent navy, from September 1943)",
      ]),
      f("partisans", "Yugoslav and Italian partisans", "resistance", [
        "Yugoslav Partisans (and their navy)",
        "Italian partisans (from 1943)",
      ]),
      f("axis", "Axis", "axis", [
        "Italy (to September 1943)",
        "Germany",
        "Italian Social Republic",
        "Croatia",
      ]),
      civ("Dalmatia"),
    ],
    enemies: [
      ["allies", "axis"],
      ["partisans", "axis"],
    ],
    wikipedia: W("Adriatic_campaign_of_World_War_II"),
  }),
  rec({
    id: "palestine",
    name: "Italian bombing of Mandatory Palestine",
    headings: [MED],
    kind: "air",
    start: "1940-06",
    end: "1941-06",
    datesNote:
      "List page dates. The Wikipedia infobox gives 15 July 1940 – 3 September 1942; the article's text puts the Italian raids from July 1940 to June 1941.",
    at: at(34.78, 32.08),
    region: R(33.5, 36.5, 29.5, 33.6),
    forces: [
      f("axis", "Italy and Germany", "axis", ["Italy", "Germany"]),
      f(
        "vichy",
        "Vichy France",
        "other",
        ["Vichy France (June 1941)"],
        "ochre",
      ),
      f("uk", "United Kingdom", "allies", [
        "United Kingdom",
        "Mandatory Palestine",
        "Australia",
      ]),
      civ("Tel Aviv and Haifa"),
    ],
    enemies: [
      ["axis", "uk"],
      ["vichy", "uk"],
    ],
    wikipedia: W("Italian_bombing_of_Mandatory_Palestine_in_World_War_II"),
  }),
  rec({
    id: "east-africa",
    name: "East African campaign",
    headings: [MED],
    kind: "operational",
    start: "1940-06-10",
    end: "1941-11-27",
    at: at(39.0, 9.0),
    region: R(32, 52, -5, 18),
    forces: [
      f("allies", "British Empire and allies", "allies", [
        "United Kingdom",
        "India",
        "South Africa",
        "Sudan",
        "Kenya",
        "Nigeria",
        "Gold Coast",
        "Rhodesia",
        "Belgian Congo",
        "Free France",
        "Ethiopia (Haile Selassie's forces)",
      ]),
      f("arbegnoch", "Arbegnoch (Ethiopian Patriots)", "resistance", [
        "Ethiopia",
      ]),
      f("italy", "Italy", "axis", ["Italy (Italian East Africa)"]),
    ],
    enemies: [
      ["allies", "italy"],
      ["arbegnoch", "italy"],
    ],
    wikipedia: W("East_African_Campaign_(World_War_II)"),
  }),
  rec({
    id: "north-africa",
    name: "North African campaign",
    headings: [MED],
    kind: "operational",
    start: "1940-06-10",
    end: "1943-05-13",
    datesNote:
      "List page dates. The Wikipedia infobox gives 11 June 1940 – 13 May 1943.",
    at: at(15.0, 31.0),
    region: R(-10, 34, 25, 38),
    forces: [
      f("allies", "Allies", "allies", [
        "United Kingdom and the Empire",
        "United States",
        "Free France",
        "Australia",
        "New Zealand",
        "South Africa",
        "India",
        "Poland",
        "Greece",
        "Czechoslovakia",
      ]),
      f("axis", "Italy and Germany", "axis", ["Italy", "Germany"]),
      f("vichy", "Vichy France", "other", ["Vichy France (in 1942)"], "ochre"),
    ],
    enemies: [
      ["allies", "axis"],
      ["allies", "vichy"],
    ],
    wikipedia: W("North_African_campaign"),
  }),
  rec({
    id: "western-desert",
    name: "Western Desert campaign",
    headings: [MED],
    parent: "north-africa",
    kind: "operational",
    start: "1940-06-11",
    end: "1943-02-04",
    at: at(25.0, 31.5),
    region: R(10, 33, 26, 34),
    forces: [
      f("allies", "British Commonwealth and allies", "allies", [
        "United Kingdom",
        "Australia",
        "New Zealand",
        "South Africa",
        "India",
        "Free France",
        "Greece",
        "Poland",
        "Czechoslovakia",
        "United States (air)",
      ]),
      f("axis", "Italy and Germany", "axis", ["Italy", "Germany"]),
    ],
    enemies: [["allies", "axis"]],
    reviews: ["crusader", "el-alamein"],
    wikipedia: W("Western_Desert_Campaign"),
  }),
  rec({
    id: "french-north-africa",
    name: "French North Africa (Operation Torch)",
    headings: [MED],
    parent: "north-africa",
    kind: "operational",
    start: "1942-11-08",
    end: "1942-11-16",
    at: at(-2.0, 34.5),
    region: R(-10, 4.5, 30, 38),
    forces: [
      f("allies", "United States and Britain", "allies", [
        "United States",
        "United Kingdom",
      ]),
      f(
        "vichy",
        "Vichy France",
        "other",
        ["Vichy French forces in Morocco and Algeria"],
        "ochre",
      ),
      f("axis", "Germany and Italy", "axis", [
        "Germany (U-boats and aircraft)",
        "Italy",
      ]),
      f("french-resistance", "French Resistance in Algiers", "resistance", [
        "the rising of 8 November",
      ]),
    ],
    enemies: [
      ["allies", "vichy"],
      ["allies", "axis"],
      ["french-resistance", "vichy"],
    ],
    wikipedia: W("Operation_Torch"),
  }),
  rec({
    id: "tunisia",
    name: "Tunisian campaign",
    headings: [MED],
    parent: "north-africa",
    kind: "operational",
    start: "1942-11-17",
    end: "1943-05-13",
    at: at(9.5, 35.5),
    region: R(7.5, 11.7, 32, 37.6),
    forces: [
      f("allies", "Allies", "allies", [
        "United Kingdom",
        "United States",
        "French Army of Africa and Free France",
        "New Zealand",
        "India",
        "Greece",
      ]),
      f("axis", "Germany and Italy", "axis", ["Germany", "Italy"]),
    ],
    enemies: [["allies", "axis"]],
    wikipedia: W("Tunisia_Campaign"),
  }),
  rec({
    id: "malta",
    name: "Siege of Malta",
    headings: [MED],
    kind: "air",
    start: "1940-06-11",
    end: "1942-11-20",
    at: at(14.45, 35.9),
    region: R(13.8, 15.0, 35.6, 36.2),
    forces: [
      f("uk", "British Empire", "allies", [
        "United Kingdom",
        "Malta",
        "Australia",
        "Canada",
        "New Zealand",
        "South Africa",
      ]),
      f("axis", "Italy and Germany", "axis", ["Italy", "Germany"]),
      civ("Malta"),
    ],
    enemies: [["uk", "axis"]],
    wikipedia: W("Siege_of_Malta_(World_War_II)"),
  }),
  rec({
    id: "bahrain",
    name: "Italian bombing of Bahrain",
    headings: [MED],
    kind: "air",
    start: "1940-10-19",
    end: "1940-10-19",
    at: at(50.6, 26.1),
    region: R(48, 52, 24, 28),
    forces: [
      f("italy", "Italy", "axis", ["Italy (Regia Aeronautica)"]),
      f("uk", "United Kingdom", "allies", [
        "United Kingdom (Bahrain protectorate)",
      ]),
      f("saudi-arabia", "Saudi Arabia", "neutral", ["Saudi Arabia (Dhahran)"]),
    ],
    enemies: [
      ["italy", "uk"],
      ["italy", "saudi-arabia"],
    ],
    wikipedia: W("Bombing_of_Bahrain_in_World_War_II"),
  }),
  rec({
    id: "greco-italian-war",
    name: "Greco-Italian War",
    headings: [MED],
    kind: "operational",
    start: "1940-10-28",
    end: "1941-04",
    datesNote:
      "List page dates. The Wikipedia infobox ends on 23 April 1941, the Greek armistice.",
    at: at(20.5, 40.2),
    region: R(18.8, 23.5, 38.8, 41.8),
    forces: [
      f("italy", "Italy", "axis", ["Italy", "Albanian units"]),
      f("greece", "Greece", "allies", [
        "Greece",
        "United Kingdom (RAF and supplies)",
      ]),
    ],
    enemies: [["italy", "greece"]],
    wikipedia: W("Greco-Italian_War"),
  }),
  rec({
    id: "invasion-of-yugoslavia",
    name: "Invasion of Yugoslavia",
    headings: [MED],
    kind: "operational",
    start: "1941-04",
    end: "1941-04",
    datesNote: "List page date. The Wikipedia infobox gives 6–18 April 1941.",
    at: at(20.46, 44.8),
    region: R(13, 23.1, 40.8, 46.9),
    forces: [
      f("axis", "Axis", "axis", ["Germany", "Italy", "Hungary", "Ustaše"]),
      f("yugoslavia", "Yugoslavia", "allies", ["Kingdom of Yugoslavia"]),
      civ("Belgrade"),
    ],
    enemies: [["axis", "yugoslavia"]],
    wikipedia: W("Invasion_of_Yugoslavia"),
  }),
  rec({
    id: "battle-of-greece",
    name: "Battle of Greece (Operation Marita)",
    headings: [MED],
    kind: "operational",
    start: "1941-04",
    end: "1941-04",
    datesNote:
      "List page date. The link redirects to 'German invasion of Greece', whose infobox gives 6 April – 1 June 1941 (to the end of the Battle of Crete).",
    at: at(22.4, 39.5),
    region: R(19.5, 26.5, 36.5, 41.8),
    forces: [
      f("axis", "Germany and Italy", "axis", ["Germany", "Italy"]),
      f("allies", "Greece and the British Commonwealth", "allies", [
        "Greece",
        "United Kingdom",
        "Australia",
        "New Zealand",
      ]),
    ],
    enemies: [["axis", "allies"]],
    wikipedia: W("Battle_of_Greece"),
  }),
  rec({
    id: "battle-of-crete",
    name: "Battle of Crete (Operation Mercury)",
    headings: [MED],
    kind: "operational",
    start: "1941-05",
    end: "1941-06",
    datesNote:
      "List page dates. The Wikipedia infobox gives 20 May – 1 June 1941.",
    at: at(23.83, 35.53),
    region: R(23.4, 26.4, 34.8, 35.8),
    forces: [
      f("axis", "Germany and Italy", "axis", ["Germany", "Italy"]),
      f("allies", "Allies", "allies", [
        "United Kingdom",
        "Australia",
        "New Zealand",
        "Greece",
      ]),
      f("cretans", "Cretan irregulars", "resistance", [
        "Cretans who took up arms",
      ]),
      civ("Crete"),
    ],
    enemies: [
      ["axis", "allies"],
      ["cretans", "axis"],
    ],
    wikipedia: W("Battle_of_Crete"),
  }),
  rec({
    id: "world-war-ii-in-yugoslavia",
    name: "World War II in Yugoslavia",
    headings: [MED],
    kind: "operational",
    start: "1941-04",
    end: "1945-05",
    datesNote:
      "List page dates. The Wikipedia infobox gives 6 April 1941 – 25 May 1945.",
    at: at(18.4, 44.0),
    region: R(13, 23.1, 40.8, 46.9),
    forces: [
      f("axis", "Axis and collaborators", "axis", [
        "Germany",
        "Italy (to 1943)",
        "Hungary",
        "Bulgaria (to September 1944)",
        "Independent State of Croatia (Ustaše)",
        "Nedić government",
        "Italian Social Republic",
      ]),
      f("partisans", "Yugoslav Partisans", "resistance", [
        "People's Liberation Army of Yugoslavia",
      ]),
      f("chetniks", "Chetniks", "resistance", [
        "Yugoslav Army in the Homeland",
        "from 1942 increasingly collaborating with Italian and German forces against the Partisans",
      ]),
      f("allies", "Allies", "allies", [
        "United Kingdom",
        "United States",
        "Soviet Union (from 1944)",
        "Bulgaria (from September 1944)",
      ]),
      civ("Yugoslavia"),
    ],
    enemies: [
      ["partisans", "axis"],
      ["chetniks", "axis"],
      ["partisans", "chetniks"],
      ["allies", "axis"],
    ],
    wikipedia: W("World_War_II_in_Yugoslavia"),
  }),
  rec({
    id: "anglo-iraqi-war",
    name: "Anglo-Iraqi War",
    headings: [MED],
    kind: "operational",
    start: "1941-05-02",
    end: "1941-05-31",
    at: at(43.57, 33.37),
    region: R(38.5, 48.6, 29, 37.4),
    forces: [
      f("allies", "British Empire", "allies", [
        "United Kingdom",
        "India",
        "Iraq Levies",
        "Transjordan (Arab Legion)",
        "Iraqi royalists",
      ]),
      f(
        "iraq",
        "Iraq (Golden Square)",
        "other",
        ["Kingdom of Iraq under Rashid Ali"],
        "ochre",
      ),
      f("axis", "Germany and Italy", "axis", [
        "Germany (Fliegerführer Irak)",
        "Italy (aircraft)",
      ]),
    ],
    enemies: [
      ["allies", "iraq"],
      ["allies", "axis"],
    ],
    wikipedia: W("Anglo-Iraqi_War"),
  }),
  rec({
    id: "syria-lebanon",
    name: "Syria–Lebanon campaign",
    headings: [MED],
    kind: "operational",
    start: "1941-06-08",
    end: "1941-07-14",
    at: at(35.5, 33.8),
    region: R(34.5, 42.5, 32, 37.5),
    forces: [
      f("allies", "Allies", "allies", [
        "United Kingdom",
        "Australia",
        "India",
        "Free France",
        "Czechoslovakia",
        "Transjordan",
      ]),
      f(
        "vichy",
        "Vichy France",
        "other",
        ["Army of the Levant", "German air support"],
        "ochre",
      ),
    ],
    enemies: [["allies", "vichy"]],
    wikipedia: W("Syria-Lebanon_campaign"),
  }),
  rec({
    id: "invasion-of-iran",
    name: "Anglo-Soviet invasion of Iran",
    headings: [MED],
    kind: "operational",
    start: "1941-08-25",
    end: "1941-08-31",
    at: at(51.4, 35.7),
    region: R(44, 62, 25, 40),
    forces: [
      f("allies", "Soviet Union and British Empire", "allies", [
        "Soviet Union",
        "United Kingdom",
        "India",
        "Australia (naval)",
      ]),
      f("iran", "Iran", "neutral", ["Imperial Iranian Army"]),
    ],
    enemies: [["allies", "iran"]],
    wikipedia: W("Anglo-Soviet_invasion_of_Iran"),
  }),
  rec({
    id: "invasion-of-sicily",
    name: "Allied invasion of Sicily (Operation Husky)",
    headings: [MED],
    kind: "operational",
    start: "1943-07-09",
    end: "1943-08-17",
    at: at(14.0, 37.5),
    region: R(12.2, 16.0, 36.5, 38.4),
    forces: [
      f("allies", "Allies", "allies", [
        "United States",
        "United Kingdom",
        "Canada",
        "Free France",
      ]),
      f("axis", "Italy and Germany", "axis", ["Italy", "Germany"]),
    ],
    enemies: [["allies", "axis"]],
    reviews: ["sicily"],
    wikipedia: W("Allied_invasion_of_Sicily"),
  }),
  rec({
    id: "italian-campaign",
    name: "Italian campaign",
    headings: [MED],
    kind: "operational",
    start: "1943-07-10",
    end: "1945-05-02",
    datesNote:
      "List page dates. The Wikipedia infobox gives 9 July 1943 – 3 May 1945.",
    at: at(12.5, 42.5),
    region: R(6.5, 19, 36.5, 47.2),
    forces: [
      f("allies", "Allies", "allies", [
        "United States",
        "United Kingdom",
        "Canada",
        "France",
        "Poland",
        "New Zealand",
        "South Africa",
        "India",
        "Brazil",
        "Greece",
        "Kingdom of Italy (co-belligerent, from October 1943)",
      ]),
      f("axis", "Germany and the Italian Social Republic", "axis", [
        "Germany",
        "Italian Social Republic",
        "Italy (to September 1943)",
      ]),
      f("italian-resistance", "Italian Resistance", "resistance", [
        "National Liberation Committee (CLN) partisans",
      ]),
      civ("Italy"),
    ],
    enemies: [
      ["allies", "axis"],
      ["italian-resistance", "axis"],
    ],
    wikipedia: W("Italian_Campaign_(World_War_II)"),
  }),
  rec({
    id: "italian-civil-war",
    name: "Italian Civil War",
    headings: [MED],
    parent: "italian-campaign",
    kind: "operational",
    start: "1943-09-08",
    end: "1945-05-02",
    at: at(10.0, 45.0),
    region: R(6.5, 14, 43, 47.2),
    forces: [
      f("italian-resistance", "Italian Resistance", "resistance", [
        "CLN and CLNAI partisan brigades",
      ]),
      f("kingdom", "Kingdom of Italy", "allies", [
        "Italian Co-Belligerent Army",
        "supported by the Allies",
      ]),
      f("axis", "Italian Social Republic and Germany", "axis", [
        "Italian Social Republic",
        "Germany",
      ]),
      civ("Northern and central Italy"),
    ],
    enemies: [
      ["italian-resistance", "axis"],
      ["kingdom", "axis"],
    ],
    wikipedia: W("Italian_Civil_War"),
  }),
  rec({
    id: "liberation-of-corsica",
    name: "Liberation of Corsica",
    headings: [MED],
    kind: "operational",
    start: "1943-09-08",
    end: "1943-10-04",
    datesNote:
      "The list gives August 1943. The linked article's 'Liberation of Corsica' infobox gives 8 September – 4 October 1943, and the French Ministry of the Armed Forces' Chemins de mémoire 9 September – 4 October 1943; those dates are used.",
    at: at(9.1, 42.15),
    region: R(8.4, 9.7, 41.3, 43.1),
    forces: [
      f("allies", "Free France and Italy", "allies", [
        "Free France (I Corps, Moroccan goumiers)",
        "Kingdom of Italy (from 9 September)",
        "United Kingdom and United States (air)",
      ]),
      f("french-resistance", "Corsican Resistance", "resistance", [
        "Front National",
      ]),
      f("germany", "Germany", "axis", ["Germany"]),
    ],
    enemies: [
      ["allies", "germany"],
      ["french-resistance", "germany"],
    ],
    wikipedia: W("Italian_occupation_of_Corsica"),
  }),
  rec({
    id: "dodecanese-campaign",
    name: "Dodecanese campaign",
    headings: [MED],
    kind: "operational",
    start: "1943-09-08",
    end: "1943-11-22",
    at: at(26.85, 37.15),
    region: R(26, 28.5, 35.8, 37.8),
    forces: [
      f("germany", "Germany", "axis", ["Germany"]),
      f("allies", "Britain and Italy", "allies", [
        "United Kingdom",
        "Italian garrisons",
        "Greece (naval)",
        "United States (air)",
      ]),
    ],
    enemies: [["germany", "allies"]],
    wikipedia: W("Dodecanese_campaign"),
  }),
  rec({
    id: "alpes-maritimes",
    name: "Alpes-Maritimes (Second Battle of the Alps)",
    headings: [MED],
    kind: "operational",
    start: "1945-03-23",
    end: "1945-05-02",
    datesNote:
      "List page dates, the spring 1945 fighting. The linked 'Second Battle of the Alps' infobox gives 21 December 1944 – 2 May 1945.",
    at: at(7.4, 44.0),
    region: R(6.5, 8.0, 43.6, 45.9),
    forces: [
      f("allies", "France and the United States", "allies", [
        "France (1st Free French Division, 27th Alpine Division)",
        "United States",
      ]),
      f("axis", "Germany and the Italian Social Republic", "axis", [
        "Germany",
        "Italian Social Republic",
      ]),
      f("italian-partisans", "Italian partisans", "resistance", [
        "Alpine partisan brigades",
      ]),
    ],
    enemies: [
      ["allies", "axis"],
      ["italian-partisans", "axis"],
    ],
    wikipedia: W("Second_Battle_of_the_Alps"),
  }),

  /* ===================================================== Pacific-Asian */
  rec({
    id: "pacific-war",
    name: "Pacific War",
    headings: [PAC],
    kind: "operational",
    start: "1941-12-07",
    end: "1945-09-02",
    datesNote:
      "The list gives no dates. Wikipedia infobox only: 7 December 1941 (Pearl Harbor; 8 December west of the date line) – 2 September 1945, the surrender in Tokyo Bay.",
    at: at(150, 5),
    region: R(90, 240, -50, 56),
    forces: [
      f("allies", "Allies", "allies", [
        "United States",
        "United Kingdom and the Empire",
        "China",
        "Australia",
        "New Zealand",
        "Netherlands",
        "Philippine Commonwealth",
        "Soviet Union (August 1945)",
      ]),
      f("japan", "Japan", "axis", [
        "Japan",
        "Thailand",
        "Manchukuo and other client states",
      ]),
      f("guerrillas", "Resistance and guerrillas", "resistance", [
        "Filipino guerrillas",
        "Malayan Peoples' Anti-Japanese Army",
      ]),
      civ("Asia and the Pacific"),
    ],
    enemies: [
      ["allies", "japan"],
      ["guerrillas", "japan"],
    ],
    reviews: ["pearl-harbor", "midway"],
    wikipedia: W("Pacific_War"),
  }),
  rec({
    id: "abda-command",
    name: "American-British-Dutch-Australian Command (ABDA)",
    headings: [PAC],
    parent: "pacific-war",
    kind: "command",
    start: "1942-01-15",
    end: "1942-02-25",
    datesNote:
      "The list gives no dates. Wavell took command on 15 January 1942 (secondary sources; the Wikipedia article says only 'early 1942') and left Java on 25 February 1942, which ended the command (Office of Naval Intelligence, Combat Narrative: The Java Sea Campaign, 1943).",
    at: at(107.62, -6.81),
    region: R(90, 150, -25, 25),
    forces: [
      f("allies", "ABDA powers", "allies", [
        "United States",
        "United Kingdom",
        "Netherlands",
        "Australia",
      ]),
      f("japan", "Japan", "axis", ["Japan"]),
    ],
    enemies: [["allies", "japan"]],
    wikipedia: W("American-British-Dutch-Australian_Command"),
  }),
  rec({
    id: "pacific-theater-of-operations",
    name: "Pacific Theater of Operations",
    headings: [PAC],
    parent: "pacific-war",
    kind: "command",
    start: "1942-03-30",
    end: "1945-09-02",
    datesNote:
      "The list gives no dates; its link redirects to 'Asiatic-Pacific theater' (US commands from mid-1942 to 1945). The Joint Chiefs' directive dividing the Pacific into the Pacific Ocean Areas and the South West Pacific Area is dated 30 March 1942 (Morton, Strategy and Command: The First Two Years, US Army in World War II, 1962); the war ended with the surrender of 2 September 1945.",
    at: at(160, 0),
    region: R(100, 240, -50, 56),
    forces: [
      f("allies", "United States and allies", "allies", [
        "United States",
        "Australia",
        "New Zealand",
        "United Kingdom",
        "Netherlands",
      ]),
      f("japan", "Japan", "axis", ["Japan"]),
    ],
    enemies: [["allies", "japan"]],
    wikipedia: W("Pacific_Theater_of_Operations"),
  }),
  rec({
    id: "pacific-ocean-areas",
    name: "Pacific Ocean Areas",
    headings: [PAC],
    parent: "pacific-theater-of-operations",
    kind: "command",
    start: "1942-03-30",
    end: "1945-09-02",
    datesNote:
      "The list gives no dates. Wikipedia unit infobox: 30 March 1942 – 2 September 1945; the directive is dated 30 March 1942 (Morton, Strategy and Command, 1962), and Nimitz formally assumed command on 8 May 1942.",
    at: at(-157.95, 21.35),
    region: R(110, 250, -50, 60),
    forces: [
      f("allies", "United States and allies", "allies", [
        "United States",
        "New Zealand",
        "United Kingdom",
        "Australia",
        "Canada",
      ]),
      f("japan", "Japan", "axis", ["Japan"]),
    ],
    enemies: [["allies", "japan"]],
    wikipedia: W("Pacific_Ocean_Areas"),
  }),
  rec({
    id: "south-west-pacific-area",
    name: "South West Pacific Area",
    headings: [PAC],
    parent: "pacific-theater-of-operations",
    kind: "command",
    start: "1942-03-30",
    end: "1945-09-02",
    datesNote:
      "The list gives no dates. Wikipedia unit infobox: 30 March 1942 – 2 September 1945; the directive is dated 30 March 1942 (Morton, Strategy and Command, 1962), and MacArthur assumed command on 18 April 1942.",
    at: at(153.03, -27.47),
    region: R(90, 165, -45, 25),
    forces: [
      f("allies", "Allies", "allies", [
        "United States",
        "Australia",
        "Netherlands",
        "Philippine Commonwealth",
        "New Zealand",
      ]),
      f("japan", "Japan", "axis", ["Japan"]),
    ],
    enemies: [["allies", "japan"]],
    wikipedia: W("South_West_Pacific_Area"),
  }),
  rec({
    id: "south-east-asian-theatre",
    name: "South-East Asian Theatre",
    headings: [PAC],
    parent: "pacific-war",
    kind: "operational",
    start: "1941-12-08",
    end: "1945-09-02",
    datesNote:
      "The list gives no dates. Wikipedia infobox only: 8 December 1941 – 2 September 1945 (the box's own age calculation uses 9 September).",
    at: at(100, 15),
    region: R(70, 130, -11, 30),
    forces: [
      f("allies", "Allies", "allies", [
        "United Kingdom and the Empire (India, Burma, Malaya, Australia and others)",
        "United States",
        "China",
        "Netherlands",
        "Nepal",
      ]),
      f("japan", "Japan and allies", "axis", [
        "Japan",
        "Thailand",
        "Azad Hind",
        "State of Burma",
      ]),
      f("resistance", "Resistance", "resistance", [
        "Malayan Peoples' Anti-Japanese Army",
        "Anti-Fascist Organisation (Burma, 1945)",
      ]),
      civ("South-East Asia"),
    ],
    enemies: [
      ["allies", "japan"],
      ["resistance", "japan"],
    ],
    wikipedia: W("South-East_Asian_Theatre_of_World_War_II"),
  }),
  rec({
    id: "burma-campaign",
    name: "Burma campaign",
    headings: [PAC],
    parent: "south-east-asian-theatre",
    kind: "operational",
    start: "1941-12-14",
    end: "1945-09-13",
    datesNote:
      "The list gives no dates. Wikipedia infobox: 14 December 1941 – 13 September 1945. The US Army's campaigns cover parts of it, among them India–Burma (2 April 1942 – 28 January 1945) and Central Burma (29 January – 15 July 1945) (US Army Center of Military History campaign list).",
    at: at(96.0, 21.0),
    region: R(88, 102, 9, 29),
    forces: [
      f("allies", "Allies", "allies", [
        "United Kingdom",
        "India",
        "East and West African divisions",
        "China",
        "United States",
      ]),
      f("japan", "Japan and allies", "axis", [
        "Japan",
        "Thailand",
        "Azad Hind (Indian National Army)",
        "Burma National Army (until March 1945)",
      ]),
      f("resistance", "Burmese resistance and levies", "resistance", [
        "Kachin and Karen levies",
        "Anti-Fascist Organisation (from March 1945)",
      ]),
      civ("Burma and India"),
    ],
    enemies: [
      ["allies", "japan"],
      ["resistance", "japan"],
    ],
    wikipedia: W("Burma_Campaign"),
  }),
  rec({
    id: "china-burma-india-theater",
    name: "China Burma India Theater",
    headings: [PAC],
    parent: "south-east-asian-theatre",
    kind: "command",
    start: "1942-03",
    end: "1944-10-24",
    datesNote:
      "The list gives no dates; Wikipedia gives 1942–1945, with the theater split in October 1944. Here: from Stilwell's arrival in China in March 1942 to the split into the India–Burma and China theaters on 24 October 1944, as in Romanus and Sunderland's official histories (Stilwell's Mission to China, 1953; Time Runs Out in CBI, 1959).",
    at: at(106.55, 29.56),
    region: R(70, 122, 8, 40),
    forces: [
      f("allies", "United States, China and Britain", "allies", [
        "United States",
        "China",
        "United Kingdom",
        "India",
      ]),
      f("japan", "Japan", "axis", ["Japan"]),
    ],
    enemies: [["allies", "japan"]],
    wikipedia: W("China_Burma_India_Theater_of_World_War_II"),
  }),
  rec({
    id: "japan-campaign",
    name: "Japan",
    headings: [PAC],
    parent: "pacific-war",
    kind: "air",
    start: "1942-04-18",
    end: "1945-09-02",
    datesNote:
      "The list gives no dates. Wikipedia 'Japan campaign' infobox: 18 April 1942 (the Doolittle Raid) – 2 September 1945; the US Army's 'Air Offensive, Japan' campaign runs 17 April 1942 – 2 September 1945 (US Army Center of Military History).",
    at: at(139.7, 35.7),
    region: R(122, 150, 24, 46),
    forces: [
      f("allies", "Allies", "allies", [
        "United States",
        "United Kingdom",
        "Canada",
        "New Zealand",
        "Australia",
        "Soviet Union (August 1945)",
      ]),
      f("japan", "Japan", "axis", ["Japan"]),
      civ("Japan"),
    ],
    enemies: [["allies", "japan"]],
    wikipedia: W("Japan_campaign"),
  }),
  rec({
    id: "volcano-ryukyu",
    name: "Volcano and Ryukyu Islands campaign",
    headings: [PAC],
    parent: "japan-campaign",
    kind: "operational",
    start: "1945-02-19",
    end: "1945-06-21",
    datesNote:
      "The list gives no dates. Wikipedia infobox: 19 February (the Iwo Jima landings) – 21 June 1945 (the end of organised resistance on Okinawa). The official histories give Iwo Jima 19 February – 26 March 1945 (Bartley, Iwo Jima: Amphibious Epic, USMC, 1954) and the US Army's Ryukyus campaign 26 March – 2 July 1945.",
    at: at(127.75, 26.5),
    region: R(122, 145, 22, 31),
    forces: [
      f("allies", "United States and Britain", "allies", [
        "United States",
        "United Kingdom (British Pacific Fleet)",
      ]),
      f("japan", "Japan", "axis", ["Japan"]),
      civ("Okinawa and Iwo Jima"),
    ],
    enemies: [["allies", "japan"]],
    reviews: ["iwo-jima", "okinawa"],
    wikipedia: W("Volcano_and_Ryukyu_Islands_campaign"),
  }),
  rec({
    id: "soviet-japanese-war",
    name: "Soviet–Japanese War",
    headings: [PAC],
    kind: "operational",
    start: "1945-08-08",
    end: "1945-09-02",
    datesNote:
      "The list gives only 1945. Wikipedia infobox: 8 August – 2 September 1945; war was declared on 8 August (Moscow time) and the attack began on 9 August local time (Glantz, August Storm: The Soviet 1945 Strategic Offensive in Manchuria, Leavenworth Papers 7, 1983).",
    at: at(127, 45),
    region: R(110, 157, 35, 56),
    forces: [
      f("soviet-union", "Soviet Union and Mongolia", "allies", [
        "Soviet Union",
        "Mongolia",
      ]),
      f("japan", "Japan and its client states", "axis", [
        "Japan",
        "Manchukuo",
        "Mengjiang",
      ]),
      civ("Manchuria, Korea, Sakhalin and the Kurils"),
    ],
    enemies: [["soviet-union", "japan"]],
    wikipedia: W("Soviet-Japanese_War"),
  }),
  rec({
    id: "soviet-invasion-of-manchuria",
    name: "Soviet invasion of Manchuria",
    headings: [PAC],
    parent: "soviet-japanese-war",
    kind: "operational",
    start: "1945-08-08",
    end: "1945-09-02",
    datesNote:
      "The list gives only 1945. Wikipedia infobox: 8 August – 2 September 1945; the offensive opened on 9 August local time (Glantz, August Storm, Leavenworth Papers 7, 1983).",
    at: at(125.3, 43.9),
    region: R(110, 136, 38, 54),
    forces: [
      f("soviet-union", "Soviet Union and Mongolia", "allies", [
        "Soviet Union",
        "Mongolian People's Republic",
      ]),
      f("japan", "Japan and its client states", "axis", [
        "Japan (Kwantung Army)",
        "Manchukuo",
        "Mengjiang",
      ]),
      civ("Manchuria"),
    ],
    enemies: [["soviet-union", "japan"]],
    wikipedia: W("Soviet_invasion_of_Manchuria"),
  }),

  /* ===================================================== Other theatres */
  rec({
    id: "americas",
    name: "Americas",
    headings: [OTHER],
    kind: "operational",
    start: "1939-09",
    end: "1945-09",
    datesNote:
      "The list gives no dates. Wikipedia ('American theater of World War II') gives 1939–1945 without days; these months bound it by the war's start and Japan's surrender.",
    at: at(-75, 25),
    region: R(-130, -30, -56, 70),
    forces: [
      f("allies", "Allies", "allies", [
        "United States (from 1941)",
        "Canada",
        "United Kingdom (Newfoundland and the Caribbean)",
        "Brazil",
        "Mexico",
        "other American republics",
      ]),
      f("axis", "Axis", "axis", [
        "Germany (U-boats, raiders, saboteurs)",
        "Italy",
        "Japan",
      ]),
    ],
    enemies: [["allies", "axis"]],
    wikipedia: W("American_Theater_(World_War_II)"),
  }),
  rec({
    id: "australia",
    name: "Australia",
    headings: [OTHER],
    kind: "operational",
    start: "1940",
    end: "1945",
    datesNote:
      "The list gives no dates. Wikipedia ('Attacks on Australia during World War II', no infobox): German raiders and Axis submarines from late 1940 to early 1945. The Australian War Memorial counts 64 raids on Darwin between 19 February 1942 and 12 November 1943.",
    at: at(130.84, -12.46),
    region: R(110, 160, -45, -8),
    forces: [
      f("allies", "Australia and allies", "allies", [
        "Australia",
        "United States",
        "Netherlands (air units at Darwin)",
      ]),
      f("axis", "Japan and Germany", "axis", [
        "Japan",
        "Germany (surface raiders and U-boats)",
      ]),
      civ("Darwin, Sydney and Australian shipping"),
    ],
    enemies: [["allies", "axis"]],
    wikipedia: W("Attacks_on_Australia_during_World_War_II"),
  }),
  rec({
    id: "arctic-and-antarctica",
    name: "Arctic and Antarctica",
    headings: [OTHER],
    kind: "operational",
    start: "1940-04",
    end: "1945",
    datesNote:
      "The list gives no dates and links two articles, 'Greenland in World War II' (from the German occupation of Denmark in April 1940 to 1945) and 'Antarctica during World War II'. Neither has an infobox; these dates bound both.",
    at: at(-40, 72),
    region: R(-75, 25, -78, 83),
    forces: [
      f("allies", "Allies", "allies", [
        "United States",
        "Greenland administration and Sledge Patrol",
        "United Kingdom (Operation Tabarin)",
        "Norway",
      ]),
      f("germany", "Germany", "axis", [
        "Germany (weather stations, the raider Pinguin)",
      ]),
    ],
    enemies: [["allies", "germany"]],
    wikipedia: W("History_of_Greenland_during_World_War_II"),
  }),
  rec({
    id: "west-africa-1940",
    name: "West Africa, 1940 (Dakar and Gabon)",
    headings: [OTHER],
    kind: "operational",
    start: "1940-09-23",
    end: "1940-11-12",
    datesNote:
      "The list gives only 1940 and links 'French West Africa in World War II'. These dates run from the Battle of Dakar (23–25 September 1940) to the end of the Battle of Gabon (12 November 1940).",
    at: at(-17.44, 14.69),
    region: R(-18, 15, -3, 17),
    forces: [
      f("allies", "Britain and Free France", "allies", [
        "United Kingdom",
        "Free France",
        "Australia (HMAS Australia)",
      ]),
      f(
        "vichy",
        "Vichy France",
        "other",
        ["Vichy French West and Equatorial Africa"],
        "ochre",
      ),
    ],
    enemies: [["allies", "vichy"]],
    wikipedia: W("French_West_Africa_in_World_War_II"),
  }),
  rec({
    id: "battle-of-madagascar",
    name: "Battle of Madagascar",
    headings: [OTHER],
    kind: "operational",
    start: "1942-05-05",
    end: "1942-11-06",
    datesNote:
      "The list gives only 1942. Wikipedia infobox: 5 May – 6 November 1942.",
    at: at(49.29, -12.28),
    region: R(42, 51.5, -26, -11.5),
    forces: [
      f("allies", "British Empire", "allies", [
        "United Kingdom",
        "South Africa",
        "Northern and Southern Rhodesia",
        "East African and Indian troops",
      ]),
      f("vichy", "Vichy France", "other", ["Vichy French Madagascar"], "ochre"),
      f("japan", "Japan", "axis", [
        "Japan (midget submarines at Diego Suarez)",
      ]),
    ],
    enemies: [
      ["allies", "vichy"],
      ["allies", "japan"],
    ],
    wikipedia: W("Battle_of_Madagascar"),
  }),

  /* ========================================================= Naval wars */
  rec({
    id: "battle-of-the-atlantic",
    name: "Battle of the Atlantic",
    headings: [NAVAL],
    kind: "naval",
    start: "1939-09-03",
    end: "1945-05-08",
    datesNote:
      "The list gives no dates. Wikipedia infobox only: 3 September 1939 (the sinking of the Athenia) – 8 May 1945.",
    at: at(-35, 45),
    region: R(-80, 20, 0, 72),
    forces: [
      f("allies", "Allies", "allies", [
        "United Kingdom",
        "Canada",
        "United States",
        "Soviet Union",
        "Brazil",
        "Norway",
        "Free France",
        "Poland",
        "Netherlands",
      ]),
      f("axis", "Germany and Italy", "axis", ["Germany", "Italy"]),
      civ("Merchant seamen and passengers"),
    ],
    enemies: [["allies", "axis"]],
    wikipedia: W("Battle_of_the_Atlantic"),
  }),
  rec({
    id: "arctic-convoys",
    name: "Arctic convoys",
    headings: [NAVAL],
    parent: "battle-of-the-atlantic",
    kind: "naval",
    start: "1941-08-21",
    end: "1945-05",
    datesNote:
      "The list gives no dates. Wikipedia: August 1941 – May 1945. The first convoy, Dervish, sailed from Liverpool on 12 August and from Iceland on 21 August 1941 (Royal Navy, 2021). The list names Operation Rösselsprung with it: the German surface sortie against convoy PQ 17, launched and called off on 5 July 1942.",
    at: at(20, 72),
    region: R(-25, 45, 55, 80),
    forces: [
      f("allies", "Allies", "allies", [
        "United Kingdom",
        "Soviet Union",
        "United States",
        "Canada",
        "Norway",
        "Free France",
        "Poland",
      ]),
      f("germany", "Germany", "axis", ["Germany"]),
    ],
    enemies: [["allies", "germany"]],
    wikipedia: W("Arctic_Convoys"),
  }),
  rec({
    id: "battle-of-the-mediterranean",
    name: "Battle of the Mediterranean",
    headings: [NAVAL],
    kind: "naval",
    start: "1940-06-10",
    end: "1945-05-02",
    datesNote:
      "The list gives no dates. Wikipedia infobox only: 10 June 1940 (Italy's declaration of war) – 2 May 1945.",
    at: at(18, 36),
    region: R(-6, 36, 30, 46),
    forces: [
      f("allies", "Allies", "allies", [
        "United Kingdom",
        "United States (from 1942)",
        "Free France",
        "Greece",
        "Yugoslavia",
        "Poland",
        "Netherlands",
        "Australia",
        "Italy (from 1943)",
      ]),
      f("axis", "Axis", "axis", [
        "Italy (to 1943)",
        "Germany",
        "Italian Social Republic",
      ]),
      f("vichy", "Vichy France", "other", ["Vichy French Navy"], "ochre"),
    ],
    enemies: [
      ["allies", "axis"],
      ["allies", "vichy"],
    ],
    wikipedia: W("Battle_of_the_Mediterranean"),
  }),
  rec({
    id: "indian-ocean",
    name: "Indian Ocean",
    headings: [NAVAL],
    kind: "naval",
    start: "1940",
    end: "1945-08-15",
    datesNote:
      "The list gives no dates. Wikipedia ('Indian Ocean in World War II') infobox only: 1940 – 15 August 1945.",
    at: at(75, -5),
    region: R(30, 120, -45, 30),
    forces: [
      f("allies", "Allies", "allies", [
        "United Kingdom and the Empire",
        "South Africa",
        "Australia",
        "Netherlands",
        "Free France",
        "United States",
        "New Zealand",
      ]),
      f("axis", "Axis", "axis", ["Japan", "Germany", "Italy (to 1943)"]),
      f(
        "vichy",
        "Vichy France",
        "other",
        ["Vichy French Madagascar (1942)"],
        "ochre",
      ),
      civ("Ceylon and the coasts of the Indian Ocean"),
    ],
    enemies: [
      ["allies", "axis"],
      ["allies", "vichy"],
    ],
    wikipedia: W("Indian_Ocean_in_World_War_II"),
  }),

  /* =========================================================== Air wars */
  rec({
    id: "strategic-bombing",
    name: "Strategic bombing",
    headings: [AIR],
    kind: "air",
    start: "1939-09-01",
    end: "1945-08-15",
    datesNote:
      "The list gives no dates and the article's infobox has none. Its text runs from the German bombing of Wieluń and Warsaw on 1 September 1939 to the atomic bombings and Japan's surrender in August 1945.",
    at: at(10, 51),
    region: R(-10, 145, 20, 60),
    forces: [
      f("allies", "Allies", "allies", [
        "United Kingdom",
        "United States",
        "Soviet Union",
        "Canada",
        "Australia",
        "New Zealand",
        "Poland (in exile)",
        "China",
      ]),
      f("axis", "Axis", "axis", [
        "Germany",
        "Japan",
        "Italy (to 1943)",
        "Hungary",
        "Romania",
      ]),
      civ("Cities of Europe and Asia"),
    ],
    enemies: [["allies", "axis"]],
    wikipedia: W("Strategic_bombing_during_World_War_II"),
  }),
  rec({
    id: "atomic-bombings",
    name: "Atomic bombings of Hiroshima and Nagasaki",
    headings: [AIR],
    parent: "japan-campaign",
    kind: "air",
    start: "1945-08-06",
    end: "1945-08-09",
    datesNote:
      "The list gives no dates. Hiroshima, 6 August 1945, 08:15 local time; Nagasaki, 9 August 1945, 11:02 local time (Wikipedia infobox; United States Strategic Bombing Survey, The Effects of Atomic Bombs on Hiroshima and Nagasaki, 1946).",
    at: at(132.45, 34.39),
    region: R(128, 147, 12, 36),
    forces: [
      f("united-states", "United States", "allies", [
        "United States (509th Composite Group)",
      ]),
      f("japan", "Japan", "axis", ["Japan"]),
      civ("Hiroshima and Nagasaki"),
    ],
    enemies: [["united-states", "japan"]],
    wikipedia: W("Atomic_bombings_of_Hiroshima_and_Nagasaki"),
  }),

  /* ================================================== Contemporary wars */
  rec({
    id: "chinese-civil-war",
    name: "Chinese Civil War",
    headings: [CONTEMPORARY],
    kind: "operational",
    start: "1927-04-12",
    end: "1950-05-01",
    datesNote:
      "List page dates (the Shanghai massacre to the capture of Hainan). Wikipedia: 1 August 1927 (the Nanchang uprising) – 7 December 1949, in two phases (1927–37 and 1945–49) with the Second United Front against Japan between.",
    at: at(114, 32),
    region: R(97, 123, 18, 46),
    forces: [
      f(
        "kuomintang",
        "Nationalists (Kuomintang)",
        "other",
        ["Republic of China"],
        "ochre",
      ),
      f(
        "communists",
        "Communists",
        "other",
        [
          "Chinese Communist Party (Red Army; People's Liberation Army from 1947)",
        ],
        "violet",
      ),
      civ("China"),
    ],
    enemies: [["kuomintang", "communists"]],
    wikipedia: W("Chinese_Civil_War"),
  }),
  rec({
    id: "winter-war",
    name: "Winter War",
    headings: [CONTEMPORARY],
    kind: "operational",
    start: "1939-11",
    end: "1940-03",
    datesNote:
      "List page dates. The Wikipedia infobox gives 30 November 1939 – 13 March 1940.",
    at: at(29.5, 61.0),
    region: R(20, 35, 59.5, 70),
    forces: [
      f(
        "soviet-union",
        "Soviet Union",
        "other",
        ["Soviet Union", "Finnish Democratic Republic (puppet government)"],
        "violet",
      ),
      f(
        "finland",
        "Finland",
        "other",
        ["Finland", "foreign volunteers"],
        "ochre",
      ),
      civ("Finland"),
    ],
    enemies: [["soviet-union", "finland"]],
    wikipedia: W("Winter_War"),
  }),
  rec({
    id: "franco-thai-war",
    name: "Franco-Thai War",
    headings: [CONTEMPORARY],
    kind: "operational",
    start: "1940-09-01",
    end: "1941-05-09",
    datesNote:
      "List page dates. The Wikipedia infobox gives October 1940 – 28 January 1941 (the ceasefire); 9 May 1941 is the peace treaty signed in Tokyo. The article does not support the list's 1 September 1940 start.",
    at: at(103.5, 13.5),
    region: R(99, 107.5, 9.5, 16),
    forces: [
      f("thailand", "Thailand", "other", ["Thailand"], "violet"),
      f("vichy", "Vichy France", "other", ["French Indochina"], "ochre"),
    ],
    enemies: [["thailand", "vichy"]],
    wikipedia: W("Franco-Thai_War"),
  }),
  rec({
    id: "ecuadorian-peruvian-war",
    name: "Ecuadorian–Peruvian War",
    headings: [CONTEMPORARY],
    kind: "operational",
    start: "1941-07-05",
    end: "1942-01-31",
    datesNote:
      "List page dates. The Wikipedia infobox gives the fighting as 5 July – 2 October 1941; the Rio Protocol was signed on 29 January 1942.",
    at: at(-80.0, -3.5),
    region: R(-81.5, -75, -5.5, -1.5),
    forces: [
      f("peru", "Peru", "other", ["Peru"], "violet"),
      f("ecuador", "Ecuador", "other", ["Ecuador"], "ochre"),
      civ("El Oro province"),
    ],
    enemies: [["peru", "ecuador"]],
    wikipedia: W("Ecuadorian%E2%80%93Peruvian_War"),
  }),
  rec({
    id: "northern-campaign-ira",
    name: "Northern Campaign (IRA)",
    headings: [CONTEMPORARY],
    kind: "operational",
    start: "1942-09-02",
    end: "1944-12",
    at: at(-5.93, 54.6),
    region: R(-8.3, -5.3, 53.9, 55.4),
    forces: [
      f("ira", "Irish Republican Army", "other", ["IRA"], "violet"),
      f(
        "united-kingdom",
        "United Kingdom",
        "other",
        ["Northern Ireland (Royal Ulster Constabulary)"],
        "ochre",
      ),
      f("ireland", "Ireland", "neutral", ["Garda Síochána"]),
    ],
    enemies: [
      ["ira", "united-kingdom"],
      ["ira", "ireland"],
    ],
    wikipedia: W("Northern_Campaign_(Irish_Republican_Army)"),
  }),
  rec({
    id: "afghan-tribal-revolts",
    name: "Afghan tribal revolts of 1944–1947",
    headings: [CONTEMPORARY],
    kind: "operational",
    start: "1944-02",
    end: "1947-01-11",
    at: at(69.9, 33.3),
    region: R(68, 72, 32.5, 35.5),
    forces: [
      f(
        "afghanistan",
        "Kingdom of Afghanistan",
        "other",
        [
          "Afghan Army",
          "Nuristani and Shinwari tribesmen",
          "British India (aircraft, 1944)",
        ],
        "ochre",
      ),
      f(
        "tribes",
        "Rebel tribes",
        "other",
        ["Zadran", "Safi", "Mangal"],
        "violet",
      ),
    ],
    enemies: [["afghanistan", "tribes"]],
    wikipedia: W("Afghan_tribal_revolts_of_1944%E2%80%931947"),
  }),
  rec({
    id: "greek-civil-war",
    name: "Greek Civil War",
    headings: [CONTEMPORARY],
    kind: "operational",
    start: "1944-12-03",
    end: "1949-10-16",
    datesNote:
      "List page dates, from the Dekemvriana in Athens (3 December 1944 – 11 January 1945). The Wikipedia infobox gives the civil war proper as 31 March 1946 – 30 August 1949; 16 October 1949 appears only in its age calculation.",
    at: at(21.5, 39.8),
    region: R(19.3, 27, 36, 42),
    forces: [
      f(
        "government",
        "Greek government",
        "other",
        [
          "Kingdom of Greece",
          "United Kingdom (1944–47)",
          "United States (1947–49)",
        ],
        "ochre",
      ),
      f("elas", "EAM-ELAS", "other", [
        "Greek People's Liberation Army (December 1944)",
      ], "violet"),
      f(
        "dse",
        "Democratic Army of Greece",
        "other",
        [
          "Communist Party of Greece",
          "supported by Yugoslavia, Albania and Bulgaria",
        ],
        "violet",
      ),
      civ("Greece"),
    ],
    enemies: [
      ["elas", "government"],
      ["dse", "government"],
    ],
    wikipedia: W("Greek_Civil_War"),
  }),
];

const BY_ID = new Map(CATALOGUE.map((r) => [r.id, r]));

export function recordById(id: string): RecordMeta | undefined {
  return BY_ID.get(id);
}

/** Records whose parent is `id`, in list order. */
export function childrenOf(id: string): RecordMeta[] {
  return CATALOGUE.filter((r) => r.parent === id);
}

/** The record a battle review belongs to. */
export function recordForReview(reviewId: string): RecordMeta | undefined {
  return CATALOGUE.find((r) => r.reviews?.includes(reviewId));
}

const HEADING_NAME: Record<string, string> = {
  "prewar/Asia": "Asia",
  "prewar/Europe and Africa": "Europe and Africa",
  "war/European Theatre/Invasion of Poland": "Invasion of Poland",
  "war/European Theatre/Nordic Front": "Nordic Front",
  "war/European Theatre/Western Front": "Western Front",
  "war/European Theatre/Eastern Front": "Eastern Front",
  "war/Mediterranean and Middle East": "Mediterranean and Middle East",
  "war/Pacific-Asian": "Pacific and Asia",
  "war/Other theatres": "Other theatres",
  "war/Naval wars": "War at sea",
  "war/Air wars": "War in the air",
  contemporary: "Contemporary wars"
};

/** A heading's name as the site shows it, and the group it sits in (the European theatre's fronts). */
export function headingLabel(h: readonly string[]): { name: string; group?: string } {
  const name = HEADING_NAME[h.join("/")] ?? h[h.length - 1];
  return h[1] === "European Theatre" ? { name, group: "European theatre" } : { name };
}

/** Records under a heading, in list order. */
export function recordsUnder(h: readonly string[]): RecordMeta[] {
  const key = h.join("/");
  return CATALOGUE.filter((r) => r.headings.some((x) => x.join("/") === key));
}
