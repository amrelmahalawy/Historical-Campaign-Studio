/*
  The Soviet–Japanese Border War: the battles of Khalkhin Gol (Nomonhan),
  11 May – 16 September 1939 (Task 8d): an operational scene over the
  60 km of steppe it was fought on, with the ground each side held, the
  operations, the battles and the one HQ a source places on the map.

  Ground: the Mongolian side of the river and Manchukuo beyond the line
  Mongolia claimed are drawn from the border (lib/war/scenes/geo/
  d-khalkhin-gol.ts). The strip between them, some 20 km wide, is what
  was fought over: unshaded until June, held by the Japanese from July
  except for the Soviet bridgehead on the east bank at the Kawatama
  bridge, and in Soviet–Mongolian hands from the end of August. The
  bridgehead's edge and the Bain-Tsagan pocket are drawn by hand from
  the account in Wikipedia, generalised to about 2 km: approximate (the
  maps of Drea and Coox were not opened).
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import { BORDER_SOUTH_EAST, BORDER_WEST, CLAIM_LINE, HOLSTEN, KHALKHA, KHALKHIN_LAND } from "./geo/d-khalkhin-gol";

const COOX = "Coox, Nomonhan: Japan Against Russia, 1939 (1985; as cited by Wikipedia)";
const DREA = "Drea, Nomonhan: Japanese-Soviet Tactical Combat, 1939 (Leavenworth Papers 2, 1981; as cited by Wikipedia)";
const FRUS = "FRUS 1939, vol. III, doc. 63, p. 70 (Steinhardt, Moscow, 16 September 1939: the TASS terms of the ceasefire)";
const WIKI = "Wikipedia, 'Battles of Khalkhin Gol'";
const RUWIKI = "Russian Wikipedia, '57-й особый корпус' (Zhukov arrives on 5 June 1939 and takes over the corps on 12 June; by order No. 0036 of 19 July the corps becomes the 1st Army Group)";
const KHAMAR = "Pacific Wrecks, 'Khamar-Daba (Hamardaba)' (Height 752 west of the Khalkhin Gol, chosen by Zhukov for his headquarters in early June 1939); position from the Mongolian memorial marking the site, OpenStreetMap node 4452676270";

/** The river between two of its points (inclusive), in the order given. */
function river(from: LonLat, to: LonLat): LonLat[] {
  const i = KHALKHA.findIndex((p) => p[0] === from[0] && p[1] === from[1]);
  const j = KHALKHA.findIndex((p) => p[0] === to[0] && p[1] === to[1]);
  if (i < 0 || j < 0) throw new Error("khalkhin gol: river point not found");
  return i <= j ? KHALKHA.slice(i, j + 1) : KHALKHA.slice(j, i + 1).reverse();
}

// Where the claim line leaves the river in the north and meets it again in the south-east.
const N: LonLat = [118.434, 47.992];
const SE: LonLat = [119.346, 47.429];
// The Soviet bridgehead on the east bank, July–August 1939: from the river north of the Holsten round to the river south of it.
const BH_N: LonLat = [118.542, 47.837];
const BH_S: LonLat = [118.734, 47.618];
const BRIDGEHEAD: LonLat[] = [[118.6, 47.842], [118.66, 47.82], [118.7, 47.78], [118.715, 47.74], [118.715, 47.69], [118.725, 47.64]];

const MAP_SW: LonLat[] = [[119.6, 47.1], [117.2, 47.1]];
const MAP_N: LonLat[] = [[117.2, 48.4], [119.6, 48.4]];

/** The Mongolian side up to the river (the strip not held). */
const MONGOLIA_RIVER: LonLat[] = [...BORDER_WEST, ...river(N, SE), ...BORDER_SOUTH_EAST, ...MAP_SW];
/** The Mongolian side with the bridgehead across the river. */
const MONGOLIA_BRIDGEHEAD: LonLat[] = [...BORDER_WEST, ...river(N, BH_N), ...BRIDGEHEAD, ...river(BH_S, SE), ...BORDER_SOUTH_EAST, ...MAP_SW];
/** The Mongolian side up to the line it claimed. */
const MONGOLIA_CLAIM: LonLat[] = [...BORDER_WEST, ...CLAIM_LINE, ...BORDER_SOUTH_EAST, ...MAP_SW];

