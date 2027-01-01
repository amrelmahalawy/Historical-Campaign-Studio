/*
  Allied Force Headquarters, November 1942 – May 1945 (spec §11, "Command";
  plan Task 8h): the ground under the Allied command in the Mediterranean
  on ten dates, from French North Africa after Torch to all of Italy at
  the German surrender of 2 May 1945, and the headquarters' moves from
  Gibraltar to Algiers and Caserta.

  The anchors are the US Army's official histories: Howe, Northwest Africa
  (1957), Garland and Smyth, Sicily and the Surrender of Italy (1965),
  Blumenson, Salerno to Cassino (1969), and Fisher, Cassino to the Alps
  (1977). The Italian fronts are drawn by hand through the places they name
  for each date (geo/h-afhq-areas.ts): approximate, some 10–20 km.

  Left out: southern France (AFHQ commanded the landings of 15 August 1944
  until the forces there passed to SHAEF on 15 September; that month's
  ground is in the SHAEF and Southern France scenes), Greece (British
  troops under AFHQ landed in October 1944, but the ground they held is not
  traced in these sources), and the Eighth Army's ground in Libya before
  it entered Tunisia, which was Middle East Command's.
*/
import { recordById } from "../catalogue";
import type { CommandData, Scene } from "../types";
import { AFHQ_LAND } from "./geo/afhq";
import * as A from "./geo/h-afhq-areas";

const HOWE = "Howe, Northwest Africa: Seizing the Initiative in the West (US Army, 1957)";
const GS = "Garland and Smyth, Sicily and the Surrender of Italy (US Army, 1965)";
const BL = "Blumenson, Salerno to Cassino (US Army, 1969)";
const FI = "Fisher, Cassino to the Alps (US Army, 1977)";
const DRAWN = "the front drawn by hand through the places named: approximate, some 10–20 km";

