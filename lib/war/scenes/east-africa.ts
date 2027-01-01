/*
  The East African campaign, 10 June 1940 – 27 November 1941 (spec §11,
  "Operational"; plan Task 8h): Italy's border seizures and conquest of
  British Somaliland in 1940; Platt's advance from Kassala through Keren to
  Asmara and Massawa, Cunningham's from Kenya through Italian Somaliland to
  Harar and Addis Ababa, Gideon Force and the Patriots in Gojjam, Amba
  Alagi, Galla-Sidamo and the fall of Gondar.

  Ground: Italian East Africa and the British territories around it from
  Natural Earth 1:50m countries (today's borders; the Ogaden line was
  undemarcated). The Italian ground after January 1941 is cut by hand
  through the towns Playfair names as taken by each date (vol. I, chapters
  XXI–XXIII, and map 25; vol. II, chapter XVI): approximate, some 30–80 km.
  The Allied ground is the Sudan, Kenya, Uganda, Tanganyika and whatever of
  Italian East Africa is no longer Italian; French Somaliland (Vichy) and
  Arabia are left out. The Italian seizures of Kassala, Gallabat and Moyale
  in July 1940 were posts on the frontier, too small to draw: they are
  marked. The Gondar ring of May–November 1941 is drawn by hand round the
  posts Playfair names (Wolchefit, Gondar, Chilga, Kulkaber, Debra Tabor).
  Battle markers sit on the towns; Tug Argan and Keren on the gaps the
  roads pass through (to some 5 km).
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { EAST_AFRICA_LAND } from "./geo/east-africa";
import * as G from "./geo/h-east-africa-fronts";

const P1 = "Playfair, The Mediterranean and Middle East, vol. I (HMSO 1954)";
const P2 = "Playfair, The Mediterranean and Middle East, vol. II (HMSO 1956)";
const MAP25 = `${P1}, map 25 (The East African campaign, Jan–May 1941, facing p. 391)`;
const WIKI = "Wikipedia, 'East African campaign (World War II)'";
const CUT = (what: string) =>
  `Italian ground: Natural Earth 1:50m countries, cut by hand through the towns ${what} (${P1}; ${MAP25}): approximate, some 30–80 km. Allied ground: the Sudan, Kenya, Uganda, Tanganyika and the rest of Italian East Africa`;

const data: OperationalData = {
  bbox: { lon0: 32, lon1: 52, lat0: -5, lat1: 18 },
  view: { lon0: 32, lon1: 52, lat0: -3, lat1: 18 },
  land: EAST_AFRICA_LAND,
  rivers: [],
  labels: [
    { text: "Red Sea", at: [39.9, 17.2], kind: "sea" },
    { text: "Gulf of Aden", at: [47.5, 12.4], kind: "sea" },
    { text: "Indian Ocean", at: [48.0, 0.5], kind: "sea" },
    { text: "ERITREA", at: [38.4, 16.4], kind: "country" },
    { text: "ETHIOPIA", at: [39.0, 8.0], kind: "country" },
    { text: "ITALIAN SOMALILAND", at: [45.6, 4.4], kind: "country" },
    { text: "BRITISH SOMALILAND", at: [46.0, 9.6], kind: "country" },
    { text: "FRENCH SOMALILAND", at: [42.6, 11.9], kind: "country" },
    { text: "SUDAN", at: [33.6, 13.0], kind: "country" },
    { text: "KENYA", at: [37.8, 0.6], kind: "country" },
    { text: "Galla-Sidamo", at: [37.0, 6.3], kind: "region" },
    { text: "Gojjam", at: [37.3, 10.7], kind: "region" },
    { text: "Ogaden", at: [44.0, 7.2], kind: "region" },
  ],
  cities: [
    { name: "Addis Ababa", at: [38.75, 9.03], capital: true },
    { name: "Asmara", at: [38.93, 15.33] },
    { name: "Massawa", at: [39.45, 15.61] },
    { name: "Keren", at: [38.47, 15.78] },
    { name: "Kassala", at: [36.4, 15.45] },
    { name: "Khartoum", at: [32.53, 15.6] },
    { name: "Gondar", at: [37.47, 12.6] },
    { name: "Dessie", at: [39.63, 11.13] },
    { name: "Debra Markos", at: [37.73, 10.35] },
    { name: "Harar", at: [42.12, 9.31] },
    { name: "Diredawa", at: [41.86, 9.6] },
    { name: "Jimma", at: [36.83, 7.67] },
    { name: "Berbera", at: [45.03, 10.44] },
    { name: "Hargeisa", at: [44.06, 9.56] },
    { name: "Djibouti", at: [43.15, 11.59] },
    { name: "Aden", at: [45.03, 12.8] },
    { name: "Mogadishu", at: [45.34, 2.04] },
    { name: "Kismayu", at: [42.54, -0.36] },
    { name: "Nairobi", at: [36.82, -1.29] },
    { name: "Neghelli", at: [39.58, 5.33] },
  ],
  phases: [
    {
      date: "1940-06-10",
      source: "Italian East Africa (Eritrea, Ethiopia, Italian Somaliland) and the British territories on 10 June 1940: Natural Earth 1:50m countries (today's borders)",
      front: { italy: [G.ITALIAN_EAST_AFRICA[0]], allies: [G.REGION[0], G.ITALIAN_EAST_AFRICA[0]] },
      moves: [],
      battles: [],
    },
    {
      date: "1940-08-03",
      source: "As on 10 June: the posts the Italians took on the Sudan and Kenya frontiers in July were too small to draw and are marked",
      front: { italy: [G.ITALIAN_EAST_AFRICA[0]], allies: [G.REGION[0], G.ITALIAN_EAST_AFRICA[0]] },
      moves: [
        { force: "italy", formation: "General De Simone's columns from Hargeisa to the Tug Argan gap", path: [[43.4, 9.3], [44.06, 9.56], [44.4, 9.8], [44.55, 9.92]] },
        { force: "italy", formation: "The Zeila column along the coast", path: [[42.9, 10.7], [43.25, 10.9], [43.47, 11.35]] },
      ],
      battles: [
        { name: "Kassala", at: [36.4, 15.45], date: "1940-07-04", kind: "occupation", text: "Three Italian columns advance on Kassala from the east and along both sides of the Gash; the Sudan Defence Force's companies fall back and reassemble at Butana Bridge.", source: `${P1}, p. 170` },
        { name: "Gallabat", at: [36.13, 12.97], date: "1940-07-04", kind: "occupation", text: "An Italian colonial battalion and a band of irregulars drive the platoon of the Eastern Arab Corps from Gallabat.", source: `${P1}, p. 170` },
        { name: "Moyale", at: [39.05, 3.52], date: "1940-07-10", to: "1940-07-13", text: "After three days of intermittent fighting against some four battalions, the company of the 1st King's African Rifles is withdrawn from Moyale.", source: `${P1}, pp. 180–181` },
        { name: "Tug Argan", at: [44.55, 9.93], date: "1940-08-11", to: "1940-08-15", text: "Four days' fighting for the gap where the Hargeisa road crosses the Assa hills; Observation Hill falls late on the 15th and General Wilson orders the evacuation.", source: `${P1}, pp. 175–177 and map 11` },
        { name: "Berbera entered", at: [45.03, 10.44], date: "1940-08-19", kind: "occupation", text: "The embarkation is complete by 2 p.m. on the 18th; the Italians resume their advance on the 19th and enter Berbera that evening.", source: `${P1}, p. 177` },
        { name: "Gallabat", at: [36.13, 12.97], date: "1940-11-06", text: "The 10th Indian Infantry Brigade takes Gallabat fort early on 6 November; mines and boulders put most of its tanks out of action and the attack on Metemma is put off.", source: `${P1}, p. 398` },
      ],
    },
    {
      date: "1941-01-19",
      source: "Italian East Africa with British Somaliland: Natural Earth 1:50m countries (today's borders); Kassala, found abandoned on 18 January, was a frontier post too small to draw",
      front: { italy: G.WITH_SOMALILAND, allies: [G.REGION[0], G.WITH_SOMALILAND[0]] },
      moves: [
        { force: "allies", formation: "Gazelle Force and the 4th and 5th Indian Divisions from Kassala towards Keru and Agordat", path: [[36.4, 15.45], [36.9, 15.5], [37.4, 15.6], [37.88, 15.55]] },
        { force: "allies", formation: "The 1st South African Division across the frontier to Gorai and Hobok (31 January)", path: [[37.3, 3.0], [37.5, 3.6], [37.8, 4.1]] },
      ],
      battles: [
        { name: "Kassala reoccupied", at: [36.4, 15.45], date: "1941-01-18", kind: "occupation", text: "The enemy is found to have withdrawn from Kassala on 18 January; the pursuit begins next day.", source: `${P1}, p. 400` },
        { name: "Keru", at: [37.08, 15.65], date: "1941-01-21", to: "1941-01-23", text: "A strong rearguard of the 41st Colonial Brigade checks Gazelle Force at Keru; the 10th Indian Infantry Brigade is sent to cut its retreat.", source: `${P1}, p. 400` },
      ],
    },
    {
      date: "1941-02-25",
      source: CUT("taken by 25 February 1941: Agordat and Barentu in Eritrea, the Juba crossings, Kismayu, Jelib and Mogadishu"),
      front: { italy: G.ITALY_F41, allies: [G.REGION[0], ...G.ITALY_F41] },
      moves: [
        { force: "allies", formation: "The 11th and 12th African Divisions over the Juba to Jelib", path: [[41.6, -0.9], [42.2, -0.3], [42.6, 0.2], [42.79, 0.49]] },
        { force: "allies", formation: "The 23rd Nigerian Brigade from Jelib to Mogadishu", path: [[42.79, 0.49], [43.6, 1.0], [44.5, 1.6], [45.2, 1.95]] },
        { force: "allies", formation: "Gazelle Force to the foot of the Keren hills", path: [[37.88, 15.55], [38.1, 15.65], [38.38, 15.74]] },
      ],
      battles: [
        { name: "Keren", at: [38.45, 15.75], date: "1941-02-03", to: "1941-03-27", text: "From 2 February the leading troops are at the foot of the wall of hills that shuts off Keren; the fight for it lasts until 27 March.", source: `${P1}, pp. 396, 432` },
        { name: "Kismayu", at: [42.54, -0.36], date: "1941-02-14", kind: "occupation", text: "The 22nd East African Brigade, sent on from Afmadu, occupies Kismayu by the evening of 14 February, six days ahead of the planned date.", source: `${P1}, p. 413` },
        { name: "Jelib", at: [42.79, 0.49], date: "1941-02-22", text: "Converging attacks from the Mabungo crossing and from the south take Jelib; the Italian forces on the Juba disintegrate.", source: `${P1}, p. 414` },
        { name: "Mogadishu", at: [45.34, 2.04], date: "1941-02-25", kind: "occupation", text: "The 23rd Nigerian Brigade reaches Mogadishu unopposed on the 25th.", source: `${P1}, p. 416` },
      ],
    },
    {
      date: "1941-03-27",
      source: CUT("taken by 27 March 1941: Keren, Berbera, Jijiga, Harar, Neghelli, Mega and Moyale"),
      front: { italy: G.ITALY_M41, allies: [G.REGION[0], ...G.ITALY_M41] },
      moves: [
        { force: "allies", formation: "The Nigerian Brigade from Mogadishu by the Strada Imperiale to Jijiga", path: [[45.3, 2.3], [45.3, 4.8], [44.4, 7.2], [43.2, 9.0]] },
        { force: "allies", formation: "Force landed from Aden at Berbera", path: [[45.03, 12.0], [45.05, 11.2], [45.03, 10.6]] },
        { force: "allies", formation: "The 4th and 5th Indian Divisions through Keren towards Asmara", path: [[38.47, 15.78], [38.7, 15.55], [38.88, 15.4]] },
      ],
      battles: [
        { name: "Berbera landing", at: [45.03, 10.44], date: "1941-03-16", kind: "occupation", text: "The landing in British Somaliland begins on 16 March with the arrival off Berbera of HM Ships Glasgow, Caledon, Kandahar and Kingston, with transports carrying two battalions from the garrison of Aden.", source: `${P1}, p. 417` },
        { name: "Jijiga", at: [42.8, 9.35], date: "1941-03-17", kind: "occupation", text: "Patrols of the Nigerian Brigade enter Jijiga on 17 March.", source: `${P1}, p. 418` },
        { name: "Neghelli", at: [39.58, 5.33], date: "1941-03-21", kind: "occupation", text: "A small column from Dolo enters Neghelli on the 21st.", source: `${P1}, p. 422` },
        { name: "Harar", at: [42.12, 9.31], date: "1941-03-26", kind: "occupation", text: "Harar declares itself an open town; General Wetherall's armoured cars go in and take 572 prisoners and 13 guns.", source: `${P1}, p. 419` },
        { name: "Keren falls", at: [38.45, 15.75], date: "1941-03-27", kind: "occupation", text: "Keren falls on 27 March.", source: `${P1}, p. 396` },
      ],
    },
    {
      date: "1941-04-06",
      source: CUT("held on 6 April 1941 by the Italians: the north from Massawa to Assab with Tigray, Amhara and Wollo, and Galla-Sidamo south-west of the capital"),
      front: { italy: G.ITALY_A41, allies: [G.REGION[0], ...G.ITALY_A41] },
      moves: [
        { force: "allies", formation: "The 11th African Division from Harar by Diredawa and the Awash to Addis Ababa", path: [[42.12, 9.31], [41.86, 9.6], [40.6, 9.0], [39.7, 8.9], [38.95, 9.0]] },
        { force: "allies", formation: "The 5th Indian Division from Asmara towards Massawa", path: [[38.93, 15.33], [39.15, 15.45], [39.38, 15.58]] },
      ],
      battles: [
        { name: "Asmara surrenders", at: [38.93, 15.33], date: "1941-04-01", kind: "surrender", text: "After the fall of Keren the Italian authorities in Asmara surrender the town.", source: `${P1}, p. 441` },
        { name: "Debra Markos", at: [37.73, 10.35], date: "1941-04-04", to: "1941-04-06", kind: "occupation", text: "After Gideon Force's night raids under Colonel Boustead the Italians withdraw from Debra Markos on 4 April and Ras Hailu surrenders; on the 6th the Emperor enters the town.", source: `${P1}, p. 425` },
        { name: "Addis Ababa", at: [38.75, 9.03], date: "1941-04-06", kind: "occupation", text: "Asked by the Italian police to occupy the city as looting begins, General Cunningham's troops enter Addis Ababa.", source: `${P1}, pp. 396, 421–422` },
        { name: "Massawa", at: [39.45, 15.61], date: "1941-04-08", kind: "surrender", text: "Massawa falls on 8 April.", source: `${P1}, p. 396` },
      ],
    },
    {
      date: "1941-05-19",
      source: CUT(`still Italian on 19 May 1941: Galla-Sidamo (Assab, a small isolated garrison, is marked, not drawn: ${P2}, p. 303); the Gondar ring is drawn by hand round Wolchefit, Gondar, Chilga, Kulkaber and Debra Tabor`),
      front: { italy: G.ITALY_Y41, allies: [G.REGION[0], ...G.ITALY_Y41] },
      moves: [
        { force: "allies", formation: "The 5th Indian Division south from Asmara to Amba Alagi", path: [[38.93, 15.2], [39.3, 14.3], [39.47, 13.5], [39.55, 13.1]] },
        { force: "allies", formation: "The 1st South African Brigade north from Dessie", path: [[39.63, 11.13], [39.6, 11.9], [39.57, 12.6]] },
      ],
      battles: [
        { name: "Dessie", at: [39.63, 11.13], date: "1941-04-26", kind: "occupation", text: "After a successful action to the north, Dessie falls with little further opposition; over 8,000 prisoners are taken.", source: `${P1}, p. 444` },
        { name: "Amba Alagi", at: [39.55, 12.98], date: "1941-05-04", to: "1941-05-19", kind: "surrender", text: "The Duke of Aosta's garrison, about 5,000 strong, marches out with the honours of war on 19 May and is disarmed.", source: `${P1}, pp. 445–446; ${P2}, p. 303` },
      ],
    },
    {
      date: "1941-07-06",
      source: "The Gondar ring, drawn by hand round Wolchefit, Gondar, Chilga, Kulkaber and Debra Tabor (" + P2 + ", pp. 311–312): approximate",
      front: { italy: G.ITALY_J41, allies: [G.REGION[0], ...G.ITALY_J41] },
      moves: [{ force: "allies", formation: "The 22nd East African Brigade to Jimma", path: [[38.3, 8.3], [37.6, 8.0], [37.0, 7.75]] }],
      battles: [
        { name: "Assab", at: [42.74, 13.0], date: "1941-06-11", kind: "occupation", text: "The Italian garrison at Assab is eliminated by a small combined operation mounted from Aden.", source: `${P2}, p. 323 (the operation); ${WIKI} (the date)` },
        { name: "Jimma", at: [36.83, 7.67], date: "1941-06-21", kind: "surrender", text: "Brigadier Fowkes enters Jimma; in all 12,000 Italian and 3,000 colonial troops surrender or are rounded up.", source: `${P2}, p. 310` },
        { name: "Gazzera surrenders (Dembidollo)", at: [34.8, 8.53], date: "1941-07-03", to: "1941-07-06", kind: "surrender", text: "The Belgian Congo troops before Dembidollo attack on 3 July and General Gazzera asks for terms the same day; General-Major Gilliaert takes the formal surrender on 6 July.", source: `${P2}, p. 311 (the Belgians had contained Dembidollo since the spring)` },
        { name: "Wolchefit", at: [37.88, 13.17], date: "1941-09-27", kind: "surrender", text: "Colonel Gonella, short of food and losing men by desertion, surrenders Wolchefit with 1,631 Italian and 1,450 colonial troops.", source: `${P2}, p. 317` },
      ],
    },
    {
      date: "1941-11-27",
      source: `No Italian ground: Gondar surrendered on 27 November (${P2}, pp. 318–321)`,
      front: { allies: [G.REGION[0]] },
      moves: [{ force: "allies", formation: "South Force (General Fowkes) and the Patriots on Gondar", path: [[37.9, 12.1], [37.7, 12.35], [37.55, 12.52]] }],
      battles: [
        { name: "Kulkaber", at: [37.9, 12.2], date: "1941-11-21", text: "South Force and the Patriots attack the Italian position at Kulkaber; in the afternoon the posts surrender piecemeal: 1,648 Italian and 775 colonial prisoners.", source: `${P2}, pp. 319–320` },
        { name: "Gondar", at: [37.47, 12.6], date: "1941-11-27", kind: "surrender", text: "The 25th and 26th East African Brigades and the Patriots attack Gondar; General Nasi surrenders, the last Italian force in East Africa.", source: `${P2}, pp. 318–321 and map 29` },
      ],
    },
  ],
  hqs: [
    { force: "italy", unit: "General Gazzera's headquarters", kind: "army_hq", name: "General Gazzera's headquarters at Jimma, the centre of Galla-Sidamo", label: "Gazzera (Jimma)", at: [36.83, 7.67], from: "1941-05-19", to: "1941-06-20", source: `${P2}, pp. 304, 310 (his headquarters at Jimma; he left before the town was entered on 21 June)` },
  ],
  bases: [
    { force: "italy", kind: "port", name: "Massawa, the Italian naval base", label: "Massawa", at: [39.45, 15.61], to: "1941-04-08", source: `${P1}, p. 396` },
    { force: "allies", kind: "airfield", name: "Aden, the bomber squadrons' base", label: "Aden", at: [45.03, 12.83], source: `${P1}, p. 177 (the bombers worked from Aden, 200 miles from Berbera)` },
    { force: "allies", kind: "port", name: "Berbera, reopened for the 11th African Division", label: "Berbera", at: [45.03, 10.44], from: "1941-03-16", source: `${P1}, p. 418` },
    { force: "allies", kind: "port", name: "Mogadishu harbour", label: "Mogadishu", at: [45.34, 2.04], from: "1941-02-25", source: `${P1}, p. 416` },
  ],
  partisans: [
    {
      force: "arbegnoch",
      name: "Gojjam and Begemdir: the Patriots, with Mission 101 and Gideon Force",
      region: [[36.4, 10.9], [36.7, 11.6], [37.2, 12.0], [37.75, 11.7], [38.3, 11.95], [38.55, 11.5], [38.4, 10.6], [38.1, 10.1], [37.5, 9.95], [36.9, 10.15]],
      from: "1940-08-12",
      to: "1941-11-27",
      source: `${P1}, pp. 184 (Sandford crosses the frontier on 12 August 1940), 402–405 (his headquarters at Sakala; the Patriot revolt), 423–426 (Gideon Force); ${P2}, pp. 312–315; the zone drawn by hand over Gojjam and Begemdir: schematic`,
      actions: [
        { date: "1941-04-07", to: "1941-04-30", at: [38.03, 11.85], kind: "road", name: "The Debra Tabor road", text: "Major Simonds' two Operational Centres and the Patriots of Begemdir keep the main road through Debra Tabor cut with ambushes, so that the Italians are penned in their posts.", source: `${P1}, pp. 425–426 (the month approximate)` },
      ],
    },
  ],
  civilians: [
    { kind: "evacuation", name: "Berbera", at: [45.03, 10.44], date: "1940-08-15", to: "1940-08-18", text: "Ordered to evacuate, General Godwin-Austen embarks first the civilians and then the troops over three nights from Berbera; the embarkation is complete by 2 p.m. on the 18th.", source: `${P1}, p. 177` },
  ],
};

const scene: Scene = {
  id: "east-africa",
  kind: "operational",
  forces: recordById("east-africa")!.forces,
  sources: [
    { title: "The Mediterranean and Middle East, Volume I: The Early Successes against Italy (to May 1941)", author: "I. S. O. Playfair and others", year: 1954, kind: "official", page: "pp. 165–184 (chapter IX), 391–446 (chapters XXI–XXIII) and maps 11 and 25", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-I/index.html" },
    { title: "The Mediterranean and Middle East, Volume II: The Germans Come to the Help of Their Ally (1941)", author: "I. S. O. Playfair and others", year: 1956, kind: "official", page: "pp. 303–323 (chapter XVI) and map 29", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-II/index.html" },
    { title: "East African campaign (World War II)", kind: "web", url: "https://en.wikipedia.org/wiki/East_African_campaign_(World_War_II)" },
  ],
  summary:
    "When Italy declared war on 10 June 1940 the Duke of Aosta's forces in Italian East Africa far outnumbered the British around them. They took the frontier posts of Kassala and Gallabat in July and overran British Somaliland in August after the fight at Tug Argan. In January 1941 General Platt struck from the Sudan into Eritrea and, after eight weeks at Keren, took Asmara and Massawa; General Cunningham's African divisions crossed from Kenya, took Kismayu and Mogadishu and drove north to Harar and Addis Ababa, while Gideon Force and the Patriots brought the Emperor back through Gojjam.",
  outcome:
    "Allied victory. The Duke of Aosta surrendered at Amba Alagi on 19 May 1941, General Gazzera's forces in Galla-Sidamo on 6 July and General Nasi's at Gondar on 27 November, the last Italian force in East Africa (Playfair II, pp. 303, 311, 318–321).",
  aftermath:
    "Haile Selassie returned to Addis Ababa on 5 May 1941 (Playfair II, p. 303). On 11 April President Roosevelt declared the Red Sea and the Gulf of Aden no longer combat zones, opening them to American ships (Playfair I, p. 396). Eritrea and Italian Somaliland stayed under British administration after the war.",
  civilians:
    "British Somaliland's civilians were taken off from Berbera before the troops in August 1940 (Playfair I, p. 177). Italian aircraft bombed Kassala, Port Sudan, Atbara and Gedaref in 1940, and civilian morale suffered there (Playfair I, pp. 169–170). In 1941 the towns of Harar and Jimma declared themselves open towns, and in Diredawa and Jimma the Italians asked the British to come in against looting (Playfair I, p. 419; II, p. 310).",
  phases: [
    { date: "1940-06-10", title: "Italy declares war", text: "Italy declares war on 10 June. Through June and July Mussolini allows the Viceroy, the Duke of Aosta, only limited attacks on Kassala, Gallabat and Moyale (Playfair I, p. 168)." },
    { date: "1940-08-03", title: "British Somaliland", text: "In July the Italians take the frontier posts of Kassala and Gallabat (4 July) and drive the King's African Rifles from Moyale (13 July). On 3 August they cross into British Somaliland; after four days' fighting at Tug Argan (11–15 August) the garrison is taken off from Berbera, which the Italians enter on the 19th (Playfair I, pp. 170, 174–177). Colonel Sandford crosses into Gojjam on 12 August to raise the Patriots (p. 184)." },
    { date: "1941-01-19", title: "Platt's offensive", text: "The Italians abandon Kassala on 18 January and General Platt's pursuit into Eritrea begins next day; Gazelle Force is checked at Keru (21–23 January), then pushes on past Agordat and on 2 February reaches the hills before Keren (Playfair I, pp. 400, 432). On 31 January the 1st South African Division crosses into Ethiopia from Kenya (p. 409)." },
    { date: "1941-02-25", title: "Kismayu and Mogadishu", text: "General Cunningham's African divisions take Kismayu (14 February), force the Juba and take Jelib (22 February) and reach Mogadishu on the 25th, unopposed. In Eritrea the 4th and 5th Indian Divisions face the wall of hills before Keren (Playfair I, pp. 413–416, 432)." },
    { date: "1941-03-27", title: "Keren", text: "A force from Aden lands at Berbera on 16 March; Cunningham's Nigerians, coming north from Mogadishu, enter Jijiga next day and Harar on the 26th. Keren falls on 27 March after eight weeks (Playfair I, pp. 396, 417–419)." },
    { date: "1941-04-06", title: "Addis Ababa", text: "Asmara surrenders on 1 April. On 6 April Cunningham's troops enter Addis Ababa and the Emperor enters Debra Markos, from which Gideon Force has driven the Italians. Massawa falls on the 8th (Playfair I, pp. 396, 425, 441)." },
    { date: "1941-05-19", title: "Amba Alagi", text: "Dessie falls in late April. The 5th Indian Division from the north and the South Africans from Dessie close on Amba Alagi, where the Duke of Aosta surrenders: on 19 May his garrison marches out with the honours of war. The Emperor has returned to his capital on 5 May (Playfair I, pp. 444–446; II, p. 303)." },
    { date: "1941-07-06", title: "Galla-Sidamo", text: "Assab is taken by a small force from Aden. In the south-west the African brigades take Jimma on 21 June, and on 6 July General Gazzera surrenders to the Belgian Congo troops under General-Major Gilliaert. Only General Nasi holds out, round Gondar (Playfair II, pp. 310–311, 323)." },
    { date: "1941-11-27", title: "Gondar", text: "Wolchefit surrenders on 27 September. In November two East African brigades and the Patriots attack Kulkaber and then Gondar, where General Nasi surrenders on 27 November: the end of the Italian empire in East Africa (Playfair II, pp. 317–321)." },
  ],
  data,
};

export default scene;
