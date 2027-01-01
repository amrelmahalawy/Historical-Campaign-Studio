/*
  World War II in Yugoslavia, April 1941 – May 1945 (spec §11,
  "Operational"; plan Task 8i1).

  Ground: the whole country is drawn as Axis-held from the partition of April
  1941 (CMH Pub 104-18, Map 3: German, Italian, Hungarian and Bulgarian
  zones and the Independent State of Croatia, all one force here). The sources
  read map no Partisan or Chetnik territory before mid-August 1944, so until
  then the resistance is shown as zones (drawn by hand round the places the
  sources name: approximate) with their operations as dated markers, not as
  ground. In mid-August 1944 the Partisan and Chetnik areas are CMH Map 6's
  (a German estimate), holes in the Axis ground. On 2 November 1944 the line
  is Ziemke's (p. 378); the Map 6 Partisan areas west of it are kept, their
  November extent not being in the sources read. Arrows are schematic.

  The killings of civilians (the hostage shootings, the camps, the reprisals)
  are stated in the phase texts with their dates and sources; nothing is
  animated.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { YUGOSLAVIA_1941, YU_LAND } from "./geo/i1-yugoslavia";
import { YW_AXIS_2_NOV_1944, YW_CHETNIK_AREAS_1944, YW_LIBERATED_2_NOV_1944, YW_PARTISAN_AREAS_1944 } from "./geo/world-war-ii-in-yugoslavia";

const CMH = "German Antiguerrilla Operations in the Balkans (1941–1944), CMH Pub 104-18 (1954)";
const ZIEMKE = "Ziemke, Stalingrad to Berlin (CMH 1968)";
const WIKI = "Wikipedia, 'World War II in Yugoslavia'";
const PARTITION = `${CMH}, Map 3 (the partition of Yugoslavia): the whole country held by Germany, Italy, Hungary, Bulgaria and the Independent State of Croatia`;
const [NW, WB, EB, MN] = YW_PARTISAN_AREAS_1944;

const data: OperationalData = {
  bbox: { lon0: 13, lon1: 23.1, lat0: 40.8, lat1: 46.9 },
  land: YU_LAND,
  rivers: [],
  labels: [
    { text: "Adriatic Sea", at: [15.6, 42.9], kind: "sea" },
    { text: "CROATIA", at: [16.3, 45.3], kind: "region" },
    { text: "SERBIA", at: [21.0, 44.0], kind: "region" },
    { text: "Bosnia", at: [17.6, 44.3], kind: "region" },
    { text: "Montenegro", at: [19.2, 42.75], kind: "region" },
    { text: "Macedonia", at: [21.6, 41.6], kind: "region" },
    { text: "HUNGARY", at: [18.5, 46.6], kind: "country" },
    { text: "ROMANIA", at: [22.4, 45.6], kind: "country" },
    { text: "BULGARIA", at: [22.8, 42.4], kind: "country" },
    { text: "ITALY", at: [13.5, 45.95], kind: "country" },
  ],
  cities: [
    { name: "Belgrade", at: [20.46, 44.82], capital: true },
    { name: "Zagreb", at: [15.98, 45.81] },
    { name: "Ljubljana", at: [14.51, 46.05] },
    { name: "Sarajevo", at: [18.41, 43.86] },
    { name: "Split", at: [16.44, 43.51] },
    { name: "Užice", at: [19.85, 43.86] },
    { name: "Kragujevac", at: [20.92, 44.01] },
    { name: "Kraljevo", at: [20.69, 43.72] },
    { name: "Niš", at: [21.9, 43.32] },
    { name: "Skopje", at: [21.43, 42.0] },
    { name: "Drvar", at: [16.38, 44.37] },
    { name: "Bihać", at: [15.87, 44.82] },
    { name: "Mostar", at: [17.81, 43.34] },
    { name: "Cetinje", at: [18.92, 42.39] },
    { name: "Vukovar", at: [19.0, 45.35] },
    { name: "Vis", at: [16.18, 43.05] },
  ],
  phases: [
    {
      date: "1941-04-18",
      source: PARTITION,
      front: { axis: [YUGOSLAVIA_1941] },
      moves: [],
      battles: [
        { name: "Armistice", at: [20.46, 44.82], date: "1941-04-17", to: "1941-04-18", kind: "surrender", ref: "invasion-of-yugoslavia", text: "The Yugoslav Army's armistice took effect on 18 April; the country was partitioned among Germany, Italy, Hungary and Bulgaria, with an Independent State of Croatia.", source: `The German Campaigns in the Balkans, DA Pam 20-260, p. 64; ${CMH}, ch. 4 and Map 3` },
      ],
    },
    {
      date: "1941-07-13",
      source: `${PARTITION}. Resistance zones only (see the zones)`,
      front: { axis: [YUGOSLAVIA_1941] },
      moves: [],
      battles: [
        { name: "Montenegro rises", at: [19.0, 42.6], date: "1941-07-13", text: "The Montenegrins swarmed down in well-coordinated attacks on the Italian garrisons scattered through their mountains: the most important guerrilla operation of 1941.", source: `${CMH}, ch. 5` },
      ],
    },
    {
      date: "1941-10",
      source: `${PARTITION}. Resistance zones only`,
      front: { axis: [YUGOSLAVIA_1941] },
      moves: [{ force: "axis", formation: "General Boehme's offensive in western Serbia", path: [[20.5, 44.6], [20.15, 44.2], [19.9, 43.95]] }],
      battles: [
        { name: "Western Serbia", at: [19.85, 43.86], date: "1941-09-16", to: "1941-12", text: "Ordered by Hitler's directive of 16 September to suppress the revolt, General Boehme's offensives quelled the open rising in western Serbia by mid-December; the guerrillas were not annihilated and many fled into the mountains.", source: `${CMH}, ch. 5` },
      ],
    },
    {
      date: "1943-02-18",
      source: `${PARTITION}. Resistance zones only`,
      front: { axis: [YUGOSLAVIA_1941] },
      moves: [
        { force: "axis", formation: "Operation WEISS", path: [[15.95, 45.1], [16.4, 44.65], [16.85, 44.3]] },
        { force: "partisans", formation: "Partisans break out south-east (the Neretva)", path: [[17.2, 43.95], [17.75, 43.55], [18.3, 43.25]] },
      ],
      battles: [
        { name: "Operation WEISS (the Neretva)", at: [16.9, 44.2], date: "1943-01", to: "1943-03", text: "German and Italian forces struck the Partisans west and north-west of Sarajevo. WEISS I, ended on 18 February, cost the Partisans more than 8,500 casualties and 2,010 prisoners; in WEISS II, to mid-March, large numbers broke through the Italian line into Herzegovina, Montenegro and eastern Bosnia.", source: `${CMH}, ch. 7; the name of the battle from ${WIKI}` },
      ],
    },
    {
      date: "1943-05",
      source: `${PARTITION}. Resistance zones only`,
      front: { axis: [YUGOSLAVIA_1941] },
      moves: [{ force: "partisans", formation: "Partisans break out over the Sutjeska", path: [[18.75, 43.2], [18.65, 43.45], [18.45, 43.75]] }],
      battles: [
        { name: "Operation SCHWARZ (the Sutjeska)", at: [18.7, 43.35], date: "1943-05", to: "1943-06", text: "The Germans struck in Herzegovina and Montenegro, capturing the Chetnik commander in Montenegro, Major Djurisic, with 4,000 men and driving Mihailović back into Serbia; the Partisans, encircled in south-eastern Bosnia and northern Montenegro, broke out.", source: `${CMH}, ch. 7; ${WIKI}` },
      ],
    },
    {
      date: "1943-09-08",
      source: `${PARTITION}. Resistance zones only`,
      front: { axis: [YUGOSLAVIA_1941] },
      moves: [],
      battles: [
        { name: "Italy capitulates", at: [16.44, 43.51], date: "1943-09-08", to: "1943-09", kind: "surrender", text: "The capitulation of Italy caught both Italian and German commanders by surprise. Partisans disarmed Italian troops and took Split, with enormous stocks of food, clothing, fuel and ammunition; forced to evacuate it, they removed much of the stores before the Germans arrived.", source: `${CMH}, ch. 8` },
      ],
    },
    {
      date: "1944-05-25",
      source: `${PARTITION}. Resistance zones only`,
      front: { axis: [YUGOSLAVIA_1941] },
      moves: [
        { force: "axis", formation: "ROESSELSPRUNG: SS parachute battalion and Second Panzer Army on Drvar", path: [[16.0, 44.8], [16.3, 44.48], [16.37, 44.39]] },
        { force: "partisans", formation: "Tito to Vis", path: [[16.38, 44.37], [16.3, 43.7], [16.18, 43.1]] },
      ],
      battles: [
        { name: "Drvar (ROESSELSPRUNG)", at: [16.38, 44.37], date: "1944-05-25", kind: "air", text: "An airborne and ground attack on the Partisans' main stronghold. Tito escaped, but the Partisan headquarters was captured and the 1st and 6th Partisan Divisions suffered 6,000 casualties; Tito re-established himself on the island of Vis under British protection.", source: `${CMH}, ch. 10` },
      ],
    },
    {
      date: "1944-08",
      source: `${CMH}, Map 6 ('German estimate of guerrilla strength and dispositions … mid-August 1944'): the Communist- and Chetnik-dominated areas, traced (about 5 km); the Chetnik areas the map draws inside Partisan areas are left out`,
      front: { axis: [YUGOSLAVIA_1941, ...YW_PARTISAN_AREAS_1944, ...YW_CHETNIK_AREAS_1944], partisans: YW_PARTISAN_AREAS_1944, chetniks: YW_CHETNIK_AREAS_1944 },
      moves: [{ force: "partisans", formation: "Partisan divisions toward Macedonia and the Morava", path: [[19.4, 43.15], [20.3, 43.05], [21.1, 42.9]] }],
      battles: [
        { name: "Operation RUEBEZAHL", at: [19.7, 43.1], date: "1944-08-12", text: "The 1st Mountain Division and other German forces held the Partisan divisions moving on Macedonia and drove them back across the Lim; Partisan units that had got east now threatened the roads and railways to Belgrade.", source: `${CMH}, ch. 10` },
      ],
    },
    {
      date: "1944-11-02",
      source: `${ZIEMKE}, p. 378: the Second Panzer Army's front along the Danube from the Hungarian border to Vukovar, across to the mouth of the Drina and up the Drina, with Army Group E holding the Russians at Kraljevo and the Bulgarians east of Skoplje; drawn by hand, approximate, about 15 km. West of it the Partisan areas of Map 6 (${CMH}) are kept, their November extent not being in the sources read`,
      front: { axis: [YW_AXIS_2_NOV_1944, NW, WB, EB, MN], partisans: [YW_LIBERATED_2_NOV_1944, NW, WB, EB, MN] },
      moves: [
        { force: "allies", formation: "Red Army from Romania on Belgrade", path: [[21.8, 45.3], [21.0, 45.0], [20.6, 44.86]] },
        { force: "partisans", formation: "I Partisan Corps on Belgrade", path: [[20.1, 44.25], [20.3, 44.6], [20.42, 44.76]] },
        { force: "allies", formation: "Bulgarian First Army on Niš", path: [[22.85, 43.2], [22.35, 43.3], [22.0, 43.32]] },
      ],
      battles: [
        { name: "Belgrade", at: [20.46, 44.82], date: "1944-10-14", to: "1944-10-20", text: "Russians and Partisans entered Belgrade on the night of 14 October; the city fell to the Russians and the I Partisan Corps on 20 October. Army Group F's headquarters had left for Vukovar on 5 October.", source: `${ZIEMKE}, pp. 375–377; ${CMH}, ch. 10` },
        { name: "Niš", at: [21.9, 43.32], date: "1944-10-15", kind: "occupation", text: "The Bulgarian First Army attacked past Bela Palanka toward Niš; the Germans lost Niš on 15 October.", source: `${ZIEMKE}, pp. 375, 377` },
        { name: "Kraljevo", at: [20.69, 43.72], date: "1944-11-02", text: "Army Group E, withdrawing from Greece, stopped the Russians at Kraljevo, keeping its road north open.", source: `${ZIEMKE}, p. 378` },
      ],
    },
    {
      date: "1945-05-15",
      source: `Yugoslavia freed: the German armies ordered west on 7 May (${ZIEMKE}, p. 497); the last fighting ended at Poljana on 15 May (${WIKI})`,
      front: { partisans: [YUGOSLAVIA_1941] },
      moves: [{ force: "partisans", formation: "Yugoslav Army advances to the north-west", path: [[17.0, 44.9], [15.95, 45.75], [14.6, 46.1]] }],
      battles: [
        { name: "Germans ordered west", at: [15.98, 45.81], date: "1945-05-07", kind: "surrender", text: "At 1.30 a.m. on 7 May Doenitz ordered Schoerner, Rendulic and Loehr to take their fronts as far west as they could, fighting their way through the Russians if they had to; hostilities against the Western Allies were to stop at once.", source: `${ZIEMKE}, p. 497` },
        { name: "Poljana", at: [15.1, 46.5], date: "1945-05-14", to: "1945-05-15", text: "The last battle of the war in Yugoslavia ended at Poljana on 15 May.", source: WIKI },
      ],
    },
  ],
  hqs: [
    { force: "partisans", unit: "Tito", name: "Tito's headquarters, Drvar", label: "Tito", kind: "command_post", at: [16.38, 44.37], from: "1944-05", to: "1944-05-25", source: `${CMH}, ch. 10 (captured in ROESSELSPRUNG on 25 May)` },
    { force: "partisans", unit: "Tito", name: "Tito's headquarters on the island of Vis", label: "Tito (Vis)", kind: "command_post", at: [16.15, 43.07], from: "1944-06", to: "1944-08", source: `${CMH}, ch. 10 and Map 6 (mid-August 1944)` },
    { force: "chetniks", name: "Mihailović's headquarters south-west of Belgrade", label: "Mihailović", kind: "command_post", at: [19.68, 44.25], from: "1944-08", to: "1944-08", source: `${CMH}, Map 6 (mid-August 1944; position read off the map, approximate)` },
    { force: "axis", name: "Second Panzer Army, Kragujevac", label: "2nd Pz Army", at: [20.92, 44.01], from: "1943-08", to: "1944-09", source: `${CMH}, chs. 8–10 (arrived from Russia in August 1943 and set up at Kragujevac; withdrew into western Croatia in the autumn of 1944: the last month is inferred)` },
    { force: "axis", unit: "Army Group F", name: "Army Group F (von Weichs), Belgrade", label: "HG F", at: [20.46, 44.82], from: "1944-01", to: "1944-10-04", source: `${CMH}, ch. 10; ${ZIEMKE}, p. 375 (moved to Vukovar on 5 October). The first month is that of the chapter, not a sourced arrival` },
    { force: "axis", unit: "Army Group F", name: "Army Group F (von Weichs), Vukovar", label: "HG F", at: [19.0, 45.35], from: "1944-10-05", to: "1944-11", source: `${ZIEMKE}, p. 375 (from 5 October; the end is inferred)` },
  ],
  bases: [
    { force: "allies", kind: "port", name: "Vis", label: "Vis (British)", at: [16.2, 43.03], from: "1944-06", to: "1945-05", source: `${CMH}, ch. 10 (Tito on Vis under British protection); the end is inferred` },
  ],
  partisans: [
    { force: "partisans", name: "Montenegro rising", region: [[18.6, 43.3], [19.5, 43.2], [20.0, 42.8], [19.6, 42.3], [18.9, 42.2], [18.5, 42.6]], from: "1941-07-13", to: "1941-12", source: `${CMH}, ch. 5; outline drawn by hand round Montenegro, approximate`, actions: [] },
    {
      force: "partisans",
      name: "Western Serbia (the Užice rising)",
      region: [[19.3, 44.5], [20.6, 44.5], [20.8, 43.9], [20.4, 43.5], [19.5, 43.5], [19.2, 43.9]],
      from: "1941-07",
      to: "1941-12",
      source: `${CMH}, ch. 5 (the revolt in western Serbia, quelled by mid-December; Tito and Mihailović met at Užice in 1941, ch. 6); the 'Republic of Užice' from ${WIKI}; outline drawn by hand, approximate`,
      actions: [
        { date: "1941-07", to: "1941-08", at: [20.2, 44.0], kind: "rail", name: "Sabotage in Serbia", text: "With the German combat troops gone to Russia, road and rail bridges were blown, lines cut, trains derailed and convoys attacked through July and August.", source: `${CMH}, ch. 5` },
      ],
    },
    { force: "chetniks", name: "Mihailović's Chetniks in Serbia", region: [[19.4, 44.6], [20.7, 44.6], [21.0, 43.9], [20.6, 43.5], [19.6, 43.6], [19.3, 44.0]], from: "1941-06", to: "1944-09", source: `${CMH}, ch. 5 (Mihailović named commander of the resistance in the early summer of 1941; his operations kept to small actions and sabotage) and Map 6; outline drawn by hand, approximate`, actions: [] },
    { force: "partisans", name: "Slovenia", region: [[14.2, 46.05], [15.25, 46.05], [15.35, 45.6], [14.7, 45.45], [14.2, 45.7]], from: "1942-07", to: "1944-07", source: `${CMH}, ch. 5 (General Robotti's drive against the Partisans in Slovenia, July 1942); outline drawn by hand, approximate`, actions: [] },
    { force: "partisans", name: "Western Bosnia", region: [[15.7, 45.0], [17.3, 44.85], [17.5, 44.3], [16.9, 43.85], [16.1, 43.95], [15.6, 44.5]], from: "1943-01", to: "1944-07", source: `${CMH}, chs. 7 and 10 (WEISS west and north-west of Sarajevo; 'the center of the Partisan movement, in the Knin-Jajce-Bihac-Banja Luka area'); outline drawn by hand, approximate`, actions: [] },
    {
      force: "partisans",
      name: "Southern Serbia and the approaches to Macedonia",
      region: [[21.1, 43.45], [22.3, 43.35], [22.3, 42.6], [21.75, 41.9], [21.15, 41.95], [21.0, 42.7]],
      from: "1944-07",
      to: "1944-09",
      source: `${CMH}, ch. 10 and Map 6; outline drawn by hand, approximate`,
      actions: [
        { date: "1944-08-02", at: [21.45, 42.12], kind: "road", name: "Highway north of Skoplje", text: "A strong Partisan force seized a stretch of the highway north of Skoplje; a German task force drove it off after heavy fighting (Operation ROESLEIN).", source: `${CMH}, ch. 10` },
      ],
    },
  ],
};

const scene: Scene = {
  id: "world-war-ii-in-yugoslavia",
  kind: "operational",
  forces: recordById("world-war-ii-in-yugoslavia")!.forces,
  sources: [
    { title: "German Antiguerrilla Operations in the Balkans (1941–1944), CMH Pub 104-18", author: "US Department of the Army", year: 1954, kind: "official", page: "chs. 4–10, Maps 3 and 6 (the copy read on HyperWar has no page numbers)", url: "https://www.ibiblio.org/hyperwar/ETO/East/Balkans/AG-Balkans.html" },
    { title: "Stalingrad to Berlin: The German Defeat in the East", author: "Earl F. Ziemke (CMH)", year: 1968, kind: "official", page: "pp. 375–378, 497; read on archive.org", url: "https://archive.org/details/StalingradToBerlinTheGermanDefeatInTheEast" },
    { title: "World War II in Yugoslavia", kind: "web", url: "https://en.wikipedia.org/wiki/World_War_II_in_Yugoslavia" },
  ],
  summary:
    "After the April war of 1941 Yugoslavia was partitioned: Germany, Italy, Hungary and Bulgaria annexed or occupied parts, a German-sponsored Independent State of Croatia took Croatia and Bosnia, and a Serbian government under Nedić served the Germans (CMH Pub 104-18, ch. 4 and Map 3). Two resistance movements rose against them: Mihailović's Chetniks, loyal to the King's government in exile, and Tito's Communist Partisans, who took the field in August 1941 (ch. 5).",
  outcome:
    "Partisan victory. The Chetniks, avoiding open risings for fear of reprisals, were soon in a fratricidal conflict with the Partisans; the Italians put down the Montenegrin rising only with their aid, and by 1944, facing annihilation at the Partisans' hands, they served the Germans as security troops (CMH Pub 104-18, chs. 5, 10). The Partisans survived the great German and Italian drives of 1941–1944, armed with captured and Allied-supplied weapons, and with the Red Army and, from September 1944, the Bulgarians freed Belgrade on 20 October 1944 (CMH Pub 104-18, chs. 9–10). Yugoslavia's war dead are usually estimated at around one million, about half of them civilians (Wikipedia).",
  aftermath:
    "In May 1945 the German armies and the columns of Croatian, Serb and Slovene troops and civilians retreating with them were driven to the Austrian border; on 15 May the column reached the southern Austrian border near Bleiburg (Wikipedia). Tito's Communist government ruled the new federal Yugoslavia.",
  phases: [
    { date: "1941-04-18", title: "Partition", text: "The armistice takes effect on 18 April. Germany annexes northern Slovenia and occupies Serbia; Italy takes Ljubljana, Dalmatia and Montenegro; Hungary and Bulgaria annex the north and Macedonia; the Ustaša's Independent State of Croatia takes Croatia and Bosnia (CMH Pub 104-18, Map 3). In August 1941 construction begins on the Jasenovac camp complex on the Una and the Sava (Wikipedia)." },
    { date: "1941-07-13", title: "The risings", text: "With the German combat troops gone to Russia, sabotage spreads in Serbia through July and August. On 13 July the Montenegrins rise against the Italian garrisons. Tito takes the field in August; Mihailović's Chetniks keep to small actions, fearing reprisals (CMH Pub 104-18, ch. 5)." },
    { date: "1941-10", title: "The Serbian revolt and the reprisals", text: "Hitler's directive of 16 September orders the revolt in Serbia crushed. Shootings of hostages and burning of villages follow: in mid-October some 1,700 civilians are shot at Kraljevo and 2,778 men and boys at Kragujevac (Wikipedia). General Boehme's offensives quell the open revolt in western Serbia by mid-December; many of the guerrillas escape into the mountains (CMH Pub 104-18, ch. 5). In early 1942 the Jewish women and children of Serbia are confined in the Sajmište camp near Belgrade and murdered in gas vans (Wikipedia)." },
    { date: "1943-02-18", title: "WEISS", text: "German and Italian forces attack the Partisans in western Bosnia; WEISS I ends on 18 February. In WEISS II the Partisans break through the Italian line toward Herzegovina and Montenegro (CMH Pub 104-18, ch. 7). In March, after an attack south of Skoplje, Bulgarian troops shoot 288 people and burn 550 houses (ch. 7)." },
    { date: "1943-05", title: "SCHWARZ", text: "In May and June German forces strike in Herzegovina and Montenegro. The Chetnik commander in Montenegro is captured with 4,000 men and Mihailović flees to Serbia; the Partisans break out of their encirclement over the Sutjeska (CMH Pub 104-18, ch. 7; Wikipedia)." },
    { date: "1943-09-08", title: "Italy capitulates", text: "Italy's capitulation surprises everyone. The Partisans disarm Italian units and seize their stores, briefly holding Split; the Germans take over the Italian zones (CMH Pub 104-18, ch. 8). In reprisal for German prisoners shot near Mostar, von Weichs orders the execution of 220 prisoners from Korčula (ch. 9)." },
    { date: "1944-05-25", title: "Drvar", text: "ROESSELSPRUNG strikes the Partisans' stronghold at Drvar from the air and the ground. Tito escapes and sets up his headquarters on Vis under British protection (CMH Pub 104-18, ch. 10)." },
    { date: "1944-08", title: "The German estimate", text: "In mid-August the Germans map the areas the Partisans and the Chetniks dominate (CMH Pub 104-18, Map 6); Allied supplies now reach the guerrillas by air (ch. 6). In early 1943 they had put the Partisans at 50,000–60,000 and the Chetniks' mobile units at 12,000–15,000 (ch. 7). Partisan divisions push east toward Macedonia and the Morava; on 8 September Bulgaria is at war with Germany (ch. 10)." },
    { date: "1944-11-02", title: "Belgrade", text: "Soviet forces cross from Romania; Russians and Partisans enter Belgrade on the night of 14 October Niš is lost on the 15th and Belgrade falls on the 20th. By 2 November the Germans hold the Danube to Vukovar and the Drina, and Army Group E is withdrawing from Greece through Macedonia and Kosovo (Ziemke, pp. 375–378). The Second Panzer Army withdraws into western Croatia (CMH Pub 104-18, ch. 10)." },
    { date: "1945-05-15", title: "The end", text: "On 7 May Doenitz orders Loehr's Army Group E, with the other armies still in the east, to move west (Ziemke, p. 497). The last battle in Yugoslavia ends at Poljana on 15 May (Wikipedia)." },
  ],
  data,
};

export default scene;