const data: CommandData = {
  bbox: { lon0: -6, lon1: 30, lat0: 30, lat1: 47 },
  land: AFHQ_LAND,
  labels: [
    { text: "Mediterranean Sea", at: [18.0, 34.0], kind: "sea" },
    { text: "Tyrrhenian Sea", at: [12.0, 39.8], kind: "sea" },
    { text: "Adriatic Sea", at: [15.5, 43.0], kind: "sea" },
    { text: "FRENCH MOROCCO", at: [-4.5, 32.5], kind: "country" },
    { text: "ALGERIA", at: [3.0, 33.0], kind: "country" },
    { text: "TUNISIA", at: [9.3, 33.8], kind: "country" },
    { text: "LIBYA", at: [17.0, 30.8], kind: "country" },
    { text: "ITALY", at: [12.6, 42.6], kind: "country" },
    { text: "FRANCE", at: [3.0, 45.5], kind: "country" },
    { text: "SPAIN", at: [-3.0, 40.0], kind: "country" },
    { text: "YUGOSLAVIA", at: [19.0, 44.5], kind: "country" },
    { text: "GREECE", at: [22.0, 39.5], kind: "country" },
    { text: "TURKEY", at: [28.5, 39.0], kind: "country" },
  ],
  cities: [
    { name: "Algiers", at: [3.06, 36.75] },
    { name: "Gibraltar", at: [-5.35, 36.14] },
    { name: "Tunis", at: [10.18, 36.8] },
    { name: "Palermo", at: [13.36, 38.12] },
    { name: "Naples", at: [14.27, 40.85] },
    { name: "Caserta", at: [14.33, 41.07] },
    { name: "Rome", at: [12.5, 41.9], capital: true },
    { name: "Florence", at: [11.25, 43.77] },
    { name: "Bologna", at: [11.34, 44.49] },
    { name: "Athens", at: [23.73, 37.98] },
  ],
  areas: [
    { date: "1942-11-13", area: A.AFHQ_NOV42, source: `French Morocco and Algeria after the cease-fires and Darlan's agreement with Clark (${HOWE}, pp. 171, 224, 252, 262–266)` },
    { date: "1943-02-14", area: A.AFHQ_FEB43, source: `The Tunisian front of 13–14 February, as in the Tunisia scene (${HOWE}, maps 6 and 10, pp. 401–410); ${DRAWN}` },
    { date: "1943-05-13", area: A.AFHQ_MAY43, source: `All of Tunisia after the Axis surrender (${HOWE}, pp. 665–666)` },
    { date: "1943-08-17", area: A.AFHQ_AUG43, source: `Sicily, after the British and Americans entered Messina on 17 August (${GS}, pp. 406–416 and map IX)` },
    { date: "1943-10-07", area: A.AFHQ_OCT43, source: `Sardinia and Corsica, abandoned by the Germans in September and early October, and the mainland to the Volturno and the Biferno at Termoli (${BL}, pp. 152, 165–171 and map 3, 'The Situation at the Volturno, 7 October 1943'); ${DRAWN}` },
    { date: "1944-01-16", area: A.AFHQ_JAN44, source: `The Gustav Line from the mouth of the Garigliano by Cassino to Ortona, taken on 28 December (${BL}, pp. 259, 313–323 and map 9); ${DRAWN}` },
    { date: "1944-06-04", area: A.AFHQ_JUN44, source: `The front on the day the Fifth Army entered Rome (${FI}, pp. 192–213 and maps VII and 6); ${DRAWN}` },
    { date: "1944-08-25", area: A.AFHQ_AUG44, source: `The line of the Arno from Pisa to Florence and over the mountains to the Metauro, on the eve of the Gothic Line offensive (${FI}, pp. 270, 290–293, 301); ${DRAWN}` },
    { date: "1944-12-31", area: A.AFHQ_DEC44, source: `The winter line south of Bologna, with Ravenna (taken 4 December) and Faenza (16 December) (${FI}, p. 410); ${DRAWN}` },
    { date: "1945-05-02", area: A.AFHQ_MAY45, source: `All of Italy at the cease-fire of 2 May (${FI}, pp. 512, 527–528)` },
  ],
  hqs: [
    { force: "allies", unit: "Eisenhower's command post", kind: "command_post", name: "General Eisenhower's advanced command post in the Rock of Gibraltar", label: "Gibraltar", at: [-5.35, 36.14], from: "1942-11-05", to: "1942-11-24", source: `${HOWE}, pp. 84 (set up on 5–6 November) and 309 (moved to Algiers on 25 November)` },
    { force: "allies", unit: "Allied Force Headquarters", kind: "army_hq", name: "Allied Force Headquarters, Hotel St. Georges, Algiers", label: "Algiers", at: [3.05, 36.75], from: "1942-11-25", to: "1944-06", source: `${HOWE}, pp. 309, 495 (AFHQ filled the Hotel St. Georges, the Hotel Alexandra and other buildings); ${BL}, p. 303; the move to Caserta in July 1944 from Wikipedia, 'Allied Force Headquarters'` },
    { force: "allies", unit: "Allied Force Headquarters", kind: "army_hq", name: "Allied Force Headquarters, the Royal Palace, Caserta", label: "Caserta", at: [14.33, 41.07], from: "1944-07", to: "1945-05", source: `${FI}, pp. 310 (AFHQ at Caserta in August 1944) and 527 (the surrender agreed at Caserta); Wikipedia, 'Allied Force Headquarters'` },
  ],
  subordinate: ["french-north-africa", "tunisia", "invasion-of-sicily", "liberation-of-corsica", "italian-campaign", "southern-france"],
};