/** Manchukuo beyond the claimed line. */
const MANCHUKUO_CLAIM: LonLat[] = [...MAP_N, [119.6, 47.245], ...[...BORDER_SOUTH_EAST].reverse().slice(1), ...[...CLAIM_LINE].reverse(), ...[...BORDER_WEST].reverse()];
/** Manchukuo and the strip, except the Soviet bridgehead. */
const MANCHUKUO_STRIP: LonLat[] = [...MAP_N, [119.6, 47.245], ...[...BORDER_SOUTH_EAST].reverse().slice(1), ...river(SE, BH_S), ...[...BRIDGEHEAD].reverse(), ...river(BH_N, N), ...[...BORDER_WEST].reverse()];

/** The Japanese pocket on Bain-Tsagan, west of the river, 3–5 July 1939 (approximate). */
const BAIN_TSAGAN: LonLat[] = [[118.475, 47.812], [118.535, 47.8], [118.553, 47.822], [118.52, 47.843], [118.49, 47.85], [118.47, 47.83]];

const data: OperationalData = {
  bbox: { lon0: 117.2, lon1: 119.6, lat0: 47.1, lat1: 48.4 },
  view: { lon0: 117.9, lon1: 119.35, lat0: 47.45, lat1: 48.1 },
  land: KHALKHIN_LAND,
  rivers: [KHALKHA, HOLSTEN],
  labels: [
    { text: "Mongolian People's Republic", at: [117.9, 47.35], kind: "country" },
    { text: "Manchukuo", at: [118.95, 48.2], kind: "country" },
    { text: "Lake Buir", at: [117.7, 47.8], kind: "sea" },
    { text: "Khalkhin Gol", at: [118.83, 47.52], kind: "region" },
    { text: "Holsten", at: [118.84, 47.73], kind: "region" },
    { text: "Bain-Tsagan", at: [118.47, 47.86], kind: "region" },
  ],
  cities: [
    { name: "Tamsag Bulag", at: [117.349, 47.197] },
    { name: "Nomonhan", at: [118.807, 47.847] },
  ],
  phases: [
    {
      date: "1939-05-11",
      source: `The border from OpenStreetMap (see the geo file); the claims as described in ${WIKI}, citing ${COOX} and ${DREA}. The strip between the river and the claimed line is left unshaded`,
      front: { "soviet-union": [MONGOLIA_RIVER], japan: [MANCHUKUO_CLAIM] },
      moves: [],
      battles: [{ name: "First clash at Nomonhan", at: [118.79, 47.82], date: "1939-05-11", to: "1939-05-14" }],
    },
    {
      date: "1939-05-28",
      source: `As on 11 May: the strip is fought over, and neither side is shown holding it (${WIKI}); Zhukov's dates from ${RUWIKI}`,
      front: { "soviet-union": [MONGOLIA_RIVER], japan: [MANCHUKUO_CLAIM] },
      moves: [{ force: "soviet-union", formation: "57th Special Corps (Zhukov from 12 June)", path: [[117.36, 47.22], [117.85, 47.42], [118.3, 47.58], [118.5, 47.66]] }],
      battles: [
        { name: "Azuma detachment destroyed", at: [118.66, 47.75], date: "1939-05-28" },
        { name: "Air battles over Lake Buir", at: [118.219, 47.859], date: "1939-06-22", kind: "battle" },
        { name: "Japanese air raid on Tamsag Bulag", at: [117.349, 47.197], date: "1939-06-27", kind: "raid" },
      ],
    },
    {
      date: "1939-07-03",
      source: `Hand-drawn from the account in ${WIKI}: the Japanese pocket on Bain-Tsagan west of the river and the Soviet bridgehead on the east bank; both outlines approximate`,
      front: { "soviet-union": [MONGOLIA_BRIDGEHEAD, BAIN_TSAGAN], japan: [MANCHUKUO_STRIP, BAIN_TSAGAN] },
      moves: [
        { force: "japan", formation: "Kobayashi group (71st and 72nd Infantry Regiments, 26th Infantry Regiment)", path: [[118.7, 47.9], [118.6, 47.86], [118.52, 47.83]] },
        { force: "japan", formation: "Yasuoka Detachment (3rd and 4th Tank Regiments)", path: [[118.88, 47.74], [118.8, 47.73], [118.73, 47.72]] },
        { force: "soviet-union", formation: "11th Tank Brigade", path: [[118.36, 47.66], [118.44, 47.74], [118.49, 47.8]] },
      ],
      battles: [
        { name: "Yasuoka's tank attack", at: [118.69, 47.73], date: "1939-07-02", to: "1939-07-03" },
        { name: "Bain-Tsagan", at: [118.51, 47.83], date: "1939-07-03", to: "1939-07-05" },
      ],
    },
    {
      date: "1939-07-23",
      source: `Hand-drawn from the account in ${WIKI}: the Soviet bridgehead at the Kawatama bridge; approximate`,
      front: { "soviet-union": [MONGOLIA_BRIDGEHEAD], japan: [MANCHUKUO_STRIP] },
      moves: [{ force: "japan", formation: "64th and 72nd Infantry Regiments", path: [[118.86, 47.72], [118.78, 47.71], [118.73, 47.705]] }],
      battles: [{ name: "Japanese offensive on the Kawatama bridgehead", at: [118.65, 47.7], date: "1939-07-23", to: "1939-07-25" }],
    },
    {
      date: "1939-08-20",
      source: `As on 23 July; the Soviet groups' routes are schematic, after ${WIKI} (the wings linked at Nomonhan on 25–26 August); the 6th Army raised on 4 August 1939 under Ogisu Rippei (Wikipedia, 'Sixth Army (Japan)')`,
      front: { "soviet-union": [MONGOLIA_BRIDGEHEAD], japan: [MANCHUKUO_STRIP] },
      moves: [
        { force: "soviet-union", formation: "Northern group (armour and motorised infantry)", path: [[118.55, 47.86], [118.66, 47.88], [118.76, 47.84]] },
        { force: "soviet-union", formation: "Southern group (armour and motorised infantry)", path: [[118.72, 47.63], [118.85, 47.66], [118.86, 47.76]] },
        { force: "soviet-union", formation: "Central group (rifle divisions)", path: [[118.66, 47.75], [118.75, 47.76]] },
      ],
      battles: [{ name: "Encirclement of the 23rd Division", at: [118.76, 47.77], date: "1939-08-20", to: "1939-08-31" }],
    },
    {
      date: "1939-08-31",
      source: `${WIKI} (Japanese forces on the Mongolian side of the claimed line destroyed by 31 August); the claimed line from OpenStreetMap's border`,
      front: { "soviet-union": [MONGOLIA_CLAIM], japan: [MANCHUKUO_CLAIM] },
      moves: [],
      battles: [{ name: "Encirclement of the 23rd Division", at: [118.76, 47.77], date: "1939-08-20", to: "1939-08-31" }],
    },
    {
      date: "1939-09-16",
      source: `As on 31 August: under the ceasefire both sides stayed on the lines they held at 13:00 Moscow time on 15 September, and military activity ceased at 14:00 Moscow time on 16 September (${FRUS}; ${WIKI})`,
      front: { "soviet-union": [MONGOLIA_CLAIM], japan: [MANCHUKUO_CLAIM] },
      moves: [],
      battles: [],
    },
  ],
  hqs: [
    {
      force: "soviet-union",
      name: "57th Special Corps command post (Zhukov), Khamar-Daba",
      unit: "Zhukov's command post",
      label: "Zhukov's CP",
      at: [118.576, 47.62],
      from: "1939-06-12",
      to: "1939-07-18",
      source: `${KHAMAR}. Shown from 12 June, when Zhukov took over the corps (${RUWIKI})`,
    },
    {
      force: "soviet-union",
      name: "1st Army Group command post (Zhukov), Khamar-Daba",
      unit: "Zhukov's command post",
      label: "Zhukov's CP",
      at: [118.576, 47.62],
      from: "1939-07-19",
      to: "1939-09-16",
      source: `${KHAMAR}. The corps became the 1st Army Group on 19 July (${RUWIKI})`,
    },
  ],
  bases: [
    { force: "soviet-union", kind: "airfield", name: "Tamsag Bulag, Soviet air base", label: "Tamsag Bulag", at: [117.349, 47.197], source: `${WIKI} (the base the Japanese 2nd Air Brigade struck on 27 June 1939, citing ${COOX}); position the town's` },
  ],
};

