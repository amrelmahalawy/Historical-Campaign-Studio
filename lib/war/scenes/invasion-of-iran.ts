/*
  The Anglo-Soviet invasion of Iran, 25–31 August 1941 (spec §11, "Operational"; plan Task 8i1).

  The ground is Iran's less what the Allies held. The areas are drawn by hand through the places the sources name:
  the British operations from Paiforce (pp. 63–69) and Playfair (vol. II, pp. 252–253), the Russian advance from
  Motter (pp. 9–10) and, for its places and dates, Wikipedia. Approximate, about 25 km. The Russian columns from
  Turkmenistan toward Meshed are shown as an arrow only: how far they had got by 31 August is not in the sources read.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { IR_IRAN, IR_IRAN_28_AUG, IR_IRAN_31_AUG, IR_LAND, IR_NORTH_28_AUG, IR_NORTH_31_AUG, IR_QESHM, IR_SOUTH_28_AUG, IR_SOUTH_31_AUG, IR_WEST_28_AUG } from "./geo/invasion-of-iran";

const PAIFORCE = "Paiforce: The Official Story of the Persia and Iraq Command 1941–1946 (HMSO 1948)";
const PF = "Playfair, The Mediterranean and Middle East, vol. II (HMSO 1956)";
const MOTTER = "Motter, The Persian Corridor and Aid to Russia (OCMH 1952)";
const WIKI = "Wikipedia, 'Anglo-Soviet invasion of Iran'";
const DRAWN = "drawn by hand through the places the sources name: approximate, about 25 km";

const data: OperationalData = {
  bbox: { lon0: 44, lon1: 62, lat0: 25, lat1: 40 },
  land: IR_LAND,
  rivers: [],
  labels: [
    { text: "IRAN", at: [54.5, 32.5], kind: "country" },
    { text: "IRAQ", at: [44.8, 32.0], kind: "country" },
    { text: "SOVIET UNION", at: [57.0, 39.3], kind: "country" },
    { text: "TURKEY", at: [44.3, 39.6], kind: "region" },
    { text: "AFGHANISTAN", at: [61.5, 33.5], kind: "country" },
    { text: "Caspian Sea", at: [51.0, 38.6], kind: "sea" },
    { text: "Persian Gulf", at: [51.5, 27.6], kind: "sea" },
    { text: "Azerbaijan", at: [46.6, 38.1], kind: "region" },
    { text: "Khuzistan", at: [48.9, 31.7], kind: "region" },
  ],
  cities: [
    { name: "Tehran", at: [51.39, 35.69], capital: true },
    { name: "Tabriz", at: [46.29, 38.08] },
    { name: "Rasht", at: [49.58, 37.28] },
    { name: "Kazvin", at: [50.0, 36.27] },
    { name: "Hamadan", at: [48.51, 34.8] },
    { name: "Kermanshah", at: [47.06, 34.31] },
    { name: "Senna", at: [47.0, 35.31] },
    { name: "Ahwaz", at: [48.68, 31.32] },
    { name: "Abadan", at: [48.28, 30.35] },
    { name: "Khorramshahr", at: [48.18, 30.44] },
    { name: "Bandar Shahpur", at: [49.08, 30.43] },
    { name: "Meshed", at: [59.6, 36.3] },
    { name: "Isfahan", at: [51.67, 32.65] },
    { name: "Baghdad", at: [44.36, 33.31] },
    { name: "Basra", at: [47.81, 30.51] },
  ],
  phases: [
    {
      date: "1941-08-25",
      source: `Iran on the morning of 25 August (${MOTTER}, p. 10; ${PAIFORCE}, pp. 63–67)`,
      front: { iran: [IR_IRAN, IR_QESHM] },
      moves: [
        { force: "allies", formation: "24th Indian Brigade down the Shatt al Arab to Abadan", path: [[47.9, 30.5], [48.1, 30.42], [48.26, 30.36]] },
        { force: "allies", formation: "18th and 25th Indian Brigades on Khorramshahr and Qasr Shaikh", path: [[47.85, 30.55], [48.0, 30.65], [48.2, 30.48]] },
        { force: "allies", formation: "Baluchis from HMAS Kanimbla to Bandar Shahpur", path: [[49.3, 29.85], [49.15, 30.2], [49.08, 30.42]] },
        { force: "allies", formation: "10th Indian Division from Khanaqin", path: [[45.35, 34.35], [45.57, 34.5], [45.86, 34.46]] },
        { force: "allies", formation: "Soviet 47th Army on Tabriz", path: [[45.6, 38.95], [45.9, 38.6], [46.25, 38.15]] },
        { force: "allies", formation: "Soviet 44th Army into Gilan", path: [[48.87, 38.45], [48.9, 38.1], [49.0, 37.75]] },
        { force: "allies", formation: "Soviet columns from Turkmenistan toward Meshed", path: [[57.4, 38.2], [58.4, 37.3], [59.2, 36.6]] },
      ],
      battles: [
        { name: "Abadan", at: [48.28, 30.35], date: "1941-08-25", text: "Indian troops landed from the river at the refinery quays under machine-gun fire; by 5 p.m. resistance was over. In the confusion the Rajputs, taking oil-company staff for soldiers, killed two British officials and wounded others, and other employees fell in the fighting along the river front. HMAS Yarra fired on a Persian gunboat as the signal for the landing.", source: `${PAIFORCE}, pp. 63–64` },
        { name: "Khorramshahr", at: [48.18, 30.44], date: "1941-08-25", kind: "occupation", text: "Reached at 4 a.m.: the town, its wireless station and the naval barracks taken; by midday the 25th Brigade had taken Qasr Shaikh after stout Persian resistance.", source: `${PAIFORCE}, p. 65` },
        { name: "Bandar Shahpur", at: [49.08, 30.43], date: "1941-08-25", kind: "occupation", text: "The Baluchis landed at 7.15 and held the harbour by 8.30. All but one of the five German and three Italian merchant ships there were captured; one was wrecked by her crew.", source: `${PAIFORCE}, pp. 65–66; ${PF}, pp. 252–253` },
        { name: "Qasr-i-Shirin and Naft-i-Shah", at: [45.57, 34.51], date: "1941-08-25", kind: "occupation", text: "Taken at dawn; at the same hour a thrust from Naftkhaneh secured the Naft-i-Shah oilfield before any opposition could be organized.", source: `${PAIFORCE}, p. 67` },
      ],
    },
    {
      date: "1941-08-28",
      source: `The ground on 28 August, the day resistance ceased (${PF}, p. 253; ${PAIFORCE}, pp. 65–68; the Russian side from ${WIKI}); ${DRAWN}`,
      front: { iran: [IR_IRAN_28_AUG, IR_QESHM], allies: [IR_NORTH_28_AUG, IR_WEST_28_AUG, IR_SOUTH_28_AUG] },
      moves: [
        { force: "allies", formation: "10th Indian Division on Kermanshah", path: [[46.53, 34.11], [46.7, 34.2], [46.85, 34.25]] },
        { force: "allies", formation: "18th and 25th Indian Brigades on Ahwaz", path: [[48.25, 30.6], [48.45, 30.95], [48.6, 31.2]] },
      ],
      battles: [
        { name: "Gilan-e Gharb and Shahabad", at: [46.53, 34.11], date: "1941-08-25", to: "1941-08-27", text: "A column with light tanks was held at Gilan by rifle, machine-gun and anti-tank fire; it cleared the obstacle by midday on the 26th and took Shahabad early on the 27th.", source: `${PAIFORCE}, p. 67` },
        { name: "The Paitak Pass", at: [46.07, 34.42], date: "1941-08-26", to: "1941-08-27", kind: "air", text: "The pass was strongly defended; after RAF Blenheims attacked the defences, the defenders had gone when light came on the 27th.", source: `${PAIFORCE}, pp. 67–68` },
        { name: "Tabriz and Ardabil", at: [46.29, 38.08], date: "1941-08-25", to: "1941-08-28", kind: "occupation", text: "The Red Army occupied all of Iranian Azerbaijan, including Tabriz and Ardabil (the days are not given in the source read; the span is inferred).", source: WIKI },
        { name: "Truce at Zibiri", at: [46.75, 34.2], date: "1941-08-28", kind: "surrender", text: "The British attack on the Persian guns at Zibiri was to go in at 10 o'clock; shortly before, a Persian officer with a white flag came down the road from General Moggadam's headquarters, and a truce was agreed.", source: `${PAIFORCE}, p. 68` },
        { name: "Cease fire before Ahwaz", at: [48.68, 31.32], date: "1941-08-28", to: "1941-08-29", kind: "surrender", text: "The columns were nearing Ahwaz when the signal to cease fire came.", source: `${PAIFORCE}, p. 68; ${WIKI} (the order to stand down given on 29 August)` },
      ],
    },
    {
      date: "1941-08-31",
      source: `The ground on 31 August: the Russian and British columns met at Senna on 30 August and at Kazvin on 31 August (${WIKI}; ${PAIFORCE}, p. 69); ${DRAWN}`,
      front: { iran: [IR_IRAN_31_AUG, IR_QESHM], allies: [IR_NORTH_31_AUG, IR_SOUTH_31_AUG] },
      moves: [
        { force: "allies", formation: "British column from Kermanshah to meet the Russians", path: [[47.06, 34.35], [48.2, 35.2], [49.6, 36.1]] },
        { force: "allies", formation: "Red Army to Kazvin", path: [[47.7, 37.4], [49.0, 36.8], [49.85, 36.35]] },
      ],
      battles: [
        { name: "Kazvin", at: [50.0, 36.27], date: "1941-08-30", to: "1941-08-31", kind: "occupation", text: "The Russians entered Kazvin, an open city, on 30 August; British and Russian troops met there on the 31st, as they had at Senna the day before.", source: `${WIKI}; ${PAIFORCE}, p. 69` },
        { name: "Allied notes to Tehran", at: [51.39, 35.69], date: "1941-08-30", kind: "surrender", text: "On 30 August identical notes were submitted to the Iranian Government, which accepted the terms on 9 September.", source: `${MOTTER}, p. 10` },
      ],
    },
  ],
  hqs: [
    { force: "iran", name: "General Moggadam, commanding the Persian forces from Kermanshah", label: "Moggadam", at: [47.06, 34.31], from: "1941-08-25", to: "1941-08-28", source: `${PAIFORCE}, p. 68` },
  ],
  bases: [
    { force: "allies", kind: "depot", name: "Abadan refinery", label: "Abadan", at: [48.29, 30.34], from: "1941-08-25", to: "1941-08-31", source: `${PAIFORCE}, pp. 63–64 (then the largest refinery in the world: ${MOTTER}, p. 10)` },
    { force: "allies", kind: "port", name: "Bandar Shahpur", at: [49.09, 30.42], from: "1941-08-25", to: "1941-08-31", source: `${PAIFORCE}, pp. 65–66 (the Gulf terminus of the Trans-Iranian railway)` },
    { force: "iran", kind: "airfield", name: "Ahwaz", at: [48.68, 31.34], from: "1941-08-25", to: "1941-08-29", source: `${PAIFORCE}, p. 66` },
  ],
  civilians: [
    { kind: "bombed", name: "Rasht and Bandar Pahlavi", at: [49.58, 37.28], date: "1941-08-26", to: "1941-08-28", text: "Soviet bombing of Bandar Pahlavi and Rasht killed at least 200 civilians; Tabriz, Ardabil and other towns were also bombed.", source: WIKI },
  ],
};

const scene: Scene = {
  id: "invasion-of-iran",
  kind: "operational",
  forces: recordById("invasion-of-iran")!.forces,
  sources: [
    { title: "Paiforce: The Official Story of the Persia and Iraq Command 1941–1946", author: "HMSO", year: 1948, kind: "official", page: "ch. XIII, 'Armed Interlude in Persia', pp. 63–69 (read on archive.org)", url: "https://archive.org/details/paiforce-persia-iraq-command" },
    { title: "The Mediterranean and Middle East, vol. II", author: "I. S. O. Playfair et al. (HMSO)", year: 1956, kind: "official", page: "ch. XIII, pp. 252–253 (read on HyperWar)", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-II/UK-Med-2-13.html" },
    { title: "The Persian Corridor and Aid to Russia", author: "T. H. Vail Motter (OCMH)", year: 1952, kind: "official", page: "pp. 9–10 (read on archive.org)", url: "https://archive.org/details/CMHPub8-1" },
    { title: "Anglo-Soviet invasion of Iran", kind: "web", url: "https://en.wikipedia.org/wiki/Anglo-Soviet_invasion_of_Iran" },
  ],
  summary:
    "With the Germans driving toward the Caucasus, Britain and the Soviet Union feared for Iran's oil and for the supply route from the Persian Gulf to the Caspian. Reza Shah was partial to the Axis and some two thousand German subjects lived in Iran (Motter, p. 10); when Iran would not expel them, a joint Anglo-Soviet note was presented on 17 August and drew an unsatisfactory reply (Playfair, vol. II, p. 252).",
  outcome:
    "Allied victory in four days. On 25 August about 19,000 British and Indian troops entered from Iraq and the Gulf and 40,000 Soviet troops from the north (Motter, p. 10). Resistance ceased on 28 August and the Persian Government fell (Playfair, vol. II, p. 253). The British and Indians lost seventeen killed and forty-two wounded (Paiforce, p. 69); Wikipedia gives about 850 Iranians killed and about 450 Iranian civilians killed.",
  aftermath:
    "Iran accepted the Allied terms on 9 September. On 16 September Reza Shah abdicated in favour of his son, Mohammed Reza Pahlevi, and went into exile; on 17 September British and Russian troops entered Tehran (Motter, p. 10). The Persian Corridor became a main route of Allied aid to Russia.",
  phases: [
    { date: "1941-08-25", title: "Invasion", text: "Before dawn on 25 August Indian troops land at Abadan, take Khorramshahr and seize the harbour of Bandar Shahpur with its German and Italian ships; in the west the 10th Indian Division takes Qasr-i-Shirin and the Naft-i-Shah oilfield. The Red Army crosses from the Caucasus toward Tabriz and along the Caspian, and from Turkmenistan toward Meshed (Paiforce, pp. 63–67; Motter, p. 10; Wikipedia)." },
    { date: "1941-08-28", title: "Resistance ceases", text: "The British force the Paitak Pass and reach Shahabad; the Russians hold Iranian Azerbaijan and Gilan. On 28 August a truce is agreed on the Kermanshah road and the columns before Ahwaz are told to cease fire (Paiforce, pp. 67–68; Playfair, vol. II, p. 253; Wikipedia)." },
    { date: "1941-08-31", title: "The Allies meet", text: "British and Russian troops meet at Senna on 30 August and at Kazvin on the 31st. The Allies present their terms to the Iranian Government (Motter, p. 10; Paiforce, p. 69; Wikipedia)." },
  ],
  data,
};

export default scene;