const scene: Scene = {
  id: "afhq",
  kind: "command",
  forces: recordById("afhq")!.forces,
  sources: [
    { title: "Northwest Africa: Seizing the Initiative in the West", author: "George F. Howe", year: 1957, kind: "official", page: "pp. 84, 171, 224, 252, 262–266, 309, 401–410, 475–492, 495, 665–666 and maps 6 and 10", url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-NWA/index.html" },
    { title: "Sicily and the Surrender of Italy", author: "Albert N. Garland and Howard McGaw Smyth", year: 1965, kind: "official", page: "pp. 406–416 and map IX", url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-Sicily/index.html" },
    { title: "Salerno to Cassino", author: "Martin Blumenson", year: 1969, kind: "official", page: "pp. 54, 152, 165–171, 259, 303, 313–323 and maps 3 and 9", url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-Salerno/index.html" },
    { title: "Cassino to the Alps", author: "Ernest F. Fisher, Jr.", year: 1977, kind: "official", page: "pp. 192–213, 270, 290–293, 301, 310, 410, 512, 527–528 and maps VII and 6", url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-Cassino/index.html" },
    { title: "Allied Force Headquarters", kind: "web", url: "https://en.wikipedia.org/wiki/Allied_Force_Headquarters" },
  ],
  summary:
    "The Anglo-American headquarters that commanded the Allied forces in the western Mediterranean under Eisenhower, and from January 1944 under General Sir Henry Maitland Wilson and then Field Marshal Alexander: the landings in French North Africa, the Tunisian campaign, Sicily, the Italian campaign and the landings in southern France.",
  outcome:
    "Its armies cleared North Africa by May 1943, took Sicily and knocked Italy out of the war, and fought up the Italian peninsula until the German forces in Italy surrendered at Caserta, effective 2 May 1945 (Fisher, pp. 527–528).",
  aftermath: "AFHQ stayed in being after the war until it was dissolved on 17 September 1947 (Wikipedia, 'Allied Force Headquarters').",
  phases: [
    { date: "1942-11-08", title: "Torch", text: "Eisenhower commands the landings in French Morocco and Algeria from a command post in the Rock of Gibraltar; on 25 November it moves to Algiers, where AFHQ fills the Hotel St. Georges (Howe, pp. 84, 309, 495)." },
    { date: "1942-11-13", title: "French North Africa", text: "After the cease-fires, Darlan's agreement with Clark brings the French authorities and forces in North Africa over to the Allies (Howe, pp. 262–266)." },
    { date: "1943-02-14", title: "Tunisia", text: "The First Army, the US II Corps and the French hold western Tunisia against the Axis bridgehead; late on 19 February General Alexander takes command of the new 18 Army Group, over the First and Eighth Armies (Howe, pp. 475, 486, 492)." },
    { date: "1943-05-13", title: "North Africa cleared", text: "The Axis forces in Tunisia surrender; some 275,000 prisoners are taken (Howe, pp. 665–666)." },
    { date: "1943-08-17", title: "Sicily", text: "The Allies land in Sicily on 10 July and race the Germans, crossing to the mainland, to Messina, entered on 17 August (Garland and Smyth, pp. 406–416)." },
    { date: "1943-10-07", title: "The mainland", text: "Eisenhower announces Italy's surrender on the evening of 8 September; the Allies land at Salerno, take Naples on 1 October and close to the Volturno; on the Adriatic the Eighth Army holds Termoli. The Germans abandon Sardinia and Corsica (Blumenson, pp. 54, 152, 165–171)." },
    { date: "1944-01-16", title: "The Gustav Line", text: "The winter's fighting brings the Allies to the Gustav Line along the Garigliano and Rapido and to Ortona; on 17 January the British cross the Garigliano and on the 22nd the Allies land at Anzio (Blumenson, pp. 259, 313–323)." },
    { date: "1944-06-04", title: "Rome", text: "The spring offensive breaks the Gustav Line in May; the Fifth Army breaks out of Anzio and enters Rome on 4 June (Fisher, pp. 192–213)." },
    { date: "1944-08-25", title: "The Arno", text: "The Allies reach the Arno and Florence, where the last Germans withdraw on 7 August, and the Metauro on the Adriatic; AFHQ, now at Caserta, also commands the landings in southern France on 15 August (Fisher, pp. 270, 290–293, 310)." },
    { date: "1944-12-31", title: "The Gothic Line", text: "The autumn offensive breaks into the Gothic Line but halts in the mountains south of Bologna and on the Romagna plain beyond Ravenna and Faenza (Fisher, p. 410)." },
    { date: "1945-05-02", title: "Surrender", text: "The spring offensive breaks into the Po valley in April; the German surrender signed at Caserta takes effect at 2 p.m. on 2 May (Fisher, pp. 527–528)." },
  ],
  data,
};

export default scene;
