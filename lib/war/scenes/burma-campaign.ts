/*
  The Burma Campaign, December 1941 – September 1945 (Task 8j): the
  Japanese conquest of Burma in 1942, the battles on the Indian frontier and
  in northern Burma in 1944, and the reconquest in 1945.

  The anchor is the CMH Chronology 1941–1945 (1960), with Romanus and
  Sunderland, Stilwell's Mission to China (1953), and Morton, Strategy and
  Command (1962), read on HyperWar; the Karen levies of 1945 are from
  Wikipedia. The lines are traced by hand (geo/j-burma-fronts.ts) and are
  approximate. Thailand, Japan's ally, is drawn with the Japanese ground.
  The Kachin levies' country round Fort Hertz, never taken by the Japanese,
  is not drawn: no source we read gives its bounds and dates.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { BURMA_LAND } from "./geo/j-burma";
import { B_ALLIES, B_JAPAN } from "./geo/j-burma-fronts";

const CHRON = "Williams, Chronology 1941–1945 (CMH 1960)";
const MISSION = "Romanus and Sunderland, Stilwell's Mission to China (CMH 1953)";
const MORTON = "Morton, Strategy and Command: The First Two Years (CMH 1962)";
const CHARACTER = "Wikipedia, 'Operation Character'";
const front = (date: string) => ({ allies: B_ALLIES[date], japan: B_JAPAN[date] });

const data: OperationalData = {
  bbox: { lon0: 88, lon1: 102, lat0: 9, lat1: 29 },
  land: BURMA_LAND,
  rivers: [],
  labels: [
    { text: "Burma", at: [95.2, 23.0], kind: "country" },
    { text: "India", at: [91.2, 25.4], kind: "country" },
    { text: "China", at: [100.8, 25.8], kind: "country" },
    { text: "Thailand", at: [100.6, 16.2], kind: "country" },
    { text: "Bay of Bengal", at: [90.2, 15.5], kind: "sea" },
    { text: "Andaman Sea", at: [96.2, 12.5], kind: "sea" },
  ],
  cities: [
    { name: "Rangoon", at: [96.16, 16.8], capital: true },
    { name: "Mandalay", at: [96.08, 21.97] },
    { name: "Moulmein", at: [97.63, 16.49] },
    { name: "Toungoo", at: [96.43, 18.94] },
    { name: "Meiktila", at: [95.87, 20.88] },
    { name: "Lashio", at: [97.75, 22.93] },
    { name: "Myitkyina", at: [97.4, 25.38] },
    { name: "Akyab", at: [92.9, 20.15] },
    { name: "Imphal", at: [93.94, 24.82] },
    { name: "Kohima", at: [94.11, 25.67] },
    { name: "Ledo", at: [95.73, 27.29] },
    { name: "Chittagong", at: [91.83, 22.36] },
    { name: "Calcutta", at: [88.36, 22.57] },
    { name: "Bangkok", at: [100.5, 13.75], capital: true },
  ],
  phases: [
    {
      date: "1942-01-20",
      source: `${CHRON}, pp. 7, 16 (Bokpyin overrun on 19 December 1941; Tavoy on 19 January 1942, Mergui given up; the Japanese cross into Burma in force on 20 January). Approximate`,
      front: front("1942-01-20"),
      moves: [{ force: "japan", formation: "Japanese across the Dawna hills", path: [[98.6, 16.75], [98.2, 16.6], [97.75, 16.5]] }],
      battles: [
        { name: "Tavoy", at: [98.2, 14.08], date: "1942-01-19", kind: "occupation", source: `${CHRON}, p. 16` },
        { name: "Moulmein", at: [97.63, 16.49], date: "1942-01-30", to: "1942-01-31", text: "The Japanese attack Moulmein and take its airfield; the garrison withdraws across the Salween to Martaban.", source: `${CHRON}, pp. 20–21` },
      ],
    },
    {
      date: "1942-03-08",
      source: `${CHRON}, pp. 25–27 (the Sittang bridge blown on 23 February; Pegu); ${MORTON}, p. 180 (Rangoon taken on 8 March). Approximate`,
      front: front("1942-03-08"),
      moves: [
        { force: "japan", formation: "Japanese drive on Rangoon", path: [[97.1, 17.4], [96.6, 17.3], [96.25, 16.9]] },
        { force: "japan", formation: "56th Division on Lashio", path: [[97.0, 19.7], [97.5, 21.0], [97.72, 22.8]] },
      ],
      battles: [
        { name: "Sittang bridge", at: [97.03, 17.43], date: "1942-02-22", to: "1942-02-23", text: "The 17th Indian Division blows the bridge at 0530 on 23 February with two of its brigades still east of the river; the battle is disastrous for it.", source: `${CHRON}, p. 25` },
        { name: "Rangoon", at: [96.16, 16.8], date: "1942-03-08", kind: "occupation", source: `${MORTON}, p. 180` },
        { name: "Yenangyaung", at: [94.87, 20.46], date: "1942-04-17", to: "1942-04-19", text: "The Burma 1st Division is cut off at the oilfields; the Chinese 38th Division drives through to relieve it.", source: `${CHRON}, pp. 33–34` },
      ],
    },
    {
      date: "1942-05-20",
      source: `${CHRON}, pp. 35–38 (Lashio on 29 April; Mandalay given up on 30 April; Akyab evacuated and Bhamo taken on 4 May; Myitkyina on 8 May; the Japanese across the Salween on 12 May; the British reach Tamu on 14 May); ${MISSION}, pp. 128, 139–141. The Andaman Islands, given up on 12 March (${CHRON}, p. 28), are drawn Japanese from here. Approximate`,
      front: front("1942-05-20"),
      moves: [{ force: "allies", formation: "Burma Corps withdraws to India", path: [[95.1, 22.1], [94.75, 22.8], [94.35, 24.1]] }],
      battles: [
        { name: "Lashio", at: [97.75, 22.93], date: "1942-04-29", kind: "occupation", text: "The Japanese overrun Lashio, terminus of the Burma Road: the blockade of China is complete.", source: `${CHRON}, p. 35` },
        { name: "Myitkyina", at: [97.4, 25.38], date: "1942-05-08", kind: "occupation", source: `${CHRON}, p. 37` },
      ],
    },
    {
      date: "1944-04-17",
      source: `${CHRON}, pp. 179–187 (Walawbum on 9 March gives the Chinese the Hukawng valley; Shaduzup on 29 March; the Japanese cut the Imphal–Kohima road on 29 March and surround IV Corps at Imphal by 9 April). The Japanese ground in Manipur is generalised; the Imphal plain is a pocket. Approximate`,
      front: front("1944-04-17"),
      moves: [
        { force: "japan", formation: "Japanese offensive on Imphal", path: [[95.0, 24.1], [94.55, 24.35], [94.2, 24.55]] },
        { force: "japan", formation: "Japanese thrust on Kohima", path: [[95.2, 25.2], [94.6, 25.5], [94.25, 25.68]] },
        { force: "allies", formation: "Chinese and Americans down the Hukawng", path: [[96.0, 26.75], [96.4, 26.35], [96.7, 26.1]] },
      ],
      battles: [
        { name: "Walawbum", at: [96.6, 26.3], date: "1944-03-09", text: "Chinese troops enter Walawbum after the Japanese 18th Division has escaped; the Chinese now hold the Hukawng valley.", source: `${CHRON}, p. 179` },
        { name: "Nhpum Ga", at: [96.85, 26.45], date: "1944-03-31", to: "1944-04-09", source: `${CHRON}, pp. 184–186` },
        { name: "Imphal", at: [93.94, 24.82], date: "1944-03-29", to: "1944-06-22", text: "IV Corps, surrounded on the Imphal plain and supplied by air, holds until the road to Kohima is reopened on 22 June.", source: `${CHRON}, pp. 184, 186, 216` },
        { name: "Kohima", at: [94.11, 25.67], date: "1944-04-05", to: "1944-06-05", text: "The garrison is besieged until the 2nd Division reaches it on 20 April; the battle ends on 5 June when the Aradura spur is cleared.", source: `${CHRON}, pp. 185, 187, 202` },
      ],
    },
    {
      date: "1944-08-03",
      source: `${CHRON}, pp. 216, 219, 230, 242 (the Kohima–Imphal road reopened on 22 June; Mogaung on 26 June; the Ukhrul area cleared on 14 July; Myitkyina falls on 3 August). Approximate`,
      front: front("1944-08-03"),
      moves: [{ force: "allies", formation: "Myitkyina Task Force", path: [[96.75, 26.0], [97.0, 25.65], [97.35, 25.45]] }],
      battles: [
        { name: "Imphal", at: [93.94, 24.82], date: "1944-03-29", to: "1944-06-22", source: `${CHRON}, pp. 184, 216` },
        { name: "Mogaung", at: [96.94, 25.3], date: "1944-06-22", to: "1944-06-26", text: "Chindits of the 77th Brigade and the Chinese 114th Regiment take Mogaung.", source: `${CHRON}, pp. 216, 219` },
        { name: "Myitkyina", at: [97.4, 25.38], date: "1944-05-17", to: "1944-08-03", text: "Merrill's Marauders and Chinese troops seize the airstrip on 17 May; the town falls at 1545 on 3 August.", source: `${CHRON}, pp. 194, 242` },
      ],
    },
    {
      date: "1945-03-21",
      source: `${CHRON}, pp. 367–446 (Akyab on 4 January; Ramree by 9 February; the Burma Road reopened on 27 January; Meiktila largely taken by 4 March; Lashio on 7 March; Fort Dufferin in Mandalay on 20 March). Approximate`,
      front: front("1945-03-21"),
      moves: [
        { force: "allies", formation: "IV Corps strikes for Meiktila", path: [[94.6, 21.4], [95.2, 21.1], [95.75, 20.92]] },
        { force: "allies", formation: "XXXIII Corps on Mandalay", path: [[95.4, 22.4], [95.8, 22.1], [96.0, 22.0]] },
      ],
      battles: [
        { name: "Ramree Island", at: [93.85, 19.1], date: "1945-01-21", to: "1945-02-09", source: `${CHRON}, pp. 380, 399` },
        { name: "Meiktila", at: [95.87, 20.88], date: "1945-03-01", to: "1945-03-30", text: "The 17th Indian Division takes Meiktila in four days and holds it against Japanese counter-attacks until the end of March.", source: `${CHRON}, pp. 425, 430, 463; Wikipedia, 'Burma campaign (1944–1945)'` },
        { name: "Lashio", at: [97.75, 22.93], date: "1945-03-07", kind: "occupation", source: `${CHRON}, p. 430` },
        { name: "Mandalay", at: [96.08, 21.97], date: "1945-03-14", to: "1945-03-20", text: "The 19th Indian Division clears the city by 14 March and breaks into Fort Dufferin on the 20th to find the Japanese gone.", source: `${CHRON}, pp. 438, 446` },
      ],
    },
    {
      date: "1945-05-03",
      source: `${CHRON}, pp. 459, 486–532 (the Burma National Army rises on 28 March; Pyawbwe on 10 April; Toungoo on 22 April; Pegu and Prome on 2 May; Rangoon entered on 3 May); Wikipedia, 'Burma campaign (1944–1945)' (the 28th Army cut off in the Pegu Yomas, a pocket here). Approximate`,
      front: front("1945-05-03"),
      moves: [
        { force: "allies", formation: "IV Corps down the railway to Pegu", path: [[96.1, 20.5], [96.35, 19.1], [96.48, 17.45]] },
        { force: "allies", formation: "XXXIII Corps down the Irrawaddy", path: [[94.9, 20.4], [95.05, 19.4], [95.22, 18.85]] },
        { force: "allies", formation: "26th Indian Division lands at Rangoon", path: [[96.35, 15.9], [96.3, 16.4], [96.22, 16.7]] },
      ],
      battles: [
        { name: "Toungoo", at: [96.43, 18.94], date: "1945-04-22", kind: "occupation", source: `${CHRON}, p. 511` },
        { name: "Pegu", at: [96.48, 17.33], date: "1945-04-29", to: "1945-05-02", source: `${CHRON}, pp. 523, 525, 528` },
        { name: "Rangoon", at: [96.16, 16.8], date: "1945-05-02", to: "1945-05-03", kind: "occupation", text: "An RAF pilot lands at Mingaladon on 2 May and finds the Japanese gone; the 26th Indian Division, landed from the sea, enters the city on the 3rd.", source: `${CHRON}, pp. 528, 530` },
      ],
    },
  ],
  hqs: [],
  bases: [],
  partisans: [
    {
      force: "resistance",
      name: "Karen levies (Operation Character)",
      region: [[96.6, 19.6], [97.4, 19.8], [97.6, 18.6], [97.3, 17.5], [96.95, 17.4], [96.7, 18.2]],
      from: "1945-02",
      to: "1945-09-13",
      source: `${CHARACTER} (some 12,000 Karen guerrillas in the Karen Hills, organised by Force 136 from late February 1945). Outline approximate`,
      actions: [
        { date: "1945-04-13", to: "1945-04-22", at: [96.85, 18.95], kind: "ambush", name: "The race for Toungoo", text: "Karen levies ambush the road to Toungoo and blow its bridges, delaying the Japanese 15th Division until IV Corps has taken the town.", source: CHARACTER },
      ],
    },
    {
      force: "resistance",
      name: "Burma National Army and the Anti-Fascist Organisation",
      from: "1945-03-28",
      to: "1945-09-13",
      source: `${CHRON}, p. 459 (the Burma National Army rises against the Japanese in central and southern Burma on 28 March 1945)`,
      actions: [],
    },
  ],
  civilians: [
    {
      kind: "bombed",
      name: "Rangoon",
      at: [96.16, 16.8],
      date: "1941-12-23",
      to: "1942-02-28",
      text: "Japanese bombers attack Rangoon from 23 December 1941 until late February; the flight of the city's labourers stops work in the port.",
      source: `${CHRON}, p. 8`,
    },
    {
      kind: "refugees",
      name: "The refugee trail",
      at: [96.2, 26.68],
      date: "1942-05",
      to: "1942-08",
      text: "Some 30,000 people set out from Burma for India by the trail through the Hukawng valley to Ledo; about 23,000 got through. Food was dropped to them from the air at Shingbwiyang.",
      source: `${MISSION}, p. 141`,
    },
  ],
};

const scene: Scene = {
  id: "burma-campaign",
  kind: "operational",
  forces: recordById("burma-campaign")!.forces,
  sources: [
    { title: "Chronology 1941–1945 (United States Army in World War II: Special Studies)", author: "Mary H. Williams", year: 1960, kind: "official", page: "pp. 7–38, 179–242, 367–532", url: "https://www.ibiblio.org/hyperwar/USA/USA-SS-Chronology/index.html" },
    { title: "Stilwell's Mission to China (United States Army in World War II: China-Burma-India Theater)", author: "Charles F. Romanus and Riley Sunderland", year: 1953, kind: "official", page: "pp. 128, 139–141", url: "https://www.ibiblio.org/hyperwar/USA/USA-CBI-Mission/index.html" },
    { title: "Strategy and Command: The First Two Years", author: "Louis Morton", year: 1962, kind: "official", page: "pp. 179–180", url: "https://www.ibiblio.org/hyperwar/USA/USA-P-Strategy/index.html" },
    { title: "Operation Character", kind: "web", url: "https://en.wikipedia.org/wiki/Operation_Character" },
    { title: "Burma campaign (1944–1945)", kind: "web", url: "https://en.wikipedia.org/wiki/Burma_campaign_(1944%E2%80%931945)" },
  ],
  summary:
    "Japan invaded Burma from Thailand in January 1942 to cut the road to China and guard the flank of its southern conquests. By May the British, Indian, Burmese and Chinese forces had been driven out to India and China. The Allies came back in 1944, from Ledo in the north and, after the Japanese offensive on Imphal and Kohima failed, across the Chindwin; in 1945 they retook central Burma and Rangoon.",
  outcome:
    "An Allied victory. Rangoon was retaken on 3 May 1945 (Chronology, p. 530). The Japanese forces left in Burma, among them the 28th Army cut off in the Pegu Yomas, lost heavily breaking out across the Sittang in July (Wikipedia).",
  aftermath:
    "The British Twelfth Army took over in Burma at the end of May 1945 (Chronology, p. 541).",
  civilians:
    "The campaign was fought over the homes of Burmese, Indian and Chinese civilians. The bombing of Rangoon from December 1941 drove the city's labourers out (Chronology, p. 8), and in 1942 refugees streamed out of Burma ahead of the Japanese: of some 30,000 who took the trail through the Hukawng valley, about 7,000 died (Romanus and Sunderland, Mission, p. 141). The map marks these; it shows nothing happening to anyone.",
  phases: [
    { date: "1942-01-20", title: "Invasion", text: "After taking Tenasserim's southern tip, the Japanese 15th Army crosses from Thailand on 20 January towards Moulmein, which falls at the end of the month." },
    { date: "1942-03-08", title: "Rangoon falls", text: "The 17th Indian Division is wrecked at the Sittang bridge in February, and Rangoon is lost on 8 March. Chinese armies come in to hold the Sittang valley while the British hold the Irrawaddy." },
    { date: "1942-05-20", title: "Burma lost", text: "The Japanese take Lashio on 29 April, cutting the Burma Road, and Myitkyina on 8 May. The Burma Corps reaches Tamu in India on 14 May; Stilwell and part of the Chinese forces walk out to India." },
    { date: "1944-04-17", title: "Imphal and Kohima", text: "In the north, Chinese and American troops have cleared the Hukawng valley. In March the Japanese invade India, surrounding the British at Imphal and Kohima." },
    { date: "1944-08-03", title: "The Japanese thrown back", text: "Kohima and Imphal hold, and the Japanese offensive fails. In the north Mogaung falls in June and Myitkyina on 3 August." },
    { date: "1945-03-21", title: "Meiktila and Mandalay", text: "The Fourteenth Army crosses the Irrawaddy: IV Corps seizes Meiktila and holds it, and Mandalay falls on 20 March. In the north the Burma Road is open again." },
    { date: "1945-05-03", title: "Rangoon retaken", text: "The Burma National Army turns on the Japanese on 28 March. IV Corps drives down the railway to Pegu, Karen levies hold up the Japanese on the way to Toungoo, and Rangoon is entered from the sea on 3 May." },
  ],
  data,
};

export default scene;
