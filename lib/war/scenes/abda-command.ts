/*
  The American-British-Dutch-Australian Command, 15 January – 25 February
  1942 (Task 8j): the ground still held under General Wavell's command on
  four dates, and his headquarters at Lembang in Java.

  The anchor is Morton, Strategy and Command: The First Two Years (CMH
  1962), ch. 7 and appendix A (the directive and the boundaries of the
  ABDA area), read on HyperWar, with the CMH Chronology 1941–1945 (1960)
  for the dates of each loss. The ground is traced by hand (geo/j-seasia.ts)
  and approximate; rings over the sea are invisible (fills are clipped to
  the land). The Philippines were in the ABDA area, but Morton (p. 171)
  calls the tie to MacArthur's command "never more than nominal".
*/
import { recordById } from "../catalogue";
import type { CommandData, Scene } from "../types";
import { PACIFIC_LAND } from "./geo/j-pacific";
import { clip, clipAll } from "./geo/j-shapes";
import {
  AMBON, BALIKPAPAN, BATAAN_ABUCAY, BATAAN_ORION, BORNEO, BURMA_ALL, BURMA_BILIN, BURMA_TAVOY, CELEBES, DARWIN_AREA, EAST_INDIES,
  JAVA_FEB21, KENDARI, LESSER_SUNDAS_FEB21, MALAYA_JAN15, MALAYA_JAN24, NORTH_SUMATRA_FEB21, SOUTHERN_PHILIPPINES, SUMATRA_JAVA, TARAKAN,
} from "./geo/j-seasia";

const MORTON = "Morton, Strategy and Command: The First Two Years (CMH 1962)";
const CHRON = "Williams, Chronology 1941–1945 (CMH 1960)";
const BBOX = { lon0: 90, lon1: 150, lat0: -25, lat1: 25 };
// Burma north of 25°N lies beyond the map.
const [BURMA, BURMA_19_JAN, BURMA_15_FEB] = [BURMA_ALL, BURMA_TAVOY, BURMA_BILIN].map((r) => clip(r, BBOX));

const data: CommandData = {
  bbox: BBOX,
  land: clipAll(PACIFIC_LAND, BBOX),
  labels: [
    { text: "Burma", at: [96.0, 21.5], kind: "country" },
    { text: "Thailand", at: [101.0, 15.8], kind: "country" },
    { text: "Indochina", at: [106.0, 13.6], kind: "country" },
    { text: "Malaya", at: [102.0, 4.4], kind: "region" },
    { text: "Sumatra", at: [101.8, -0.6], kind: "region" },
    { text: "Java", at: [110.0, -7.3], kind: "region" },
    { text: "Borneo", at: [114.0, 0.8], kind: "region" },
    { text: "Celebes", at: [120.3, -2.0], kind: "region" },
    { text: "New Guinea", at: [138.5, -4.6], kind: "region" },
    { text: "Philippines", at: [124.6, 8.0], kind: "country" },
    { text: "Australia", at: [133.0, -20.5], kind: "country" },
    { text: "South China Sea", at: [113.0, 12.0], kind: "sea" },
    { text: "Java Sea", at: [111.5, -5.0], kind: "sea" },
    { text: "Indian Ocean", at: [98.0, -12.0], kind: "sea" },
    { text: "Banda Sea", at: [127.5, -5.9], kind: "sea" },
    { text: "Celebes Sea", at: [122.0, 3.6], kind: "sea" },
    { text: "Pacific Ocean", at: [138.0, 10.0], kind: "sea" },
  ],
  cities: [
    { name: "Batavia", at: [106.85, -6.2], capital: true },
    { name: "Singapore", at: [103.85, 1.29] },
    { name: "Rangoon", at: [96.16, 16.8], capital: true },
    { name: "Moulmein", at: [97.63, 16.49] },
    { name: "Kuala Lumpur", at: [101.69, 3.14] },
    { name: "Palembang", at: [104.75, -2.98] },
    { name: "Soerabaja", at: [112.75, -7.25] },
    { name: "Balikpapan", at: [116.83, -1.27] },
    { name: "Tarakan", at: [117.6, 3.3] },
    { name: "Makassar", at: [119.42, -5.14] },
    { name: "Menado", at: [124.84, 1.49] },
    { name: "Ambon", at: [128.18, -3.7] },
    { name: "Koepang", at: [123.6, -10.17] },
    { name: "Darwin", at: [130.84, -12.46] },
    { name: "Manila", at: [120.98, 14.6], capital: true },
    { name: "Davao", at: [125.6, 7.07] },
    { name: "Bangkok", at: [100.5, 13.75], capital: true },
  ],
  areas: [
    {
      date: "1942-01-15",
      area: [BURMA, MALAYA_JAN15, SUMATRA_JAVA, BORNEO, TARAKAN, CELEBES, EAST_INDIES, BATAAN_ABUCAY, SOUTHERN_PHILIPPINES],
      source: `${MORTON}, app. A, p. 609 (the boundaries), pp. 166–167 (British Borneo lost in December; Kuala Lumpur on 11 January; Tarakan and Menado on 11 January); ${CHRON}, pp. 13–15 (Bataan's Abucay–Mauban line; the Muar–Segamat–Mersing line in Johore). Approximate`,
    },
    {
      date: "1942-01-24",
      area: [BURMA_19_JAN, MALAYA_JAN24, SUMATRA_JAVA, BORNEO, TARAKAN, BALIKPAPAN, CELEBES, KENDARI, EAST_INDIES, DARWIN_AREA, BATAAN_ABUCAY, SOUTHERN_PHILIPPINES],
      source: `${CHRON}, pp. 16–18 (Tavoy on 19 January; the Batu Pahat–Ayer Hitam–Mersing line; Balikpapan and Kendari on 23–24 January; the Darwin area added to ABDA on 24 January); ${MORTON}, pp. 161, 175. Approximate: the inland edge of the Darwin area is ours`,
    },
    {
      date: "1942-02-15",
      area: [BURMA_15_FEB, SUMATRA_JAVA, EAST_INDIES, AMBON, DARWIN_AREA, BATAAN_ORION, SOUTHERN_PHILIPPINES],
      source: `${MORTON}, pp. 173–175 (Singapore surrenders on 15 February; by 10 February the Makassar Strait and the north shore of the Java Sea are in Japanese hands; Ambon taken); ${CHRON}, pp. 18–24 (Bataan's Orion–Bagac line from 26 January; Moulmein on 31 January; Bandjermasin on 13 February; Thaton on 15 February). Borneo and Celebes are dropped whole, though the Japanese held only their ports. Approximate`,
    },
    {
      date: "1942-02-21",
      area: [NORTH_SUMATRA_FEB21, JAVA_FEB21, LESSER_SUNDAS_FEB21, EAST_INDIES, AMBON, DARWIN_AREA, BATAAN_ORION, SOUTHERN_PHILIPPINES],
      source: `${MORTON}, pp. 175–176 (southern Sumatra lost by 17 February; Bali on 19 February; Timor on 20 February; Burma transferred to India Command on 21 February); ${CHRON}, pp. 24–25. Approximate`,
    },
  ],
  hqs: [
    {
      force: "allies",
      name: "ABDACOM, Lembang, Java (General Wavell)",
      label: "Lembang",
      at: [107.62, -6.81],
      from: "1942-01-15",
      to: "1942-02-25",
      source: `${MORTON}, pp. 168 (Wavell assumes command on 15 January, headquarters at Lembang, about ten miles north of Bandoeng), 177 (turns over command on 25 February); ${CHRON}, pp. 13, 26`,
    },
  ],
  subordinate: ["burma-campaign"],
};