const scene: Scene = {
  id: "soviet-japanese-border-war",
  kind: "operational",
  forces: recordById("soviet-japanese-border-war")!.forces,
  sources: [
    { title: "Foreign Relations of the United States, 1939, vol. III: The Far East", author: "US Department of State", kind: "official", page: "doc. 63, p. 70", url: "https://history.state.gov/historicaldocuments/frus1939v03/d63" },
    { title: "Nomonhan: Japan Against Russia, 1939 (Coox, 1985), as cited by Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Battles_of_Khalkhin_Gol" },
    { title: "Nomonhan: Japanese-Soviet Tactical Combat, 1939 (Drea, Leavenworth Papers No. 2, 1981), as cited by Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Battles_of_Khalkhin_Gol" },
    { title: "Soviet Casualties and Combat Losses in the Twentieth Century (Krivosheev, 1997), as cited by Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Battles_of_Khalkhin_Gol" },
    { title: "Battles of Khalkhin Gol", kind: "web", url: "https://en.wikipedia.org/wiki/Battles_of_Khalkhin_Gol" },
    { title: "57-й особый корпус", author: "Russian Wikipedia", kind: "web", url: "https://ru.wikipedia.org/wiki/57-%D0%B9_%D0%BE%D1%81%D0%BE%D0%B1%D1%8B%D0%B9_%D0%BA%D0%BE%D1%80%D0%BF%D1%83%D1%81" },
    { title: "Sixth Army (Japan)", kind: "web", url: "https://en.wikipedia.org/wiki/Sixth_Army_(Japan)" },
    { title: "Khamar-Daba (Hamardaba)", author: "Pacific Wrecks", kind: "web", url: "https://pacificwrecks.com/location/mongolia_hamardaba.html" },
    { title: "OpenStreetMap: the Khalkha river, Lake Buir, the Mongolia–China border and the battlefield memorials", kind: "map", url: "https://www.openstreetmap.org/", page: "ODbL; fetched 6 December 2026" },
  ],
  summary:
    "An undeclared border war between the Soviet Union and Mongolia on one side and Japan and Manchukuo on the other, fought over a strip of steppe between the Khalkha river and the village of Nomonhan, which Japan claimed as Manchukuo's and Mongolia as its own. It began with a clash of border cavalry on 11 May 1939 and grew into a battle of divisions, tanks and hundreds of aircraft.",
  outcome:
    "Soviet and Mongolian victory. Zhukov's offensive of 20 August encircled the Japanese 23rd Division; by 31 August the Japanese forces on the claimed ground were destroyed. A ceasefire was agreed in Moscow on 15 September and took effect on 16 September. The border was later fixed close to the Mongolian claim.",
  aftermath:
    "Japan turned away from war with the Soviet Union and toward the south; the two signed a neutrality pact in April 1941 that held until August 1945. Zhukov's success brought him to the fore. Casualty figures differ: Krivosheev gives Soviet losses of 9,703 dead or missing and 15,251 wounded; Japanese medical data give 7,696 killed, 8,647 wounded and 1,021 missing; Mongolian losses were some 280 killed and 710 wounded (all as cited by Wikipedia).",
  phases: [
    { date: "1939-05-11", title: "The first clash", text: "Some 70–90 Mongolian cavalrymen ride into the disputed strip and are driven back across the river by Manchukuoan cavalry; they return in strength two days later." },
    { date: "1939-05-28", title: "The Azuma detachment", text: "Soviet and Mongolian forces surround and destroy Lieutenant Colonel Azuma's reconnaissance regiment east of the river. Zhukov arrives on 5 June and takes command of the 57th Special Corps on 12 June; through June the two air forces fight over Lake Buir, and on 27 June Japanese aircraft raid the Soviet base at Tamsag Bulag." },
    { date: "1939-07-03", title: "Bain-Tsagan", text: "Lieutenant General Komatsubara's 23rd Division crosses the river and takes Bain-Tsagan hill while the Yasuoka Detachment's tanks attack the Soviet bridgehead on the east bank. Soviet armour counterattacks without waiting for infantry, and by 5 July the Japanese are back across the river." },
    { date: "1939-07-23", title: "The July offensive", text: "After two days of artillery fire the Japanese 64th and 72nd Infantry Regiments attack the bridgehead at the Kawatama bridge; the attack is broken off on 25 July." },
    { date: "1939-08-20", title: "Zhukov's offensive", text: "At 05:45 Soviet artillery and some 557 aircraft open the offensive of Zhukov's 1st Army Group (so named from 19 July); about 50,000 Soviet and Mongolian troops attack, and the wings meet at Nomonhan, surrounding Komatsubara's 23rd Division, now under the 6th Army that General Ogisu has commanded since its formation on 4 August." },
    { date: "1939-08-31", title: "The pocket destroyed", text: "Japanese relief and breakout attempts on 26–27 August fail; by 31 August the Japanese forces on the Mongolian side of the claimed line are destroyed." },
    { date: "1939-09-16", title: "Ceasefire", text: "Under the agreement reached in Moscow, both sides stay on the lines they held the day before and the fighting stops on 16 September; a commission is to fix the border and the prisoners and dead are to be exchanged." },
  ],
  data,
};

export default scene;
