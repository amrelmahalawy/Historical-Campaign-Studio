/*
  The North African campaign, 10 June 1940 – 13 May 1943 (spec §11,
  "Operational"; plan Task 8h): the whole of it on one map, the parent of
  the Western Desert (El Alamein), Torch and Tunisia records. Its desert
  phases keep the dates of the Western Desert scene (Sidi Barrani, Compass,
  Crusader, the fall of Tobruk, First and Second Alamein).

  Ground: Natural Earth 1:50m countries (today's borders); the Spanish zone
  of Morocco and Tangier are cut off by hand along the 1912 line and left
  unshaded (Spain was neutral). Each front is a line drawn by hand through
  the places the sources name for its date (see geo/h-north-africa-fronts.ts):
  approximate, some 10–30 km along the coast road; south of it, where no
  line was held in the open desert, the lines run straight south and are
  schematic. French North Africa is Allied until the armistice of June 1940,
  Vichy from then until the landings of November 1942, and Allied after
  Darlan's agreement. The Tobruk perimeter (April–November 1941) is drawn
  as a notch in the Axis ground, some 15 km out from the harbour. The
  landings of 8 November 1942 are marked, not drawn: their first-day
  beachheads were a few kilometres deep (see the Torch record).
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import * as F from "./geo/h-north-africa-fronts";
import { NORTH_AFRICA_LAND } from "./geo/north-africa";

const P1 = "Playfair, The Mediterranean and Middle East, vol. I (HMSO 1954)";
const P2 = "Playfair, The Mediterranean and Middle East, vol. II (HMSO 1956)";
const RAF = "Richards and Saunders, Royal Air Force 1939–1945, vol. II: The Fight Avails (HMSO 1954)";
const HOWE = "Howe, Northwest Africa: Seizing the Initiative in the West (US Army, 1957)";
const DRAWN = (what: string, src: string) => `${what}: drawn by hand (${src}); approximate on the coast, schematic in the open desert`;

const data: OperationalData = {
  bbox: { lon0: -10, lon1: 34, lat0: 25, lat1: 38 },
  land: NORTH_AFRICA_LAND,
  rivers: [],
  labels: [
    { text: "Mediterranean Sea", at: [18.5, 34.6], kind: "sea" },
    { text: "Atlantic Ocean", at: [-8.3, 35.8], kind: "sea" },
    { text: "EGYPT", at: [29.5, 27.5], kind: "country" },
    { text: "LIBYA", at: [17.5, 27.5], kind: "country" },
    { text: "TUNISIA", at: [9.4, 33.4], kind: "country" },
    { text: "ALGERIA", at: [2.5, 30.0], kind: "country" },
    { text: "MOROCCO", at: [-6.5, 31.6], kind: "country" },
    { text: "Cyrenaica", at: [22.0, 30.6], kind: "region" },
    { text: "Tripolitania", at: [13.0, 30.8], kind: "region" },
    { text: "Western Desert", at: [27.0, 29.9], kind: "region" },
  ],
  cities: [
    { name: "Cairo", at: [31.24, 30.04], capital: true },
    { name: "Alexandria", at: [29.92, 31.2] },
    { name: "El Alamein", at: [28.955, 30.83] },
    { name: "Mersa Matruh", at: [27.24, 31.35] },
    { name: "Sidi Barrani", at: [25.92, 31.61] },
    { name: "Bardia", at: [25.08, 31.76] },
    { name: "Tobruk", at: [23.96, 32.08] },
    { name: "Benghazi", at: [20.07, 32.12] },
    { name: "El Agheila", at: [19.13, 30.27] },
    { name: "Tripoli", at: [13.18, 32.89] },
    { name: "Tunis", at: [10.18, 36.8] },
    { name: "Bizerte", at: [9.87, 37.27] },
    { name: "Algiers", at: [3.06, 36.75] },
    { name: "Oran", at: [-0.63, 35.7] },
    { name: "Casablanca", at: [-7.6, 33.6] },
    { name: "Rabat", at: [-6.84, 34.02] },
    { name: "Valletta", at: [14.51, 35.9] },
  ],
  phases: [
    {
      date: "1940-06-10",
      source: "Libya (Italian), Egypt and French North Africa on 10 June 1940: Natural Earth 1:50m countries (today's borders)",
      front: { axis: [...F.LY], allies: [...F.EG, ...F.VB] },
      moves: [],
      battles: [],
    },
    {
      date: "1940-09-13",
      source: DRAWN("The Italian salient from Sollum to Sidi Barrani", `${P1}, pp. 209–210`),
      front: { axis: [...F.SB], allies: [...F.SB_E], vichy: [...F.VB] },
      moves: [{ force: "axis", formation: "The Italian Tenth Army from Sollum to Sidi Barrani", path: [[25.15, 31.55], [25.5, 31.55], [25.92, 31.6]] }],
      battles: [
        { name: "Sidi Barrani", at: [25.92, 31.61], date: "1940-09-16", kind: "occupation", text: "The British rearguard falls back east of the town; by nightfall Sidi Barrani is in the hands of the 1st Blackshirt Division, and the Italian advance halts.", source: `${P1}, p. 210` },
      ],
    },
    {
      date: "1940-12-09",
      source: DRAWN("As in September: the Italian camps from Sidi Barrani to Sollum", `${P1}, chapter XIV`),
      front: { axis: [...F.SB], allies: [...F.SB_E], vichy: [...F.VB] },
      moves: [
        { force: "allies", formation: "The 7th Armoured and 4th Indian Divisions through the gap between the Italian camps", path: [[26.6, 31.2], [26.2, 31.35], [25.95, 31.5]] },
        { force: "allies", formation: "The 6th Australian Division on Bardia and Tobruk", path: [[25.3, 31.55], [25.08, 31.7], [24.4, 31.95], [24.0, 32.0]] },
      ],
      battles: [
        { name: "Sidi Barrani", at: [25.92, 31.61], date: "1940-12-09", to: "1940-12-11", text: "Operation Compass: the assault goes in early on 9 December; by the 11th the Italian camps round Sidi Barrani have fallen.", source: `${P1}, pp. 265–271` },
        { name: "Bardia", at: [25.08, 31.76], date: "1941-01-03", to: "1941-01-05", kind: "surrender", text: "Three days' fighting by the 6th Australian Division; by 1 p.m. on 5 January the garrison has given in, and thousands are taken prisoner.", source: `${P1}, pp. 286–287` },
        { name: "Tobruk", at: [23.96, 32.08], date: "1941-01-21", to: "1941-01-22", kind: "surrender", text: "By nightfall on the 21st nearly half the defended area has been taken; the fortress falls next day.", source: `${P1}, p. 293` },
      ],
    },
    {
      date: "1941-02-07",
      source: DRAWN("Cyrenaica to El Agheila, occupied on 8 February", `${P1}, p. 365`),
      front: { axis: [...F.AG], allies: [...F.AG_E], vichy: [...F.VB] },
      moves: [{ force: "allies", formation: "Combe Force and the 4th Armoured Brigade across the desert to Beda Fomm", path: [[23.0, 31.5], [22.0, 31.3], [20.9, 31.2], [20.3, 31.25]] }],
      battles: [
        { name: "Beda Fomm", at: [20.2, 31.4], date: "1941-02-05", to: "1941-02-07", kind: "surrender", text: "Combe Force reaches the coast road west of Beda Fomm on the 5th; at daybreak on 7 February the Italian column makes a last attempt to break out, fails, and surrenders.", source: `${P1}, pp. 358–361` },
        { name: "El Agheila", at: [19.13, 30.27], date: "1941-02-08", kind: "occupation", text: "British troops occupy El Agheila, at the southernmost point of the Gulf of Sirte.", source: `${P1}, p. 365` },
      ],
    },
    {
      date: "1941-04-11",
      source: DRAWN("The Axis back on the Egyptian frontier at Bardia and Sollum, with the Tobruk perimeter held", `${P2}, pp. 34–35 and chronology, p. 326`),
      front: { axis: [...F.TOB_AXIS], allies: [...F.FRONT_E, ...F.TOBRUK], vichy: [...F.VB] },
      moves: [
        { force: "axis", formation: "Rommel's columns across the desert by Mechili", path: [[19.6, 30.4], [21.0, 31.0], [22.3, 31.6], [23.4, 31.9]] },
        { force: "axis", formation: "The Axis on to Bardia and Sollum", path: [[24.3, 31.75], [24.7, 31.7], [25.05, 31.65]] },
      ],
      battles: [
        { name: "Mersa Brega", at: [19.6, 30.42], date: "1941-04-01", kind: "occupation", text: "The Axis take Mersa Brega; Benghazi is abandoned on 3 April, and on the 7th Generals Neame and O'Connor are captured.", source: `${P2}, p. 25 and chronology, p. 326` },
        { name: "Tobruk invested", at: [23.96, 32.08], date: "1941-04-11", text: "Rommel decides to stop the British breaking out of Tobruk, and by 11 April the place is invested; General Morshead commands the fortress.", source: `${P2}, pp. 34–35` },
        { name: "Brevity", at: [25.15, 31.5], date: "1941-05-15", to: "1941-05-17", text: "A British attack on Halfaya, Sollum and Capuzzo; the Germans retake the Halfaya Pass on 27 May.", source: `${P2}, p. 160 and chronology, p. 326` },
        { name: "Battleaxe", at: [25.05, 31.45], date: "1941-06-15", to: "1941-06-17", text: "Wavell's offensive to relieve Tobruk is beaten off on the frontier.", source: `${P2}, pp. 159–171 and map 16` },
      ],
    },
    {
      date: "1941-11-18",
      source: DRAWN("The Axis on the frontier, with Sollum and the Halfaya Pass in Egypt; the Tobruk perimeter", `${P2}, pp. 160–171`),
      front: { axis: [...F.TOB_AXIS], allies: [...F.FRONT_E, ...F.TOBRUK], vichy: [...F.VB] },
      moves: [{ force: "allies", formation: "The Eighth Army round the Axis frontier positions towards Sidi Rezegh and Tobruk", path: [[25.3, 31.1], [24.7, 31.0], [24.1, 31.35], [23.9, 31.65]] }],
      battles: [
        { name: "Crusader", at: [23.85, 31.75], date: "1941-11-18", text: "The Eighth Army goes into action on 18 November in torrential rain; after weeks of tank fighting round Sidi Rezegh the New Zealand Division and the Tobruk garrison make decisive headway, and the Axis fall back.", source: `${RAF}, pp. 174–177` },
      ],
    },
    {
      date: "1942-01-06",
      source: DRAWN("The Axis back on the El Agheila line; Sollum and the Halfaya Pass still held behind the British front", `${RAF}, p. 180`),
      front: { axis: [...F.AG, ...F.HALFAYA], allies: [...F.AG_EH], vichy: [...F.VB] },
      moves: [{ force: "axis", formation: "The Axis withdrawal from Agedabia to El Agheila", path: [[20.2, 30.75], [19.7, 30.5], [19.25, 30.3]] }],
      battles: [
        { name: "Bardia", at: [25.08, 31.76], date: "1942-01-02", kind: "surrender", text: "Some 400 sorties help bring about the fall of Bardia, bypassed near the frontier.", source: `${RAF}, p. 180 (the date: Wikipedia, 'Operation Crusader')` },
        { name: "Halfaya", at: [25.2, 31.5], date: "1942-01-17", kind: "surrender", text: "After a forged order from Rommel fails, some 300 sorties help bring the Halfaya garrison to surrender on 17 January.", source: `${RAF}, p. 180` },
      ],
    },
    {
      date: "1942-02-14",
      source: DRAWN("The Gazala line, from Gazala to Bir Hakim", `${RAF}, pp. 187–188`),
      front: { axis: [...F.GAZALA], allies: [...F.GAZALA_E], vichy: [...F.VB] },
      moves: [{ force: "axis", formation: "Rommel's advance on Benghazi and through the Jebel Akhdar", path: [[19.3, 30.4], [20.0, 31.0], [20.1, 31.9], [21.5, 32.6], [22.6, 32.4]] }],
      battles: [
        { name: "Rommel strikes", at: [19.5, 30.4], date: "1942-01-21", text: "Without warning the Axis advance begins on 21 January; Rommel feints towards Mechili and turns his main strength on Benghazi.", source: `${RAF}, pp. 184–186` },
        { name: "Gazala", at: [23.3, 31.8], date: "1942-05-26", to: "1942-06-14", text: "Rommel strikes again on 26 May round the southern end of the Gazala line; Bir Hakim holds until the night of 10/11 June, and by the 14th the Eighth Army is falling back towards Tobruk and the frontier.", source: `${RAF}, pp. 198–209` },
      ],
    },
    {
      date: "1942-06-21",
      source: DRAWN("Libya to the frontier, after the fall of Tobruk", `${RAF}, pp. 209–210`),
      front: { axis: [...F.LY], allies: [...F.EG], vichy: [...F.VB] },
      moves: [{ force: "axis", formation: "The Panzer Army into Egypt", path: [[25.1, 31.5], [26.0, 31.45], [27.24, 31.3], [28.4, 30.95]] }],
      battles: [
        { name: "Tobruk falls", at: [23.96, 32.08], date: "1942-06-21", kind: "surrender", text: "By the 20th Rommel has closed the ring; on the 21st the fortress that held out for eight months in 1941 falls almost in as many hours.", source: `${RAF}, p. 209` },
      ],
    },
    {
      date: "1942-07-01",
      source: DRAWN("The Alamein line from the sea to the Qattara Depression", `${RAF}, pp. 210, 212; the line as the Western Desert scene draws it`),
      front: { axis: [...F.ALAMEIN], allies: [...F.ALAMEIN_E], vichy: [...F.VB] },
      moves: [],
      battles: [
        { name: "First Alamein", at: [28.9, 30.75], date: "1942-07-01", to: "1942-07-27", text: "Auchinleck fights on the short line between the sea and the Qattara Depression; in the first week of July the Desert Air Force flies 5,458 sorties as the line withstands the first shock.", source: `${RAF}, pp. 210, 212 (the end date: Wikipedia, 'First Battle of El Alamein')` },
        { name: "Alam Halfa", at: [28.9, 30.55], date: "1942-08-30", to: "1942-09-03", text: "At the end of August Rommel renews his assault on the southern sector of the Alamein line, under air attack day and night, and is held.", source: `${RAF}, pp. 229–230` },
      ],
    },
    {
      date: "1942-10-23",
      source: DRAWN("The Alamein line, as on 1 July", `${RAF}, p. 234`),
      front: { axis: [...F.ALAMEIN], allies: [...F.ALAMEIN_E], vichy: [...F.VB] },
      moves: [{ force: "allies", formation: "XXX Corps through the minefields", path: [[29.0, 30.85], [28.85, 30.85], [28.7, 30.87]] }],
      battles: [
        { name: "Second Alamein", at: [28.85, 30.83], date: "1942-10-23", to: "1942-11-04", ref: "western-desert", text: "The assaulting infantry of XXX Corps move up on the night of 22/23 October; on 4 November the 51st and 4th Indian Divisions clear the anti-tank screen and the armour goes through.", source: `${RAF}, pp. 234, 238` },
      ],
    },
    {
      date: "1942-11-08",
      source: DRAWN("The Eighth Army at Mersa Matruh; French North Africa as on the morning of the landings", `${RAF}, pp. 241–242; ${HOWE}, chapters VI–XIII`),
      front: { axis: [...F.MATRUH], allies: [...F.MATRUH_E], vichy: [...F.VB] },
      moves: [
        { force: "allies", formation: "The Eighth Army's pursuit along the coast", path: [[27.24, 31.35], [25.92, 31.6], [24.0, 32.0], [22.0, 32.5]] },
        { force: "allies", formation: "The Eastern Task Force towards Tunisia", path: [[3.3, 36.8], [5.08, 36.75], [7.76, 36.9]] },
      ],
      battles: [
        { name: "Landings at Casablanca, Fedala, Mehdia and Safi", at: [-7.38, 33.72], date: "1942-11-08", to: "1942-11-11", ref: "french-north-africa", text: "The Western Task Force lands in Morocco; the French fight until the cease-fire of 11 November.", source: `${HOWE}, chapters VI–IX, pp. 97–181` },
        { name: "Oran", at: [-0.63, 35.7], date: "1942-11-08", to: "1942-11-10", ref: "french-north-africa", text: "The Centre Task Force lands east and west of Oran, which is entered on 10 November.", source: `${HOWE}, chapters XI–XII, pp. 192–228` },
        { name: "Algiers", at: [3.06, 36.75], date: "1942-11-08", ref: "french-north-africa", text: "The Eastern Task Force lands round Algiers; at 6.40 p.m. Generals Ryder and Juin agree to stop the fighting, and the city passes to the Americans at 8 p.m.", source: `${HOWE}, chapter XIII, pp. 229–252 (the cease-fire, pp. 251–252)` },
        { name: "Germans land at Tunis", at: [10.22, 36.85], date: "1942-11-09", kind: "air", text: "The first German aircraft land at El Aouina airfield, near Tunis, with paratroopers and Kesselring's headquarters guard.", source: `${HOWE}, p. 255` },
        { name: "Tobruk retaken", at: [23.96, 32.08], date: "1942-11-13", kind: "occupation", text: "By 13 November the Eighth Army is in Tobruk and the Western Desert Air Force at Gambut.", source: `${RAF}, p. 242` },
      ],
    },
    {
      date: "1942-12-16",
      source: DRAWN("The Eighth Army into Tripolitania; the Axis bridgehead in Tunisia from west of Bizerte by Medjez el Bab to Pont-du-Fahs, and the coast south of it held behind the French on the Eastern Dorsal", `${HOWE}, map 6 (16 December 1942); ${RAF}, p. 242`),
      front: { axis: [...F.AXIS_D42], allies: [...F.WEST_D42, ...F.EAST_D42] },
      moves: [
        { force: "allies", formation: "The Eighth Army past El Agheila into Tripolitania", path: [[19.6, 30.45], [18.6, 30.5], [17.9, 30.85]] },
        { force: "allies", formation: "The British First Army before Medjez el Bab", path: [[9.0, 36.6], [9.3, 36.65], [9.55, 36.68]] },
      ],
      battles: [
        { name: "Longstop Hill", at: [9.75, 36.73], date: "1942-12-22", to: "1942-12-26", ref: "tunisia", text: "The preliminary attack for the second Allied drive on Tunis, in heavy rain; the hill is lost again and the drive on Tunis is put off.", source: `${HOWE}, pp. 337–344 and map 7` },
      ],
    },
    {
      date: "1943-01-23",
      source: DRAWN("The Allied front in Tunisia from Cap Serrat by Medjez el Bab and the Eastern Dorsal to Gafsa, and the Eighth Army west of Tripoli", `${HOWE}, maps 6 and 8; ${RAF}, p. 242`),
      front: { axis: [...F.AXIS_J43], allies: [...F.ALLIES_J43] },
      moves: [{ force: "allies", formation: "The Eighth Army into Tripoli", path: [[15.6, 31.2], [14.3, 32.4], [13.5, 32.8]] }],
      battles: [
        { name: "Tripoli", at: [13.18, 32.89], date: "1943-01-23", kind: "occupation", text: "After a fight at Buerat the Eighth Army enters Tripoli on 23 January and the Desert Air Force takes over Castel Benito.", source: `${RAF}, p. 242` },
        { name: "Kasserine", at: [8.75, 35.22], date: "1943-02-19", to: "1943-02-22", ref: "tunisia", text: "Rommel's thrust through the Kasserine Pass breaks the American line and is turned back.", source: `${HOWE}, chapters XXIII–XXIV, pp. 438–481 and map IX` },
        { name: "Mareth", at: [10.3, 33.6], date: "1943-03-20", to: "1943-03-28", text: "The Eighth Army attacks the Mareth Line; with El Hamma and Gabès in its hands, the enemy retires to the Wadi Akarit.", source: `${RAF}, pp. 263–266; ${HOWE}, chapter XXVII` },
      ],
    },
    {
      date: "1943-04-07",
      source: DRAWN("The Axis in north-eastern Tunisia, from east of Cap Serrat by Medjez el Bab and Pont-du-Fahs to the coast south of Sfax", `${HOWE}, maps 19 and 21`),
      front: { axis: [...F.AXIS_A43], allies: [...F.ALLIES_A43] },
      moves: [{ force: "allies", formation: "The Eighth Army north from the Wadi Akarit", path: [[10.0, 34.2], [10.4, 34.6], [10.6, 35.2]] }],
      battles: [
        { name: "Wadi Akarit", at: [10.0, 34.1], date: "1943-04-06", text: "The Eighth Army breaks the Chott position on the Wadi Akarit.", source: `${HOWE}, p. 538; ${RAF}, p. 266` },
        { name: "II Corps meets the Eighth Army", at: [9.9, 34.25], date: "1943-04-07", text: "A column of II Corps, driving east from El Guettar, makes contact with an Eighth Army reconnaissance party: the two Allied fronts in Tunisia join.", source: `${HOWE}, p. 576` },
        { name: "Tunis and Bizerte", at: [10.18, 36.8], date: "1943-05-07", kind: "occupation", ref: "tunisia", text: "The British attack rolls into Tunis, and American reconnaissance troops enter Bizerte at 4.15 p.m.; the Axis forces are split in two.", source: `${HOWE}, pp. 646–653 and map 21` },
      ],
    },
    {
      date: "1943-05-13",
      source: "No Axis ground: the last Axis troops in Africa surrendered on 12–13 May",
      front: { allies: [...F.NA] },
      moves: [],
      battles: [
        { name: "The Axis surrender in Africa", at: [10.45, 36.45], date: "1943-05-12", to: "1943-05-13", kind: "surrender", text: "Von Arnim surrenders towards noon on 12 May north of Ste. Marie-du-Zit; Messe capitulates on the 13th.", source: `${HOWE}, p. 665; ${RAF}, p. 272` },
      ],
    },
  ],
  hqs: [],
  bases: [
    { force: "allies", kind: "port", name: "Alexandria, the Mediterranean Fleet's base", label: "Alexandria", at: [29.88, 31.2], source: `${P1}, pp. 9–10, 74–79 (Alexandria as the fleet base)` },
    { force: "allies", kind: "airfield", name: "Malta", label: "Malta", at: [14.45, 35.86], source: `${P2}, chapter III (pp. 43–44)` },
    { force: "axis", kind: "port", name: "Tripoli, the Axis armies' main port", label: "Tripoli", at: [13.18, 32.89], to: "1943-01-23", source: `${P2}, chapter VI (pp. 107–110: the bombardment of Tripoli)` },
    { force: "allies", kind: "port", name: "Tobruk harbour, worked for the Army after its capture", label: "Tobruk", at: [23.98, 32.07], from: "1941-01-22", to: "1942-06-21", source: `${P1}, pp. 289, 293` },
  ],
};

const scene: Scene = {
  id: "north-africa",
  kind: "operational",
  forces: recordById("north-africa")!.forces,
  sources: [
    { title: "The Mediterranean and Middle East, Volume I: The Early Successes against Italy (to May 1941)", author: "I. S. O. Playfair and others", year: 1954, kind: "official", page: "pp. 209–210, 265–293, 358–365", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-I/index.html" },
    { title: "The Mediterranean and Middle East, Volume II: The Germans Come to the Help of Their Ally (1941)", author: "I. S. O. Playfair and others", year: 1956, kind: "official", page: "pp. 25, 34–35, 159–171, 326 (chronology)", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-II/index.html" },
    { title: "Royal Air Force 1939–1945, Volume II: The Fight Avails", author: "Denis Richards and Hilary St G. Saunders", year: 1954, kind: "official", page: "pp. 174–188, 198–242, 263–272", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-RAF-II/index.html" },
    { title: "Northwest Africa: Seizing the Initiative in the West", author: "George F. Howe", year: 1957, kind: "official", page: "pp. 97–255, 337–344, 438–481, 538, 576, 646–666 and maps 6, 7, 8, 19, 21", url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-NWA/index.html" },
    { title: "North African campaign", kind: "web", url: "https://en.wikipedia.org/wiki/North_African_campaign" },
  ],
  summary:
    "Italy declared war on 10 June 1940 with armies in Libya facing a small British force in Egypt. The Italian advance to Sidi Barrani in September 1940 was routed by Operation Compass, which took Cyrenaica by February 1941; Rommel's Afrika Korps then drove the British back to the Egyptian frontier, leaving Tobruk besieged. The desert war swung back and forth through 1941 and 1942, until the Eighth Army's victory at El Alamein in November 1942 coincided with the Anglo-American landings in French North Africa. Caught between the two, the Axis armies were driven into Tunisia.",
  outcome:
    "Allied victory. The last Axis forces in Africa surrendered on 12–13 May 1943; the last week of the fighting brought about 275,000 prisoners into Allied custody (Howe, pp. 665–666; Richards and Saunders, p. 272).",
  aftermath:
    "North Africa became the base for the invasions of Sicily in July 1943 and of Italy in September. French North Africa, under Darlan and then Giraud, rejoined the war on the Allied side.",
  civilians:
    "The coastal towns of Libya and Egypt — Tobruk, Benghazi, Bardia, Mersa Matruh — were bombed and changed hands several times, and Benghazi and Tripoli were bombed again and again as Axis supply ports. The minefields of El Alamein have killed and injured civilians in Egypt ever since.",
  phases: [
    { date: "1940-06-10", title: "Italy declares war", text: "Italy declares war on Britain and France. Its armies in Libya face a small British force in Egypt and, until France's armistice later in June, the French in Tunisia." },
    { date: "1940-09-13", title: "Italy invades Egypt", text: "The Italian Tenth Army crosses the frontier on 13 September and on the 16th occupies Sidi Barrani, where it halts and builds a chain of fortified camps (Playfair I, pp. 209–210). French North Africa is now under the Vichy government." },
    { date: "1940-12-09", title: "Operation Compass", text: "A small British and Indian force breaks through the Italian camps at Sidi Barrani (9–11 December). The 6th Australian Division takes Bardia on 5 January and Tobruk on 22 January (Playfair I, pp. 265–293)." },
    { date: "1941-02-07", title: "Beda Fomm", text: "Cutting across the desert, Combe Force and the 7th Armoured Division trap the Italian Tenth Army at Beda Fomm, where it surrenders on 7 February; El Agheila is occupied next day (Playfair I, pp. 358–365)." },
    { date: "1941-04-11", title: "Rommel and Tobruk", text: "Rommel's Afrika Korps and the Italians strike at the end of March: Mersa Brega falls on 1 April and Benghazi on the 3rd, and by 11 April the Axis are at Bardia and Sollum with Tobruk invested behind them (Playfair II, pp. 25, 34–35, 326). British attacks on the frontier in May (Brevity) and June (Battleaxe) fail." },
    { date: "1941-11-18", title: "Operation Crusader", text: "The Eighth Army attacks on 18 November; after weeks of tank fighting round Sidi Rezegh, Tobruk is relieved and the Axis armies fall back across Cyrenaica (Richards and Saunders, pp. 174–177)." },
    { date: "1942-01-06", title: "Back to El Agheila", text: "On 6 January the Axis withdraw from Agedabia to El Agheila. Bardia falls on 2 January and the Halfaya garrison, bypassed on the frontier, surrenders on the 17th (Richards and Saunders, p. 180)." },
    { date: "1942-02-14", title: "The Gazala line", text: "Rommel strikes again on 21 January and retakes Benghazi; by mid-February the front settles on the line from Gazala to Bir Hakim (Richards and Saunders, pp. 184–188). On 26 May he attacks round its southern end." },
    { date: "1942-06-21", title: "Tobruk falls", text: "After the Gazala battles the Eighth Army falls back; Tobruk, surrounded on the 20th, falls on 21 June, and on the 24th the Axis armour enters Egypt (Richards and Saunders, pp. 209–210)." },
    { date: "1942-07-01", title: "First Alamein", text: "Auchinleck stands on the line from El Alamein to the Qattara Depression and stops the Axis advance in July; Rommel's last attempt, at Alam Halfa at the end of August, is held (Richards and Saunders, pp. 210–212, 229–230)." },
    { date: "1942-10-23", title: "Second Alamein", text: "Montgomery's Eighth Army attacks on the night of 23 October; the Axis line breaks on 4 November and the Panzer Army retreats (Richards and Saunders, pp. 234–238)." },
    { date: "1942-11-08", title: "Torch", text: "British and American forces land at Casablanca, Oran and Algiers; the French resist for up to three days before Admiral Darlan orders a cease-fire. German aircraft land at Tunis on the 9th. In the desert the Eighth Army retakes Tobruk on 13 November (Howe, pp. 97–255; Richards and Saunders, p. 242)." },
    { date: "1942-12-16", title: "Into Tunisia and Tripolitania", text: "The Axis pour troops into Tunisia; the first Allied drive on Tunis is stopped at Tebourba and Djedeida in late November, and a second, opened at Longstop Hill on 22 December, is put off in the rains. In Libya Rommel makes a show of fight at El Agheila, and in mid-December the Eighth Army sweeps into Tripolitania (Howe, chapters XV–XVII; Richards and Saunders, p. 242)." },
    { date: "1943-01-23", title: "Tripoli", text: "The Eighth Army enters Tripoli on 23 January. In Tunisia the First Army, the French and the American II Corps hold a front from Cap Serrat to Gafsa; Rommel strikes through Kasserine in February and is turned back, and in March the Eighth Army breaks the Mareth Line (Howe, chapters XXIII–XXVII)." },
    { date: "1943-04-07", title: "The fronts join", text: "On 7 April patrols of the American II Corps meet the Eighth Army east of El Guettar, joining the Allied fronts. The Axis fall back into the north-eastern corner of Tunisia; Tunis and Bizerte fall on 7 May (Howe, pp. 576, 646–653)." },
    { date: "1943-05-13", title: "Surrender", text: "Von Arnim surrenders on 12 May and Messe on the 13th: the war in Africa is over (Howe, p. 665)." },
  ],
  data,
};

export default scene;
