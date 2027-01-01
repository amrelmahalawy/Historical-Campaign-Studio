/*
  The Battle of Crete (Operation Mercury), 20 May – 1 June 1941 (spec §11,
  "Operational"; plan Task 8i1).

  The catalogue lists this record as tactical, but the battle was fought in
  three separate sectors along 250 km of coast over twelve days, so it is
  drawn as an operational map of the whole island (the change is proposed in
  the batch report).

  Ground: the German airheads of 20 and 22 May are drawn by hand round the
  dropping zones and the places the DA Pam 20-260 and Playfair vol. II name:
  schematic, about 5 km. The areas of 27 and 29 May are rougher, about
  10–20 km; west of Maleme on 27 May the German ground is inferred. On
  29 May only the places the sources name are shaded; the rest of the island
  is left unshaded, held by neither side in any sense the sources record.
  Arrows are schematic.

  The Cretans who took up arms are a resistance group with no mapped zone.
  The German reprisals against Cretan villages after the battle are stated in
  the aftermath with their dates and sources; nothing is animated.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import {
  CR_ALL,
  CR_HERAKLION_29_MAY,
  CR_HERAKLION_EAST,
  CR_HERAKLION_WEST,
  CR_LAND,
  CR_MALEME_WEST,
  CR_PRISON_VALLEY,
  CR_RETIMO_ALLIED,
  CR_RETIMO_POCKET,
  CR_SITIA,
  CR_SPHAKIA,
  CR_WEST_22_MAY,
  CR_WEST_27_MAY,
  CR_WEST_29_MAY,
} from "./geo/battle-of-crete";

const DAPAM = "The German Campaigns in the Balkans (Spring 1941), DA Pam 20-260 (1953)";
const PF = "Playfair, The Mediterranean and Middle East, vol. II (HMSO 1956)";
const WIKI = "Wikipedia, 'Battle of Crete'";
const HAND = "drawn by hand: schematic, about 5 km";

const data: OperationalData = {
  bbox: { lon0: 23.4, lon1: 26.4, lat0: 34.8, lat1: 35.8 },
  land: CR_LAND,
  rivers: [],
  labels: [
    { text: "Aegean Sea", at: [24.9, 35.7], kind: "sea" },
    { text: "Libyan Sea", at: [25.2, 34.88], kind: "sea" },
    { text: "CRETE", at: [24.9, 35.15], kind: "country" },
    { text: "White Mountains", at: [24.0, 35.3], kind: "region" },
    { text: "Mesara", at: [24.9, 35.03], kind: "region" },
  ],
  cities: [
    { name: "Canea", at: [24.02, 35.51], capital: true },
    { name: "Maleme", at: [23.83, 35.53] },
    { name: "Galatas", at: [23.97, 35.49] },
    { name: "Suda", at: [24.08, 35.49] },
    { name: "Retimo", at: [24.47, 35.37] },
    { name: "Heraklion", at: [25.13, 35.34] },
    { name: "Sphakia", at: [24.14, 35.2] },
    { name: "Kastelli", at: [23.65, 35.49] },
    { name: "Sitia", at: [26.1, 35.21] },
    { name: "Tymbaki", at: [24.77, 35.07] },
  ],
  phases: [
    {
      date: "1941-05-20",
      source: `Allied ground: the whole island. German airheads west of the Tavronitis and in the Prison Valley, by Retimo airfield and either side of Heraklion (${PF}, pp. 131–133 and Map 11; ${DAPAM}, pp. 129–132), ${HAND}`,
      front: {
        axis: [CR_MALEME_WEST, CR_PRISON_VALLEY, CR_RETIMO_POCKET, CR_HERAKLION_WEST, CR_HERAKLION_EAST],
        allies: [CR_ALL, CR_MALEME_WEST, CR_PRISON_VALLEY, CR_RETIMO_POCKET, CR_HERAKLION_WEST, CR_HERAKLION_EAST],
      },
      moves: [
        { force: "axis", formation: "Assault Regiment by glider and parachute on Maleme", path: [[23.9, 35.8], [23.83, 35.65], [23.79, 35.54]] },
        { force: "axis", formation: "3rd Parachute Regiment into the Prison Valley", path: [[24.05, 35.8], [23.98, 35.6], [23.92, 35.47]] },
        { force: "axis", formation: "Parachute regiment on Retimo (afternoon)", path: [[24.62, 35.8], [24.61, 35.55], [24.6, 35.4]] },
      ],
      battles: [
        { name: "Maleme and Hill 107", at: [23.83, 35.52], date: "1941-05-20", to: "1941-05-21", text: "Gliders and some 2,000 parachutists landed from 0800 round Maleme airfield and Canea, many into strong fire; by 1700 on the 21st the Germans had driven the New Zealanders from Maleme and the hills over the airfield.", source: `${DAPAM}, pp. 129–130, 135; ${PF}, p. 132` },
        { name: "Heraklion drop", at: [25.18, 35.34], date: "1941-05-20", kind: "air", text: "A parachute regiment dropped between 1500 and 1630 into heavy British fire and failed to take the airfield, the town or the port.", source: `${DAPAM}, p. 132` },
        { name: "Retimo drop", at: [24.6, 35.37], date: "1941-05-20", kind: "air", text: "A parachute regiment dropped in the afternoon round Retimo airfield and failed to take it.", source: `${DAPAM}, p. 132` },
        { name: "Seaborne convoy destroyed", at: [23.75, 35.75], date: "1941-05-21", text: "At 2300 on 21 May, rounding Cape Spatha, the first convoy of motor sailers carrying mountain troops met a British naval force, which sank most of it; the second convoy was recalled.", source: `${DAPAM}, p. 133` },
      ],
    },
    {
      date: "1941-05-22",
      source: `German airhead from the Tavronitis past Maleme to the Prison Valley after Maleme fell on 21 May (${DAPAM}, p. 135; ${PF}, pp. 129, 140); Retimo and Heraklion pockets as on 20 May; ${HAND}`,
      front: {
        axis: [CR_WEST_22_MAY, CR_RETIMO_POCKET, CR_HERAKLION_WEST, CR_HERAKLION_EAST],
        allies: [CR_ALL, CR_WEST_22_MAY, CR_RETIMO_POCKET, CR_HERAKLION_WEST, CR_HERAKLION_EAST],
      },
      moves: [
        { force: "axis", formation: "Build-up by air at Maleme", path: [[23.85, 35.8], [23.84, 35.65], [23.83, 35.55]] },
        { force: "axis", formation: "Group West attacks toward Galatas", path: [[23.88, 35.5], [23.93, 35.49], [23.96, 35.485]] },
      ],
      battles: [
        { name: "Galatas", at: [23.97, 35.49], date: "1941-05-25", text: "Group West's assault in the afternoon of 25 May broke the 10th New Zealand Brigade's front; Galatas was retaken by a counter-attack of two companies and two light tanks, letting the division draw back.", source: `${PF}, p. 141` },
      ],
    },
    {
      date: "1941-05-27",
      source: `German-held: the north coast to Canea and Suda Bay, entered on 26–27 May (${DAPAM}, p. 137), drawn by hand: approximate, about 10–20 km; west of Maleme inferred. Retimo and Heraklion pockets as before`,
      front: {
        axis: [CR_WEST_27_MAY, CR_RETIMO_POCKET, CR_HERAKLION_WEST, CR_HERAKLION_EAST],
        allies: [CR_ALL, CR_WEST_27_MAY, CR_RETIMO_POCKET, CR_HERAKLION_WEST, CR_HERAKLION_EAST],
      },
      moves: [
        { force: "axis", formation: "Mountain troops outflank Canea toward Suda Bay", path: [[23.95, 35.45], [24.04, 35.46], [24.1, 35.48]] },
        { force: "allies", formation: "Retreat over the mountains to Sphakia", path: [[24.12, 35.45], [24.15, 35.32], [24.14, 35.23]] },
      ],
      battles: [
        { name: "Canea and Suda Bay", at: [24.04, 35.5], date: "1941-05-26", to: "1941-05-27", kind: "occupation", text: "Having outflanked the British positions east of Maleme on D plus 5, the mountain troops entered Canea, the capital, and occupied Suda Bay on the next day after a forced march across the mountains.", source: `${DAPAM}, p. 137` },
        { name: "Suda (42nd Street)", at: [24.1, 35.48], date: "1941-05-27", text: "A sharp encounter near Suda ended in a spirited counter-attack that held the Germans off the line of retreat.", source: `${PF}, p. 143; name from ${WIKI}` },
      ],
    },
    {
      date: "1941-05-29",
      source: `Axis-held: the north coast to Retimo, reached on 29 May, Heraklion, taken on 29 May after its garrison left in the night, and the Italian landing at Sitia on 28 May (${DAPAM}, pp. 137–139; ${PF}, p. 143). Allied: Campbell's force at Retimo (surrendered 30 May, ${PF}, p. 142) and the rear guards on the road to Sphakia. Drawn by hand: approximate, about 10–20 km; the rest of the island unshaded`,
      front: {
        axis: [CR_WEST_29_MAY, CR_RETIMO_ALLIED, CR_HERAKLION_29_MAY, CR_SITIA],
        allies: [CR_SPHAKIA, CR_RETIMO_ALLIED],
      },
      moves: [
        { force: "axis", formation: "Motorized reconnaissance along the coast to Retimo and Heraklion", path: [[24.2, 35.42], [24.4, 35.38], [24.52, 35.38]] },
        { force: "axis", formation: "Italian landing at Sitia", path: [[26.12, 35.8], [26.11, 35.5], [26.1, 35.26]] },
        { force: "axis", formation: "Mountain battalion in pursuit toward Sphakia", path: [[24.12, 35.47], [24.13, 35.42], [24.14, 35.38]] },
      ],
      battles: [
        { name: "Heraklion evacuated", at: [25.13, 35.36], date: "1941-05-28", to: "1941-05-29", text: "Ordered on 27 May, the 14th Infantry Brigade embarked on the night of 28/29 May with 4,000 men, never having lost the airfield; 800 of them were killed, wounded or captured at sea. The Germans closed in at daybreak and found the positions empty.", source: `${PF}, pp. 142–143; ${DAPAM}, pp. 137–139` },
        { name: "Retimo surrenders", at: [24.6, 35.37], date: "1941-05-30", kind: "surrender", text: "Lieut-Colonel Campbell's force, isolated since the first days and never reached by the order to withdraw, surrendered on 30 May, short of ammunition and with one day's rations left.", source: `${PF}, pp. 133, 142` },
        { name: "Sphakia", at: [24.14, 35.21], date: "1941-05-28", to: "1941-06-01", kind: "surrender", text: "Night lifts from the tiny beach: 700 men on 28/29 May, 6,000 by 3.20 a.m. on 30 May, and nearly 4,000 on 31 May/1 June, the last night; some 5,000 men were left behind and surrendered.", source: `${PF}, pp. 142–146` },
      ],
    },
    {
      date: "1941-06-01",
      source: `The whole island Axis-held: German forces reached the south coast on 1 June (${DAPAM}, p. 139)`,
      front: { axis: [CR_ALL] },
      moves: [{ force: "axis", formation: "German forces reach the south coast", path: [[24.14, 35.36], [24.15, 35.28], [24.15, 35.23]] }],
      battles: [
        { name: "End of the battle", at: [24.4, 35.25], date: "1941-06-01", kind: "surrender", text: "The Germans reached the south coast on 1 June. The British evacuated about 14,800 of a garrison of 27,500 by the DA Pam's count (Playfair: roughly 18,000 of just over 32,000 reached Egypt); the 14,000 Greek troops were left behind.", source: `${DAPAM}, pp. 139–141; ${PF}, pp. 146–147` },
      ],
    },
  ],
  hqs: [
    { force: "axis", name: "Generalmajor Ringel, commanding the German forces in the Maleme airhead (Group West)", label: "Ringel", at: [23.84, 35.52], from: "1941-05-22", to: "1941-05-26", source: `${DAPAM}, p. 135 (Ringel took command in the Maleme airhead on 22 May); ${PF}, p. 141. Its end, when the fighting moved on to Canea, is inferred` },
  ],
  bases: [
    { force: "allies", kind: "airfield", name: "Maleme airfield", at: [23.83, 35.54], from: "1941-05-20", to: "1941-05-21", source: `${PF}, p. 121 (the landing ground); ${DAPAM}, p. 135 (lost on 21 May)` },
    { force: "axis", kind: "airfield", name: "Maleme airfield (German)", label: "Maleme (German)", at: [23.83, 35.54], from: "1941-05-22", to: "1941-06-01", source: `${DAPAM}, pp. 135–137 (the mountain troops air-landed there; parachute companies formed there for Heraklion)` },
    { force: "allies", kind: "airfield", name: "Retimo airfield", at: [24.6, 35.37], from: "1941-05-20", to: "1941-05-30", source: `${PF}, pp. 123, 142` },
    { force: "allies", kind: "airfield", name: "Heraklion airfield", at: [25.18, 35.34], from: "1941-05-20", to: "1941-05-28", source: `${PF}, p. 142 (never lost by the 14th Infantry Brigade)` },
    { force: "allies", kind: "port", name: "Suda Bay", at: [24.12, 35.49], from: "1941-05-20", to: "1941-05-26", source: `${PF}, pp. 121–122 (the naval fuelling base)` },
    { force: "axis", kind: "port", name: "Suda Bay (German)", label: "Suda (German)", at: [24.12, 35.49], from: "1941-05-27", to: "1941-06-01", source: `${DAPAM}, p. 139 (German supplies landed at Suda Bay without interference)` },
    { force: "allies", kind: "port", name: "Sphakia beach", at: [24.14, 35.2], from: "1941-05-28", to: "1941-06-01", source: `${PF}, pp. 142–146` },
  ],
  partisans: [
    {
      force: "cretans",
      name: "Cretans who took up arms",
      from: "1941-05-20",
      to: "1941-06-01",
      source: `${DAPAM}, pp. 123, 137; ${WIKI}`,
      actions: [
        { date: "1941-05-20", at: [23.65, 35.49], kind: "ambush", name: "Kastelli", text: "The 1st Greek Regiment, with armed civilians, routed a detachment of German paratroopers dropped near Kastelli (the day is inferred from the drop of 20 May).", source: WIKI },
        { date: "1941-05-25", to: "1941-05-26", at: [23.95, 35.4], kind: "ambush", name: "Armed bands in the mountains", text: "As the mountain troops outflanked the British positions east of Maleme, armed bands of Cretans fought fiercely in the mountains.", source: `${DAPAM}, p. 137` },
      ],
    },
  ],
  civilians: [
    { kind: "bombed", name: "Heraklion", at: [25.13, 35.34], date: "1941-05-21", text: "Heraklion was heavily bombed on 21 May. The Cretans had already suffered heavily from air raids before the invasion; the island had a civil population of about 400,000. No casualty figure is given in the sources read.", source: `${WIKI}; ${DAPAM}, p. 123; ${PF}, p. 122` },
  ],
};

const scene: Scene = {
  id: "battle-of-crete",
  kind: "operational",
  forces: recordById("battle-of-crete")!.forces,
  sources: [
    { title: "The German Campaigns in the Balkans (Spring 1941), DA Pam 20-260", author: "US Department of the Army", year: 1953, kind: "official", page: "pp. 119–141 (ch. 21), Map 7; read on HyperWar", url: "https://www.ibiblio.org/hyperwar/ETO/East/Balkans/Campaigns/index.html" },
    { title: "The Mediterranean and Middle East, vol. II", author: "I. S. O. Playfair et al. (HMSO)", year: 1956, kind: "official", page: "ch. VII, pp. 121–147, Map 11; read on HyperWar (UK-Med-II)", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-II/" },
    { title: "Battle of Crete", kind: "web", url: "https://en.wikipedia.org/wiki/Battle_of_Crete" },
  ],
  summary:
    "After the evacuation from Greece, Crete was held by about 27,500 British and Commonwealth troops and 14,000 Greeks under General Freyberg, many of them disorganized men saved from Greece with only small arms (DA Pam 20-260, p. 123). On 20 May 1941 General Student's XI Air Corps attacked from the air: gliders and parachutists in the morning at Maleme and Canea, and in the afternoon at Retimo and Heraklion (pp. 126–132).",
  outcome:
    "German victory. The airborne troops took heavy losses and failed everywhere on the first day, but held on west of Maleme; the airfield fell on 21 May and the 5th Mountain Division was flown in, while the Royal Navy destroyed the seaborne convoy. Canea and Suda fell on 26–27 May and Freyberg's force retreated over the mountains to Sphakia. About 14,800 men were evacuated by the DA Pam's count (Playfair: roughly 18,000 reached Egypt); Playfair gives nearly 1,800 British killed and about 12,000 taken prisoner, and Royal Navy losses of 1,828 killed (p. 147). German losses are disputed: German reports give 3,986 to 6,453; some 350 aircraft were lost or damaged (DA Pam 20-260, pp. 139–141).",
  aftermath:
    "The German losses ended large airborne operations for the rest of the war. On 2 June men of Kondomari were shot by a firing squad; on 3 June the village of Kandanos was razed and about 180 of its inhabitants killed; between 2 June and 1 August 195 people from Alikianos and its vicinity were killed in mass shootings (Wikipedia, 'Battle of Crete'). Cretan resistance continued through the occupation.",
  phases: [
    { date: "1941-05-20", title: "Mercury", text: "After two hours of bombing, gliders and parachutists land from 0800 round Maleme airfield and Canea and in the Prison Valley; in the afternoon a parachute regiment drops at Retimo and another at Heraklion. Everywhere they meet strong fire; none of the objectives is taken on the first day (Playfair, vol. II, p. 132; DA Pam 20-260, pp. 129–132)." },
    { date: "1941-05-22", title: "Maleme", text: "By 1700 on 21 May the Germans hold Maleme and the hills over the airfield, and the German build-up by air begins there, progressing rapidly. That night the Royal Navy destroys the first seaborne convoy off Cape Spatha. On 22 May Ringel takes command of Group West; on the 25th its assault on Galatas is thrown back by a counter-attack (DA Pam 20-260, pp. 133–135; Playfair, pp. 129, 140–141)." },
    { date: "1941-05-27", title: "Canea and Suda", text: "On 26 May Freyberg reports that Crete is lost; the retreat to Sphakia begins on the 27th and the evacuation is authorised. The mountain troops enter Canea and occupy Suda Bay (Playfair, vol. II, pp. 141–142; DA Pam 20-260, p. 137)." },
    { date: "1941-05-29", title: "Evacuation", text: "Heraklion's garrison is taken off on the night of 28/29 May, and the first men leave Sphakia. German reconnaissance reaches Retimo on the 29th and Heraklion; an Italian force lands at Sitia on the 28th. Cut off at Retimo, Campbell's force surrenders on 30 May (DA Pam 20-260, p. 139; Playfair, pp. 142–143)." },
    { date: "1941-06-01", title: "The end", text: "The last lift from Sphakia sails on the night of 31 May/1 June with nearly 4,000 men; some 5,000 are left behind. German forces reach the south coast on 1 June (Playfair, vol. II, p. 146; DA Pam 20-260, p. 139)." },
  ],
  data,
};

export default scene;
