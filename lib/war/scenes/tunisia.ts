/*
  The Tunisian campaign, 17 November 1942 – 13 May 1943 (spec §11,
  "Operational"; plan Task 8h): the race for Tunis and its failure in the
  winter rains, the Axis blows at Faïd, Sidi Bou Zid and Kasserine, the
  Eighth Army's battles at Médenine, Mareth and the Akarit, and the last
  offensive that took Tunis and Bizerte on 7 May.

  The fronts (geo/h-tunisia-fronts.ts) are drawn by hand through the places
  Howe, Northwest Africa (1957), names for each date, after his maps 4, 6,
  13, 19 and 21 where they cover it: approximate, some 5–15 km. In the chotts
  and open desert of the south, where no line was held, they are schematic.
  On 17 November only the German bridgehead round Bizerte and Tunis and
  Libya are drawn as Axis: the French troops in the rest of Tunisia were
  falling back west to join the Allies, and small German garrisons were
  only then landing at Sousse, Sfax and Gabès (marked as ports). The
  Allied side includes the French troops who joined the Allies after
  Darlan's agreement of 13 November.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { TUNISIA_LAND } from "./geo/tunisia";
import * as F from "./geo/h-tunisia-fronts";

const HOWE = "Howe, Northwest Africa: Seizing the Initiative in the West (US Army, 1957)";
const DRAWN = (what: string, where: string) => `${what}: drawn by hand after ${where}: approximate, some 5–15 km, and schematic in the southern desert`;

const data: OperationalData = {
  bbox: { lon0: 7.5, lon1: 11.7, lat0: 32, lat1: 37.6 },
  land: TUNISIA_LAND,
  rivers: [],
  labels: [
    { text: "Mediterranean Sea", at: [8.6, 37.4], kind: "sea" },
    { text: "Gulf of Gabès", at: [10.85, 34.0], kind: "sea" },
    { text: "Gulf of Hammamet", at: [10.95, 36.1], kind: "sea" },
    { text: "TUNISIA", at: [9.4, 33.6], kind: "country" },
    { text: "ALGERIA", at: [8.05, 34.6], kind: "country" },
    { text: "LIBYA", at: [11.25, 32.3], kind: "country" },
    { text: "Eastern Dorsal", at: [9.45, 35.2], kind: "region" },
  ],
  cities: [
    { name: "Tunis", at: [10.18, 36.8], capital: true },
    { name: "Bizerte", at: [9.87, 37.27] },
    { name: "Mateur", at: [9.67, 37.04] },
    { name: "Medjez el Bab", at: [9.61, 36.65] },
    { name: "Tebourba", at: [9.84, 36.83] },
    { name: "Djebel Abiod", at: [9.03, 36.98] },
    { name: "Pont-du-Fahs", at: [10.0, 36.37] },
    { name: "Enfidaville", at: [10.38, 36.13] },
    { name: "Sousse", at: [10.64, 35.83] },
    { name: "Kairouan", at: [10.1, 35.68] },
    { name: "Sfax", at: [10.76, 34.74] },
    { name: "Gabès", at: [10.1, 33.88] },
    { name: "Médenine", at: [10.5, 33.35] },
    { name: "Gafsa", at: [8.78, 34.42] },
    { name: "Kasserine", at: [8.83, 35.17] },
    { name: "Thala", at: [8.67, 35.57] },
    { name: "Tébessa", at: [8.12, 35.4] },
    { name: "Sbeïtla", at: [9.12, 35.23] },
    { name: "Le Kef", at: [8.71, 36.18] },
  ],
  phases: [
    {
      date: "1942-11-17",
      source: DRAWN("The German bridgehead round Bizerte and Tunis on 19–20 November", `${HOWE}, map 4`),
      front: { axis: F.AXIS_N17, allies: F.ALLIES_N17 },
      moves: [
        { force: "allies", formation: "The British 36th Brigade along the coast road from Tabarka", path: [[8.76, 36.95], [8.9, 36.97], [9.0, 36.98]] },
        { force: "allies", formation: "Blade Force and the 11th Brigade from Souk el Arba and Bédja", path: [[8.98, 36.55], [9.18, 36.72], [9.45, 36.65]] },
        { force: "axis", formation: "German troops flown and shipped into Tunis and Bizerte", path: [[10.4, 37.2], [10.3, 37.0], [10.2, 36.85]] },
      ],
      battles: [
        { name: "Djebel Abiod", at: [9.03, 36.98], date: "1942-11-17", to: "1942-11-19", text: "The first Allied ground engagement with the Germans: a British force on the coast road meets German paratroopers coming west from Mateur.", source: `${HOWE}, p. 283 and map 4` },
        { name: "Medjez el Bab", at: [9.61, 36.65], date: "1942-11-19", to: "1942-11-20", text: "The French troops holding the Medjerda crossing, joined by British and American units, are attacked by the Germans and fall back west of the town.", source: `${HOWE}, pp. 283–290 and map 4` },
        { name: "Tebourba", at: [9.84, 36.83], date: "1942-12-01", to: "1942-12-03", text: "The German counterattack on the Allied spearhead nearest Tunis: the Allies are driven out of Tebourba with heavy losses in tanks, and the first race for Tunis is lost.", source: `${HOWE}, pp. 304–320` },
      ],
    },
    {
      date: "1942-12-16",
      source: DRAWN("The front on 16 December", `${HOWE}, map 6`),
      front: { axis: F.AXIS_D16, allies: F.ALLIES_D16 },
      moves: [],
      battles: [
        { name: "Longstop Hill", at: [9.75, 36.73], date: "1942-12-22", to: "1942-12-26", text: "The preliminary attack for the second Allied drive on Tunis, in heavy rain; the hill is never wholly taken, and 5 Corps puts off the main attack.", source: `${HOWE}, pp. 337–344 and map 7` },
        { name: "Faïd Pass", at: [9.68, 34.97], date: "1943-01-30", to: "1943-02-03", text: "The 21st Panzer Division takes the pass in the Eastern Dorsal from its French defenders; American counterattacks fail to retake it.", source: `${HOWE}, pp. 389–391 and map 9` },
      ],
    },
    {
      date: "1943-02-14",
      source: DRAWN("The Dorsal positions on 13–14 February, the Eighth Army at the Libyan frontier", `${HOWE}, map 10 and pp. 401–410`),
      front: { axis: F.AXIS_F14, allies: F.ALLIES_F14 },
      moves: [
        { force: "axis", formation: "The 10th and 21st Panzer Divisions out of Faïd Pass and round the south", path: [[9.68, 34.97], [9.58, 34.9], [9.5, 34.87]] },
      ],
      battles: [
        { name: "Sidi Bou Zid", at: [9.5, 34.87], date: "1943-02-14", to: "1943-02-17", text: "Two panzer divisions overrun the US 1st Armored Division's Combat Command A, which loses 44 tanks, and cut off the infantry on the hills; the Allies give up Gafsa, Sbeïtla, Fériana and the Thélepte airfield.", source: `${HOWE}, pp. 410–415, 425 and 438` },
      ],
    },
    {
      date: "1943-02-22",
      source: DRAWN("Rommel's thrust at its farthest, through Kasserine Pass toward Thala and Tébessa", `${HOWE}, chapter XXIII and map IX`),
      front: { axis: F.AXIS_F22, allies: F.ALLIES_F22 },
      moves: [
        { force: "axis", formation: "Kampfgruppe DAK and the 10th Panzer Division through Kasserine Pass", path: [[8.83, 35.17], [8.75, 35.3], [8.7, 35.45]] },
        { force: "allies", formation: "The Eighth Army to Médenine", path: [[11.22, 33.14], [10.85, 33.25], [10.55, 33.33]] },
      ],
      battles: [
        { name: "Kasserine Pass", at: [8.76, 35.22], date: "1943-02-19", to: "1943-02-22", text: "Kampfgruppe DAK and then the 10th Panzer Division force the pass and drive toward Thala and Tébessa; held short of both, Rommel is ordered back through the pass on the night of the 22nd.", source: `${HOWE}, pp. 438–470 and map IX` },
        { name: "Sedjenane", at: [9.24, 37.06], date: "1943-03-04", text: "In von Arnim's offensive in the north the British are driven back from Sedjenane toward Tamera.", source: `${HOWE}, p. 505` },
        { name: "Médenine", at: [10.5, 33.35], date: "1943-03-06", text: "Rommel's last battle in Tunisia: his attack on the British 30 Corps before Médenine breaks on its prepared anti-tank defences.", source: `${HOWE}, pp. 514–518 and map 15` },
      ],
    },
    {
      date: "1943-03-20",
      source: DRAWN("The fronts on 20 March, Gafsa retaken and the Eighth Army before the Mareth Line", `${HOWE}, chapters XXVI–XXVIII`),
      front: { axis: F.AXIS_M20, allies: F.ALLIES_M20 },
      moves: [
        { force: "allies", formation: "The New Zealand Corps round the Mareth Line to the west", path: [[10.0, 33.0], [9.6, 33.3], [9.5, 33.6]] },
        { force: "allies", formation: "The US II Corps east from Gafsa", path: [[8.78, 34.42], [8.88, 34.36], [9.0, 34.33]] },
      ],
      battles: [
        { name: "Mareth Line", at: [10.29, 33.55], date: "1943-03-20", text: "The Eighth Army opens its attack on the Mareth Line with over 300 guns in the evening; the New Zealand Corps outflanks it to the west, and by 29 March El Hamma and Gabès are in Allied hands.", source: `${HOWE}, pp. 526–537` },
        { name: "El Guettar", at: [8.88, 34.34], date: "1943-03-23", text: "The 10th Panzer Division counterattacks the US 1st Infantry Division east of El Guettar and is beaten off.", source: `${HOWE}, pp. 543–563` },
        { name: "Wadi Akarit", at: [10.1, 34.1], date: "1943-04-06", text: "The Eighth Army breaks the Akarit position north of Gabès; the Italian First Army falls back up the coast.", source: `${HOWE}, pp. 538, 576 and 694` },
      ],
    },
    {
      date: "1943-04-07",
      source: DRAWN("The Axis falling back up the coast: the US II Corps and the Eighth Army meet on the Gafsa–Gabès road", `${HOWE}, p. 576`),
      front: { axis: F.AXIS_A07, allies: F.ALLIES_A07 },
      moves: [
        { force: "allies", formation: "The Eighth Army up the coast to Sfax and Sousse", path: [[10.4, 34.3], [10.7, 34.75], [10.6, 35.8]] },
        { force: "axis", formation: "The Italian First Army to the Enfidaville line", path: [[10.4, 34.8], [10.35, 35.5], [10.35, 36.05]] },
      ],
      battles: [
        { name: "Fondouk", at: [9.67, 35.55], date: "1943-04-08", to: "1943-04-09", text: "The British 9 Corps forces the Fondouk gap, too late to cut off the Italian First Army crossing the Kairouan plain.", source: `${HOWE}, pp. 578–590 and map 18` },
        { name: "Enfidaville", at: [10.38, 36.13], date: "1943-04-20", text: "The Eighth Army attacks the Enfidaville line on the night of 19–20 April to draw Axis reserves south.", source: `${HOWE}, p. 600` },
      ],
    },
    {
      date: "1943-04-22",
      source: DRAWN("The Axis bridgehead on 22 April", `${HOWE}, map 19`),
      front: { axis: F.AXIS_A22, allies: F.ALLIES_A22 },
      moves: [
        { force: "allies", formation: "The British First Army toward Tunis from Medjez el Bab", path: [[9.61, 36.65], [9.72, 36.66], [9.82, 36.7]] },
      ],
      battles: [
        { name: "Hill 609", at: [9.45, 36.93], date: "1943-04-27", to: "1943-05-01", text: "The US 34th Infantry Division takes Djebel Tahent after four days' fighting, opening the way to Mateur.", source: `${HOWE}, pp. 628–637 and map XIII` },
      ],
    },
    {
      date: "1943-05-03",
      source: DRAWN("The Axis bridgehead on 3 May", `${HOWE}, map 21`),
      front: { axis: F.AXIS_Y03, allies: F.ALLIES_Y03 },
      moves: [
        { force: "allies", formation: "The British 6th and 7th Armoured Divisions on Tunis", path: [[9.7, 36.66], [9.95, 36.74], [10.15, 36.8]] },
        { force: "allies", formation: "The US II Corps on Bizerte", path: [[9.67, 37.04], [9.75, 37.18], [9.85, 37.25]] },
      ],
      battles: [
        { name: "Tunis and Bizerte", at: [10.18, 36.8], date: "1943-05-07", text: "British armour enters Tunis in the afternoon; American troops enter Bizerte at 4.15 p.m.", source: `${HOWE}, pp. 646–653` },
      ],
    },
    {
      date: "1943-05-13",
      source: `All of Tunisia: von Arnim surrendered about noon on 12 May and Messe, the last Axis commander, on 13 May (${HOWE}, pp. 665–666)`,
      front: { allies: F.ALLIES_END },
      moves: [],
      battles: [
        { name: "The Axis surrender", at: [10.6, 36.6], date: "1943-05-12", to: "1943-05-13", kind: "surrender", text: "Von Arnim surrenders on 12 May; on the 13th Messe surrenders the Italian First Army to the Eighth Army. Some 275,000 prisoners are taken.", source: `${HOWE}, pp. 665–666` },
      ],
    },
  ],
  hqs: [
    { force: "axis", unit: "General Nehring's command", kind: "army_hq", name: "General Nehring's headquarters in Tunis", label: "Nehring (Tunis)", at: [10.17, 36.8], from: "1942-11-17", to: "1942-12-09", source: `${HOWE}, pp. 286, 300 (he took command on 17 November) and 363 (von Arnim took over on 9 December)` },
    { force: "allies", unit: "US II Corps", kind: "command_post", name: "General Fredendall's II Corps headquarters, dug into a wooded hillside south-east of Tébessa", label: "Fredendall (Tébessa)", at: [8.2, 35.33], from: "1943-01-11", to: "1943-02-22", source: `${HOWE}, pp. 351 (opened in January) and 403 (Eisenhower and Anderson there on 13 February); the spot south-east of the town approximate` },
  ],
  bases: [
    { force: "axis", kind: "port", name: "Bizerte, the Axis's main port in Tunisia", label: "Bizerte", at: [9.87, 37.27], from: "1942-11-17", to: "1943-05-07", source: `${HOWE}, pp. 259, 653` },
    { force: "axis", kind: "airfield", name: "El Aouina airfield, Tunis, where German aircraft landed from 9 November", label: "El Aouina", at: [10.23, 36.85], from: "1942-11-17", to: "1943-05-07", source: `${HOWE}, pp. 255, 650` },
    { force: "axis", kind: "port", name: "Sousse, a small German garrison from 17–18 November", label: "Sousse", at: [10.64, 35.83], from: "1942-11-18", to: "1943-04-12", source: `${HOWE}, pp. 289, 541 (taken at 8 a.m. on 12 April)` },
    { force: "axis", kind: "port", name: "Sfax, a small German garrison from 17–18 November", label: "Sfax", at: [10.76, 34.74], from: "1942-11-18", to: "1943-04-10", source: `${HOWE}, pp. 289, 541 (taken on the morning of 10 April)` },
    { force: "axis", kind: "port", name: "Gabès, a small German garrison from 17–18 November, Italians from Tripoli on the 20th", label: "Gabès", at: [10.1, 33.88], from: "1942-11-18", to: "1943-03-29", source: `${HOWE}, pp. 289, 537 (in Allied hands on 29 March)` },
    { force: "allies", kind: "airfield", name: "Thélepte airfields", label: "Thélepte", at: [8.6, 34.98], from: "1942-12-16", to: "1943-02-17", source: `${HOWE}, p. 438 (abandoned after Sidi Bou Zid)` },
  ],
};

const scene: Scene = {
  id: "tunisia",
  kind: "operational",
  forces: recordById("tunisia")!.forces,
  sources: [
    { title: "Northwest Africa: Seizing the Initiative in the West", author: "George F. Howe", year: 1957, kind: "official", page: "pp. 255–666 (chapters XIV–XXXIV) and maps 4, 6, 7, 9, 10, 13, 15, 18, 19 and 21", url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-NWA/index.html" },
    { title: "Tunisian campaign", kind: "web", url: "https://en.wikipedia.org/wiki/Tunisian_campaign" },
  ],
  summary:
    "After the Torch landings the Allies raced east for Tunis, but the Germans flew and shipped troops into Bizerte and Tunis from 9 November and held them. Through the winter the front ran down the Dorsal mountains while Rommel's army, retreating from Egypt and Libya, came into southern Tunisia. In February the Axis struck at the inexperienced Americans at Faïd, Sidi Bou Zid and Kasserine; from March the Eighth Army in the south and the First Army, the US II Corps and the French XIX Corps in the west closed in, and the last offensive took Tunis and Bizerte on 7 May.",
  outcome:
    "Allied victory. Von Arnim surrendered on 12 May and Messe on 13 May 1943; some 275,000 Axis prisoners were taken, and the war in North Africa was over (Howe, pp. 665–666).",
  aftermath:
    "With the North African coast cleared, the Allies invaded Sicily on 10 July 1943, and the Mediterranean was reopened to through convoys.",
  phases: [
    { date: "1942-11-17", title: "The race for Tunis", text: "The British First Army comes east from Algeria with French and American units; the Germans hold a bridgehead round Bizerte and Tunis under General Nehring and put small garrisons into Sousse, Sfax and Gabès. The first clash is at Djebel Abiod on the 17th; in early December the Allied spearhead is thrown back from Tebourba, some twenty miles from Tunis (Howe, pp. 283–320)." },
    { date: "1942-12-16", title: "Stalemate in the rains", text: "Von Arnim's Fifth Panzer Army holds the north; the front runs from west of Bizerte by Medjez el Bab down the Eastern Dorsal, held by the French. The second drive on Tunis, opened at Longstop Hill on 22 December, is put off in the rains; at the end of January the Germans take Faïd Pass (Howe, pp. 337–391 and map 6)." },
    { date: "1943-02-14", title: "Sidi Bou Zid", text: "Out of Faïd Pass two panzer divisions fall on the US 1st Armored Division at Sidi Bou Zid. In three days the Americans lose heavily in tanks and men, and the Allies give up Gafsa, Sbeïtla, Fériana and the Thélepte airfields. In the south the Eighth Army reaches the Tunisian frontier (Howe, pp. 401–438)." },
    { date: "1943-02-22", title: "Kasserine", text: "Rommel breaks through Kasserine Pass on 19–20 February and drives on Thala and Tébessa; British and American reinforcements stop him, and on the night of the 22nd he is ordered back through the pass. Von Arnim's attacks in the north take Sedjenane, and on 6 March Rommel's last attack fails at Médenine (Howe, pp. 438–518)." },
    { date: "1943-03-20", title: "Mareth and El Guettar", text: "The US II Corps, now under Patton, retakes Gafsa on 17 March and holds off the 10th Panzer Division at El Guettar on the 23rd. The Eighth Army attacks the Mareth Line on the 20th and turns it in the west; Gabès is taken on the 29th, and on 6 April the Eighth Army breaks the Akarit position (Howe, pp. 521–576)." },
    { date: "1943-04-07", title: "Up the coast", text: "On 7 April patrols of the II Corps and the Eighth Army meet on the Gafsa–Gabès road. The Italian First Army falls back across the Kairouan plain to the Enfidaville line; the Fondouk gap is forced on 8–9 April, too late to cut it off, and Sfax and Sousse are taken on the 10th and 12th (Howe, pp. 541, 576–600)." },
    { date: "1943-04-22", title: "The last bridgehead", text: "The Axis hold a bridgehead from west of Bizerte by Longstop Hill and Pont-du-Fahs to Enfidaville. The First Army, the US II Corps in the north and the French XIX Corps attack it from 22 April; the Americans take Hill 609 at the end of the month (Howe, pp. 609–637 and map 19)." },
    { date: "1943-05-03", title: "Tunis and Bizerte", text: "The Americans take Mateur on 3 May. On the 6th the First Army breaks through in the Medjerda valley, and on the 7th British armour enters Tunis and American troops Bizerte; the Axis troops are cut off in the Cap Bon peninsula and round Enfidaville (Howe, pp. 644–653 and map 21)." },
    { date: "1943-05-13", title: "The surrender", text: "Von Arnim surrenders about noon on 12 May; on the 13th Messe surrenders the Italian First Army to the Eighth Army. About 275,000 Axis prisoners are taken (Howe, pp. 665–666)." },
  ],
  data,
};

export default scene;
