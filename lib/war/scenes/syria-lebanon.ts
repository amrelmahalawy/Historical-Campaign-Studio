/*
  The Syria–Lebanon campaign, 8 June – 14 July 1941 (spec §11, "Operational"; plan Task 8i1).

  The ground is the French Mandate (Syria and Lebanon, with the Golan as it was in 1941). The lines between Allied and
  Vichy ground are drawn by hand through the places Playfair (vol. II, ch. X) names on each date: approximate in the
  south, schematic in the desert, where Palmyra and the Euphrates valley are shown as the small areas the columns took.
  No map of the campaign was opened. German air support to Vichy is part of the Vichy force (as the catalogue gives it).
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import {
  SL_ALLIED_13_JUN, SL_ALLIED_21_JUN, SL_ALLIED_3_JUL, SL_ALLIED_9_JUL, SL_EUPHRATES_3_JUL, SL_EUPHRATES_9_JUL, SL_LAND,
  SL_MANDATE_1941, SL_PALMYRA, SL_VICHY_13_JUN, SL_VICHY_21_JUN, SL_VICHY_3_JUL, SL_VICHY_9_JUL,
} from "./geo/syria-lebanon";

const PF = "Playfair, The Mediterranean and Middle East, vol. II (HMSO 1956)";
const LINE = `drawn by hand through the places named in ${PF}, ch. X: approximate, about 10 km in the south, schematic in the desert`;

const data: OperationalData = {
  bbox: { lon0: 34.5, lon1: 42.5, lat0: 32, lat1: 37.5 },
  land: SL_LAND,
  rivers: [],
  labels: [
    { text: "SYRIA", at: [38.6, 35.3], kind: "country" },
    { text: "LEBANON", at: [35.75, 34.05], kind: "country" },
    { text: "PALESTINE", at: [35.1, 32.35], kind: "country" },
    { text: "TRANSJORDAN", at: [37.2, 32.25], kind: "country" },
    { text: "IRAQ", at: [41.8, 33.4], kind: "country" },
    { text: "TURKEY", at: [38.5, 37.3], kind: "country" },
    { text: "Mediterranean Sea", at: [34.9, 34.9], kind: "sea" },
    { text: "Jebel Druse", at: [36.75, 32.7], kind: "region" },
    { text: "Syrian Desert", at: [39.3, 33.6], kind: "region" },
  ],
  cities: [
    { name: "Damascus", at: [36.29, 33.51], capital: true },
    { name: "Beirut", at: [35.5, 33.89] },
    { name: "Sidon", at: [35.37, 33.56] },
    { name: "Tyre", at: [35.2, 33.27] },
    { name: "Merjayun", at: [35.59, 33.36] },
    { name: "Kuneitra", at: [35.82, 33.12] },
    { name: "Deraa", at: [36.1, 32.62] },
    { name: "Rayak", at: [36.0, 33.85] },
    { name: "Homs", at: [36.72, 34.73] },
    { name: "Tripoli", at: [35.84, 34.44] },
    { name: "Aleppo", at: [37.16, 36.2] },
    { name: "Palmyra", at: [38.27, 34.56] },
    { name: "Deir ez Zor", at: [40.14, 35.33] },
    { name: "Haifa", at: [34.99, 32.82] },
  ],
  phases: [
    {
      date: "1941-06-08",
      source: `The French Mandate before the invasion; the frontier crossed on 8 June (${PF}, pp. 206–207)`,
      front: { vichy: [SL_MANDATE_1941] },
      moves: [
        { force: "allies", formation: "7th Australian Division on the coast road", path: [[35.15, 33.08], [35.22, 33.25], [35.27, 33.38]] },
        { force: "allies", formation: "25th Australian Brigade on Merjayun", path: [[35.57, 33.12], [35.6, 33.25], [35.6, 33.33]] },
        { force: "allies", formation: "5th Indian Brigade and the Free French on Damascus", path: [[35.95, 32.45], [36.1, 32.65], [36.18, 32.95], [36.22, 33.25]] },
      ],
      battles: [
        { name: "The Litani", at: [35.25, 33.33], date: "1941-06-08", to: "1941-06-10", text: "Heavy surf stopped the Commando landing meant to seize the Litani bridge on 8 June; landed next night, it found the bridge already destroyed and lost nearly half its men. Early on 10 June the 21st Australian Brigade crossed by a pontoon bridge and overran the remaining defenders.", source: `${PF}, p. 208` },
        { name: "Deraa", at: [36.1, 32.62], date: "1941-06-08", kind: "occupation", text: "The 5th Indian Brigade quickly secured Deraa and by nightfall was held fifteen miles farther north at Sheikh Meskine; that night the Vichy troops left Kuneitra.", source: `${PF}, p. 207` },
      ],
    },
    {
      date: "1941-06-13",
      source: `The end of the first phase, 13 June: the advance held on all three lines (${PF}, pp. 207–209); ${LINE}`,
      front: { vichy: [SL_VICHY_13_JUN], allies: [SL_ALLIED_13_JUN] },
      moves: [{ force: "allies", formation: "25th Australian Brigade over the hills to Jezzine", path: [[35.6, 33.36], [35.6, 33.45], [35.58, 33.53]] }],
      battles: [
        { name: "Kissoue", at: [36.23, 33.37], date: "1941-06-11", to: "1941-06-12", text: "The Free French, taking up the advance, reached a defended position at Kissoue only ten miles from Damascus; attacks on it on 11 and 12 June failed.", source: `${PF}, p. 207` },
        { name: "Merjayun", at: [35.59, 33.36], date: "1941-06-11", text: "Taken by the 25th Australian Brigade on the afternoon of 11 June; cavalry sent on toward Rayak soon met stiff opposition.", source: `${PF}, p. 208` },
        { name: "Sidon", at: [35.4, 33.52], date: "1941-06-12", text: "By the evening of the 12th the coastal advance was in contact with the enemy at Sidon; the Vichy destroyers had shelled the Australians at the Litani.", source: `${PF}, p. 209` },
      ],
    },
    {
      date: "1941-06-21",
      source: `The end of the second phase: Sidon and Damascus taken, Kuneitra and Ezraa retaken, Merjayun in Vichy hands (${PF}, p. 213); ${LINE}`,
      front: { vichy: [SL_VICHY_21_JUN], allies: [SL_ALLIED_21_JUN] },
      moves: [
        { force: "allies", formation: "5th Indian Brigade to Mezze", path: [[36.22, 33.37], [36.2, 33.45], [36.22, 33.5]] },
        { force: "allies", formation: "Habforce toward Palmyra", path: [[40.3, 33.2], [39.4, 33.8], [38.55, 34.4]] },
      ],
      battles: [
        { name: "Kissoue", at: [36.23, 33.37], date: "1941-06-15", text: "Brigadier Lloyd's attack in the morning of 15 June caught the defence off its guard; two counter-attacks were beaten off.", source: `${PF}, p. 210` },
        { name: "Sidon", at: [35.37, 33.56], date: "1941-06-14", to: "1941-06-15", kind: "occupation", text: "The attack on Sidon was repeated on the 14th with a naval bombardment, and the town was occupied.", source: `${PF}, p. 213` },
        { name: "Merjayun lost", at: [35.59, 33.36], date: "1941-06-15", text: "While most of its small garrison was in the Hermon foothills, the enemy attacked Merjayun from the north and took it; two hasty attacks to retake it failed.", source: `${PF}, p. 211` },
        { name: "Kuneitra and Ezraa", at: [35.82, 33.12], date: "1941-06-15", to: "1941-06-18", text: "Vichy forces drove the Transjordan Frontier Force out of Ezraa and attacked Kuneitra, held by the 1st Royal Fusiliers; both were retaken, the Queen's reaching Kuneitra on the evening of 17 June.", source: `${PF}, pp. 210–211` },
        { name: "Jezzine", at: [35.58, 33.54], date: "1941-06-15", to: "1941-06-18", text: "The 2/31st Australian Battalion, repeatedly attacked at Jezzine, held its ground.", source: `${PF}, p. 213` },
        { name: "Mezze", at: [36.22, 33.5], date: "1941-06-19", to: "1941-06-20", text: "The 5th Indian Brigade made a dart at Mezze, the Damascus airfield, and cut the Beirut road; through the 19th and 20th the enemy tried to retake Mezze. The two Indian battalions lost 738 officers and men.", source: `${PF}, p. 212` },
        { name: "Damascus", at: [36.29, 33.51], date: "1941-06-21", kind: "surrender", text: "The civil authorities met the Free French on the southern outskirts ready to surrender the city; that afternoon General Legentilhomme made his formal entry as Military Governor.", source: `${PF}, pp. 212–213` },
      ],
    },
    {
      date: "1941-07-03",
      source: `Merjayun retaken by 24 June, Nebek by the end of June, Palmyra and Deir ez Zor on 3 July (${PF}, pp. 215–217); ${LINE}`,
      front: { vichy: [SL_VICHY_3_JUL, SL_PALMYRA, SL_EUPHRATES_3_JUL], allies: [SL_ALLIED_3_JUL, SL_PALMYRA, SL_EUPHRATES_3_JUL] },
      moves: [
        { force: "allies", formation: "10th Indian Division up the Euphrates", path: [[41.3, 34.25], [40.9, 34.5], [40.3, 35.2]] },
        { force: "allies", formation: "7th Australian Division toward Damour", path: [[35.4, 33.58], [35.43, 33.63], [35.45, 33.67]] },
      ],
      battles: [
        { name: "Merjayun retaken", at: [35.59, 33.36], date: "1941-06-24", text: "By 24 June the Australians, joined by the 2nd King's Own, had taken several villages and reoccupied Merjayun; an advance toward Rayak failed.", source: `${PF}, p. 215` },
        { name: "Palmyra", at: [38.27, 34.56], date: "1941-06-21", to: "1941-07-03", kind: "surrender", text: "The 4th Cavalry Brigade, exposed in the open desert to air attack for a fortnight, invested Palmyra; early on 3 July the greatly outnumbered garrison surrendered with the post at T.3 nearby: 187 prisoners, including 48 airmen.", source: `${PF}, pp. 213, 216` },
        { name: "Deir ez Zor", at: [40.14, 35.33], date: "1941-07-03", text: "The attacks on the bridge and track centre of Deir ez Zor were made in the morning of 3 July and succeeded at once.", source: `${PF}, p. 217` },
      ],
    },
    {
      date: "1941-07-09",
      source: `Damour taken on 9 July; Raqqa reached by 5 July (${PF}, pp. 217–220); ${LINE}`,
      front: { vichy: [SL_VICHY_9_JUL, SL_PALMYRA, SL_EUPHRATES_9_JUL], allies: [SL_ALLIED_9_JUL, SL_PALMYRA, SL_EUPHRATES_9_JUL] },
      moves: [
        { force: "allies", formation: "Habforce toward Homs", path: [[38.25, 34.6], [37.6, 34.6], [37.05, 34.6]] },
        { force: "allies", formation: "7th Australian Division on Beirut", path: [[35.46, 33.73], [35.47, 33.78], [35.48, 33.82]] },
      ],
      battles: [
        { name: "Damour", at: [35.45, 33.72], date: "1941-07-05", to: "1941-07-09", text: "The crossing of the Damour began at midnight 5/6 July; a thrust from the south on the 8th failed in the banana groves, but early on the 9th the defence crumbled, Damour was captured and a general French withdrawal began.", source: `${PF}, pp. 219–220` },
        { name: "Raqqa", at: [39.01, 35.95], date: "1941-07-05", kind: "occupation", text: "Part of the 21st Indian Brigade Group pushed seventy-five miles up the Euphrates from Deir ez Zor to Raqqa, with advanced elements as far as Jerablus on the Turkish border.", source: `${PF}, p. 217` },
        { name: "Furqlus", at: [37.05, 34.6], date: "1941-07-07", kind: "occupation", text: "The 4th Cavalry Brigade entered Furqlus, twenty miles from Homs; the campaign ended with Habforce east and south of Homs.", source: `${PF}, pp. 216–217` },
      ],
    },
    {
      date: "1941-07-12",
      source: `The cease-fire of midnight 11/12 July (${PF}, p. 221); the ground as on 9 July, ${LINE}`,
      front: { vichy: [SL_VICHY_9_JUL, SL_PALMYRA, SL_EUPHRATES_9_JUL], allies: [SL_ALLIED_9_JUL, SL_PALMYRA, SL_EUPHRATES_9_JUL] },
      moves: [],
      battles: [
        { name: "Khalde", at: [35.49, 33.78], date: "1941-07-10", text: "Stiff opposition at Khalde, five miles from Beirut, was overcome by the 2/5th Battalion with strong artillery support.", source: `${PF}, p. 220` },
        { name: "General Dentz asks for terms", at: [35.5, 33.89], date: "1941-07-11", to: "1941-07-12", kind: "surrender", text: "On the evening of 11 July General Dentz asked by radio that hostilities end at midnight.", source: `${PF}, p. 221` },
        { name: "Convention of Acre", at: [35.07, 32.93], date: "1941-07-14", kind: "surrender", text: "Signed at Acre on 14 July by General Wilson and General de Verdilhac: the occupation of the country, the handing over of ships, aircraft and establishments, and the release of prisoners. Over 37,000 people, civil and military, were later repatriated by sea.", source: `${PF}, p. 221` },
      ],
    },
  ],
  hqs: [
    { force: "vichy", name: "General Dentz, High Commissioner and Commander-in-Chief, Beirut", label: "Dentz", kind: "command_post", at: [35.5, 33.89], from: "1941-06-08", to: "1941-07-12", source: `${PF}, p. 206 (Beirut the seat of government and of Dentz's headquarters)` },
  ],
  bases: [
    { force: "allies", kind: "port", name: "Haifa", at: [34.99, 32.82], from: "1941-06-08", to: "1941-07-14", source: `${PF}, p. 210 (the supporting naval force withdrawn to Haifa by day)` },
    { force: "vichy", kind: "port", name: "Beirut", at: [35.51, 33.9], from: "1941-06-08", to: "1941-07-12", source: `${PF}, p. 207 (the Vichy destroyers, submarines and sloop)` },
    { force: "vichy", kind: "airfield", name: "Rayak", at: [35.99, 33.85], from: "1941-06-08", to: "1941-07-12", source: `${PF}, p. 209` },
    { force: "vichy", kind: "airfield", name: "Aleppo", at: [37.22, 36.18], from: "1941-06-08", to: "1941-07-12", source: `${PF}, pp. 209, 222` },
    { force: "vichy", kind: "airfield", name: "Palmyra", at: [38.32, 34.55], from: "1941-06-08", to: "1941-07-03", source: `${PF}, pp. 209, 216` },
    { force: "vichy", kind: "airfield", name: "Mezze (Damascus)", label: "Mezze", at: [36.22, 33.48], from: "1941-06-08", to: "1941-06-19", source: `${PF}, pp. 209, 212 (attacked by the RAF; reached by the 5th Indian Brigade on the 19th)` },
  ],
};

const scene: Scene = {
  id: "syria-lebanon",
  kind: "operational",
  forces: recordById("syria-lebanon")!.forces,
  sources: [
    { title: "The Mediterranean and Middle East, vol. II", author: "I. S. O. Playfair et al. (HMSO)", year: 1956, kind: "official", page: "ch. X, pp. 199–222 (read on HyperWar)", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-II/UK-Med-2-10.html" },
    { title: "Syria–Lebanon campaign", kind: "web", url: "https://en.wikipedia.org/wiki/Syria%E2%80%93Lebanon_campaign" },
  ],
  summary:
    "After the fall of France the Army of the Levant obeyed Vichy. In May 1941 German aircraft on their way to Iraq were seen on Syrian airfields (Playfair, vol. II, p. 188). On 8 June British, Australian, Indian and Free French forces crossed from Palestine and Transjordan on three lines: the coast road to Beirut, Merjayun toward Rayak, and Deraa to Damascus (pp. 206–207).",
  outcome:
    "Allied victory after five weeks of hard fighting, Frenchmen against Frenchmen and British. Damascus fell on 21 June; columns from Iraq took Palmyra and Deir ez Zor on 3 July; Damour fell on 9 July, and General Dentz asked for terms on the 11th. British casualties, including prisoners, were about 3,300, Free French about 1,300; Vichy losses are believed to have been over 6,000, of whom 1,000 were killed (Playfair, vol. II, pp. 207–222).",
  aftermath:
    "Under the Convention of Acre of 14 July the Allies occupied Syria and Lebanon; the Vichy troops were given the choice of joining the Free French or going home, and over 37,000 people were repatriated (Playfair, vol. II, p. 221).",
  phases: [
    { date: "1941-06-08", title: "Across the frontier", text: "Leaflets and broadcasts tell the peoples of Syria and Lebanon that the Free French have come to end the Mandate. The Australians cross the Litani, the Indians take Deraa and Kuneitra (Playfair, vol. II, pp. 207–208)." },
    { date: "1941-06-13", title: "Held on all three lines", text: "By 13 June the advance is held at Sidon, beyond Merjayun and at Kissoue, ten miles from Damascus (Playfair, vol. II, p. 209)." },
    { date: "1941-06-21", title: "Damascus", text: "Vichy counter-attacks retake Merjayun and strike at Kuneitra and Ezraa, but are held. Sidon falls on the 15th and Damascus surrenders on the 21st; the same day Habforce advances from Iraq on Palmyra (Playfair, vol. II, pp. 210–213)." },
    { date: "1941-07-03", title: "Palmyra and the Euphrates", text: "Merjayun is retaken; the Free French reach Nebek; Palmyra surrenders and the 10th Indian Division takes Deir ez Zor on 3 July. The Royal Navy and the RAF stop most Vichy reinforcements by sea (Playfair, vol. II, pp. 214–217)." },
    { date: "1941-07-09", title: "Damour", text: "The Australians force the Damour, the main position south of Beirut, on 9 July; the Indians are at Raqqa and Habforce near Homs (Playfair, vol. II, pp. 217–220)." },
    { date: "1941-07-12", title: "Cease-fire", text: "General Dentz asks for hostilities to end at midnight on 11 July; the Convention is signed at Acre on the 14th (Playfair, vol. II, p. 221)." },
  ],
  data,
};

export default scene;