const scene: Scene = {
  id: "abda-command",
  kind: "command",
  forces: recordById("abda-command")!.forces,
  sources: [
    { title: "Strategy and Command: The First Two Years (United States Army in World War II: The War in the Pacific)", author: "Louis Morton", year: 1962, kind: "official", page: "ch. 7, pp. 159–180; p. 249; app. A, pp. 607–609", url: "https://www.ibiblio.org/hyperwar/USA/USA-P-Strategy/index.html" },
    { title: "Chronology 1941–1945 (United States Army in World War II: Special Studies)", author: "Mary H. Williams", year: 1960, kind: "official", page: "pp. 11–28", url: "https://www.ibiblio.org/hyperwar/USA/USA-SS-Chronology/index.html" },
    { title: "American-British-Dutch-Australian Command", kind: "web", url: "https://en.wikipedia.org/wiki/American-British-Dutch-Australian_Command" },
  ],
  summary:
    "The first Allied supreme command of the war. Set up at the Washington conference and given to General Sir Archibald Wavell, it was to hold the Malay Barrier — the Malay Peninsula, Sumatra, Java and the islands east to northern Australia — together with Burma, and to support the Philippines (Morton, pp. 159, 607). Wavell took command on 15 January 1942 at Lembang in Java (p. 168).",
  outcome:
    "A defeat. In six weeks the Japanese took Malaya and Singapore, Borneo, Celebes, Ambon, southern Sumatra, Bali and Timor. Burma passed to India Command on 21 February, and on 25 February Wavell handed over to the Dutch and left for India (Morton, pp. 176–177).",
  aftermath:
    "Java fell in early March 1942; by 9 March the Japanese held the whole of the Netherlands Indies (Chronology, p. 28). The ABDA area was divided: the Combined Chiefs of Staff set up the South West Pacific Area under MacArthur and the Pacific Ocean Areas under Nimitz on 30 March 1942 (Morton, p. 249).",
  phases: [
    { date: "1942-01-15", title: "Wavell takes command", text: "ABDA opens on 15 January. British Borneo is already lost, the British are falling back into Johore, and on 11 January the Japanese have landed at Tarakan in Dutch Borneo and at Menado in Celebes." },
    { date: "1942-01-24", title: "Into the Indies", text: "The Japanese land at Balikpapan and Kendari; the Darwin area is added to the command. In Malaya the British fall back towards Singapore, and in Burma Tavoy is lost." },
    { date: "1942-02-15", title: "Singapore falls", text: "Singapore surrenders on 15 February, with more than 64,000 Indian, British and Australian troops. Ambon and the ports of Borneo and Celebes are gone, and Japanese paratroopers have landed at Palembang in Sumatra." },
    { date: "1942-02-21", title: "Java cut off", text: "Bali and Timor are taken on 19 and 20 February, isolating Java; Darwin is bombed on the 19th. On 21 February Burma passes to India Command." },
    { date: "1942-02-25", title: "The command dissolved", text: "Wavell turns over command to the Dutch on 25 February and leaves for India. Two days later the Allied fleet is defeated in the Battle of the Java Sea, and the Japanese land on Java on the night of 28 February." },
  ],
  data,
};

export default scene;
