/*
  The invasion of Yugoslavia, 6–18 April 1941 (spec §11, "Operational";
  plan Task 8i1).

  Ground: Yugoslavia's 1941 borders (geo/i1-yugoslavia.ts). The Axis ground
  on 8, 10, 12 and 15 April is drawn by hand round the places the US Army's
  study (DA Pam 20-260) names as taken by those dates: approximate, about
  10–20 km, and the study gives no lines. The Yugoslav ground left on
  15 April (Herzegovina, Montenegro, the south) is inferred from where the
  study's pursuit stood (Sarajevo, Jajce, Uzice, Zvornik); the date the
  Italians reached Split is not in the sources read, so the line's coastal
  end is approximate. The arrows are schematic, after DA Pam 20-260, Map 4.

  Headquarters: the German Second Army's command post at Maribor from
  11 April and at Zagreb from 13 April (DA Pam 20-260, pp. 60–61); before
  11 April it was near Graz, off the map.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import {
  IY_AXIS_10_APR,
  IY_AXIS_12_APR,
  IY_AXIS_15_APR,
  IY_AXIS_8_APR,
  IY_YU_10_APR,
  IY_YU_12_APR,
  IY_YU_15_APR,
  IY_YU_8_APR,
  YU_LAND,
  YUGOSLAVIA_1941,
} from "./geo/i1-yugoslavia";

const DAPAM = "The German Campaigns in the Balkans (Spring 1941), DA Pam 20-260 (1953)";
const HAND = "drawn by hand round the places named: approximate, about 10–20 km";

const data: OperationalData = {
  bbox: { lon0: 13, lon1: 23.1, lat0: 40.8, lat1: 46.9 },
  land: YU_LAND,
  rivers: [],
  labels: [
    { text: "Adriatic Sea", at: [15.3, 43.0], kind: "sea" },
    { text: "AUSTRIA (GERMANY)", at: [14.6, 46.75], kind: "country" },
    { text: "HUNGARY", at: [18.6, 46.5], kind: "country" },
    { text: "ROMANIA", at: [22.2, 45.6], kind: "country" },
    { text: "BULGARIA", at: [22.7, 42.9], kind: "country" },
    { text: "ALBANIA", at: [20.0, 41.25], kind: "country" },
    { text: "GREECE", at: [22.0, 40.9], kind: "country" },
    { text: "ITALY", at: [13.4, 45.95], kind: "country" },
    { text: "Banat", at: [20.9, 45.4], kind: "region" },
    { text: "Bosnia", at: [17.6, 44.4], kind: "region" },
    { text: "Macedonia", at: [21.7, 41.6], kind: "region" },
  ],
  cities: [
    { name: "Belgrade", at: [20.46, 44.82], capital: true },
    { name: "Zagreb", at: [15.98, 45.81] },
    { name: "Ljubljana", at: [14.51, 46.05] },
    { name: "Maribor", at: [15.65, 46.56] },
    { name: "Sarajevo", at: [18.41, 43.86] },
    { name: "Skoplje", at: [21.43, 42.0] },
    { name: "Nis", at: [21.9, 43.32] },
    { name: "Monastir", at: [21.33, 41.03] },
    { name: "Prilep", at: [21.55, 41.35] },
    { name: "Osijek", at: [18.69, 45.55] },
    { name: "Novi Sad", at: [19.84, 45.25] },
    { name: "Mitrovica", at: [19.61, 44.97] },
    { name: "Pancevo", at: [20.64, 44.87] },
    { name: "Kragujevac", at: [20.92, 44.02] },
    { name: "Uzice", at: [19.84, 43.86] },
    { name: "Split", at: [16.44, 43.51] },
    { name: "Mostar", at: [17.81, 43.34] },
    { name: "Cetinje", at: [18.92, 42.39] },
    { name: "Jajce", at: [17.27, 44.34] },
  ],
  phases: [
    {
      date: "1941-04-06",
      source: "Yugoslavia's borders of 1941 (geo/i1-yugoslavia.ts). Arrows schematic, after DA Pam 20-260, Map 4 and Map 5",
      front: { yugoslavia: [YUGOSLAVIA_1941] },
      moves: [
        { force: "axis", formation: "9th Panzer Division toward Kumanovo and Skoplje", path: [[22.75, 42.25], [22.3, 42.2], [21.8, 42.12], [21.5, 42.02]] },
        { force: "axis", formation: "73rd Infantry Division toward Stip and Veles", path: [[22.95, 41.82], [22.5, 41.75], [22.15, 41.72], [21.8, 41.7]] },
        { force: "axis", formation: "LI Corps over the Mura at Radkersburg", path: [[15.95, 46.85], [16.0, 46.72], [16.12, 46.64]] },
      ],
      battles: [
        { name: "Skoplje", at: [21.43, 42.0], date: "1941-04-07", kind: "occupation", text: "The 9th Panzer Division's advance guard entered Skoplje in the afternoon of 7 April, almost sixty miles west of the border; the same day a flying column of the 73rd Division reached Veles.", source: `${DAPAM}, p. 86` },
      ],
    },
    {
      date: "1941-04-08",
      source: `Axis ground at Maribor and in Murska Sobota (Force Palten entered Maribor on the evening of 8 April; LI Corps' bridgeheads, ${DAPAM}, pp. 57–58) and in eastern Macedonia (Skoplje on the 7th, Prilep on the 8th, pp. 86–87), ${HAND}`,
      front: { axis: IY_AXIS_8_APR, yugoslavia: [IY_YU_8_APR] },
      moves: [
        { force: "axis", formation: "First Panzer Group toward Nis", path: [[22.95, 43.05], [22.6, 43.15], [22.25, 43.25], [21.98, 43.3]] },
        { force: "axis", formation: "1st SS Regiment toward Prilep", path: [[21.75, 41.72], [21.62, 41.55], [21.56, 41.38]] },
      ],
      battles: [
        { name: "Prilep", at: [21.55, 41.35], date: "1941-04-08", kind: "occupation", text: "Advance elements of the SS regiment took Prilep on the evening of 8 April, cutting the railway between Belgrade and Salonika and isolating Yugoslavia from Greece.", source: `${DAPAM}, p. 86` },
        { name: "Maribor", at: [15.65, 46.56], date: "1941-04-08", kind: "occupation", text: "Captain Palten led a raiding party into Maribor against orders and took it without opposition; it was then held by the 132nd Infantry Division.", source: `${DAPAM}, pp. 56–57` },
      ],
    },
    {
      date: "1941-04-10",
      source: `Axis ground in the north to Zagreb (14th Panzer Division at its outskirts by 1930 on 10 April) and Slatina, and in the south-east from Nis (9 April) up the Morava and to Monastir (9 April), ${DAPAM}, pp. 50–53, 58–59, 86–87; ${HAND}`,
      front: { axis: IY_AXIS_10_APR, yugoslavia: [IY_YU_10_APR] },
      moves: [
        { force: "axis", formation: "14th Panzer Division to Zagreb", path: [[17.05, 46.0], [16.6, 45.92], [16.2, 45.86], [16.05, 45.83]] },
        { force: "axis", formation: "8th Panzer Division from Barcs", path: [[17.45, 45.98], [17.7, 45.75], [18.1, 45.6], [18.6, 45.5]] },
        { force: "axis", formation: "XIV Panzer Corps down the Morava", path: [[21.9, 43.4], [21.6, 43.75], [21.35, 43.95], [21.2, 44.2]] },
      ],
      battles: [
        { name: "Nis", at: [21.9, 43.32], date: "1941-04-09", kind: "occupation", text: "The 11th Panzer Division broke through on the first day; on 9 April its lead tanks rolled into Nis and drove on north.", source: `${DAPAM}, p. 50` },
        { name: "Zagreb", at: [15.98, 45.81], date: "1941-04-10", to: "1941-04-11", kind: "occupation", text: "The 14th Panzer Division entered Zagreb from the north-east, welcomed by a pro-German crowd; on 11 April the new Croatian government called on Croats to stop fighting.", source: `${DAPAM}, pp. 59–60` },
      ],
    },
    {
      date: "1941-04-12",
      source: `Axis ground on 12–13 April: Belgrade; the Hungarians between the Danube and the Tisza (12 April); the Italians from Fiume to Vrbovsk, where they met the 14th Panzer Division on the 12th; Mitrovica (0230 on 12 April); the Morava valley (${DAPAM}, pp. 52–55, 60–61), ${HAND}`,
      front: { axis: [IY_AXIS_12_APR], yugoslavia: [IY_YU_12_APR] },
      moves: [
        { force: "axis", formation: "Italian Second Army from Fiume toward Delnice", path: [[14.3, 45.4], [14.6, 45.38], [14.85, 45.35], [15.05, 45.36]] },
        { force: "axis", formation: "Hungarian Third Army into the Backa", path: [[19.6, 46.15], [19.65, 45.85], [19.8, 45.5], [19.85, 45.3]] },
        { force: "axis", formation: "XLI Panzer Corps through the Banat", path: [[21.4, 45.25], [21.0, 45.05], [20.7, 44.9], [20.55, 44.85]] },
      ],
      battles: [
        { name: "Belgrade", at: [20.46, 44.82], date: "1941-04-12", to: "1941-04-13", kind: "occupation", text: "An SS patrol crossed the Danube on rafts and hoisted the German flag at the German legation at 1700 on 12 April; the mayor handed over the city that evening. The 11th Panzer Division rolled in from the south from 0632 on the 13th.", source: `${DAPAM}, pp. 54–55` },
        { name: "Vrbovsk", at: [15.08, 45.37], date: "1941-04-12", kind: "occupation", text: "Elements of the 14th Panzer Division linked up with the Italians; west of the line Novo Mesto–Slunj–Bihac–Livno was the Italian zone.", source: `${DAPAM}, p. 60` },
      ],
    },
    {
      date: "1941-04-15",
      source: `Axis ground on 15 April: Sarajevo, entered from west and east; Jajce (14 April), Uzice, Zvornik, Doboj (${DAPAM}, pp. 62–63). The Yugoslav ground left in Herzegovina, Montenegro and the south is inferred; ${HAND}`,
      front: { axis: [IY_AXIS_15_APR], yugoslavia: [IY_YU_15_APR] },
      moves: [
        { force: "axis", formation: "14th Panzer Division toward Sarajevo", path: [[16.6, 44.8], [17.25, 44.35], [17.9, 44.05], [18.3, 43.9]] },
        { force: "axis", formation: "8th Panzer Division toward Sarajevo", path: [[19.9, 44.6], [19.35, 44.35], [18.9, 44.05], [18.5, 43.88]] },
      ],
      battles: [
        { name: "Sarajevo", at: [18.41, 43.86], date: "1941-04-15", kind: "surrender", text: "Two panzer divisions entered the city from west and east; the Yugoslav Second Army, whose headquarters was there, capitulated.", source: `${DAPAM}, p. 63` },
        { name: "Uzice", at: [19.84, 43.86], date: "1941-04-14", to: "1941-04-15", kind: "surrender", text: "On 14 and 15 April prisoners were taken by the thousands: some 40,000 in and around Uzice, 30,000 round Zvornik, 6,000 at Doboj and 7,000 north of Nis.", source: `${DAPAM}, p. 63` },
      ],
    },
    {
      date: "1941-04-18",
      source: `Yugoslavia's borders of 1941, drawn as Axis-held once the armistice signed in Belgrade on 17 April took effect at 1200 on 18 April (${DAPAM}, pp. 63–64)`,
      front: { axis: [YUGOSLAVIA_1941] },
      moves: [],
      battles: [
        { name: "Armistice", at: [20.5, 44.75], date: "1941-04-17", to: "1941-04-18", kind: "surrender", text: "Signed in Belgrade on 17 April by von Weichs, the Italian military attaché, and for Yugoslavia by Cincar-Markovic and General Jankovic; effective at noon on 18 April.", source: `${DAPAM}, p. 64` },
      ],
    },
  ],
  hqs: [
    { force: "axis", name: "German Second Army, Maribor", unit: "German Second Army", label: "2nd Army", at: [15.62, 46.53], from: "1941-04-11", to: "1941-04-12", source: `${DAPAM}, p. 60 (command post moved to Maribor on 11 April)` },
    { force: "axis", name: "German Second Army, Zagreb", unit: "German Second Army", label: "2nd Army", at: [15.95, 45.84], from: "1941-04-13", to: "1941-04-18", source: `${DAPAM}, p. 61 (command post moved to Zagreb on the afternoon of 13 April)` },
  ],
  bases: [],
  civilians: [
    {
      kind: "bombed",
      name: "Belgrade",
      at: [20.46, 44.82],
      date: "1941-04-06",
      text: "In the early morning of 6 April some 150 bombers and dive-bombers attacked the city centre in three waves over about an hour and a half. The US Army study (1953) says more than 17,000 inhabitants lay dead; later estimates are much lower.",
      source: `${DAPAM}, p. 49; Wikipedia, 'Invasion of Yugoslavia'`,
    },
  ],
};

const scene: Scene = {
  id: "invasion-of-yugoslavia",
  kind: "operational",
  forces: recordById("invasion-of-yugoslavia")!.forces,
  sources: [
    { title: "The German Campaigns in the Balkans (Spring 1941), DA Pam 20-260", author: "US Department of the Army", year: 1953, kind: "official", page: "pp. 47–64 (Yugoslavia), 86–87 (southern Yugoslavia); Maps 4 and 5; read on HyperWar", url: "https://www.ibiblio.org/hyperwar/ETO/East/Balkans/Campaigns/index.html" },
    { title: "Invasion of Yugoslavia", kind: "web", url: "https://en.wikipedia.org/wiki/Invasion_of_Yugoslavia" },
    { title: "Treaty of Rapallo, 1920 (the Italian–Yugoslav border)", kind: "web", url: "https://en.wikipedia.org/wiki/Treaty_of_Rapallo,_1920" },
  ],
  summary:
    "After the coup in Belgrade of 27 March 1941 overthrew the government that had joined the Tripartite Pact, Germany attacked Yugoslavia on 6 April with Italy and Hungary. The Luftwaffe bombed Belgrade at dawn; German armies drove in from Bulgaria, Austria, Hungary and Romania and took Zagreb, Belgrade and Sarajevo in nine days (DA Pam 20-260).",
  outcome:
    "Axis victory in twelve days. German losses were 558 men: 151 killed, 392 wounded and 15 missing; some 254,000 Yugoslav prisoners were taken, not counting those taken by the Italians and Hungarians (DA Pam 20-260, p. 64). The armistice signed on 17 April took effect at noon on 18 April.",
  aftermath:
    "Yugoslavia was partitioned: the Independent State of Croatia under the Ustaše, a German-occupied Serbia, and annexations by Germany, Italy, Hungary and Bulgaria. King Peter II and the government went into exile. Resistance by the Partisans and the Chetniks began within months; see World War II in Yugoslavia.",
  civilians:
    "Belgrade was bombed at dawn on 6 April; the US Army study of 1953 put the dead at more than 17,000 (DA Pam 20-260, p. 49), a figure later estimates put much lower (Wikipedia).",
  phases: [
    { date: "1941-04-06", title: "Belgrade bombed", text: "At dawn the Luftwaffe bombs Belgrade in three waves, cutting the Yugoslav high command off from its armies. At 0530 the XL Panzer Corps crosses from Bulgaria toward Kumanovo and Stip; on the Austrian border German assault parties raid across the frontier (DA Pam 20-260, pp. 49–55, 86)." },
    { date: "1941-04-08", title: "Skoplje and Maribor", text: "Skoplje falls on the 7th and Prilep on the 8th: the railway from Belgrade to Salonika is cut. Kleist's First Panzer Group attacks from Bulgaria toward Nis, and a German raiding party enters Maribor (pp. 50, 57, 86)." },
    { date: "1941-04-10", title: "Zagreb", text: "Nis falls on the 9th, and Kleist drives down the Morava. On the 10th the 14th Panzer Division breaks out of the Drava bridgehead and covers almost 100 miles to Zagreb; Croat units mutiny, and the next day a Croatian state is proclaimed (pp. 50–53, 58–60)." },
    { date: "1941-04-12", title: "Belgrade falls", text: "The Italians attack from 11 April and meet the Germans at Vrbovsk; Hungarian troops occupy the land between the Danube and the Tisza. Three German forces converge on Belgrade, which an SS patrol enters on the evening of the 12th (pp. 52–55, 60–61)." },
    { date: "1941-04-15", title: "Sarajevo", text: "German pursuit groups race on the redoubt the Yugoslavs had hoped to hold. Tens of thousands surrender at Uzice, Zvornik and Doboj; on the 15th two panzer divisions enter Sarajevo and the Yugoslav Second Army capitulates (pp. 61–63)." },
    { date: "1941-04-18", title: "Armistice", text: "The armistice signed in Belgrade on 17 April takes effect at noon on the 18th, twelve days after the attack began (pp. 63–64)." },
  ],
  data,
};

export default scene;
