/**
 * The air war against Japan, 18 April 1942 – 2 September 1945 (Task 8j):
 * the raids that marked its stages, from the Doolittle Raid to the atomic
 * bombings, each with its date, the aircraft sent and lost, and the places
 * hit with their losses as sourced text, never animated (spec §11: for
 * Hiroshima and Nagasaki, the B-29 routes from Tinian and the two cities
 * with the date and time, and no explosion).
 *
 * The anchor is Craven and Cate, The Army Air Forces in World War II,
 * vol. V (1953), read on HyperWar, with the CMH Chronology for the
 * Doolittle Raid. The bases the raids flew from (the carrier Hornet, the
 * airfields round Chengdu in China, Saipan, Guam and Tinian) lie off this
 * map, so each stream enters at the map's edge; the routes between the
 * places the sources name are ours, schematic.
 */
import { JAPAN_LAND } from "./geo/j-japan";
import type { AirData, Scene } from "../types";
import { recordById } from "../catalogue";

const CC = "Craven and Cate, The Army Air Forces in World War II, vol. V (1953)";
const CHRON = "Williams, Chronology 1941–1945 (CMH 1960)";

const PHASES = [
  {
    date: "1942-04-18",
    title: "The Doolittle Raid",
    text: "Sixteen B-25s of the 17th Bombardment Group take off from the carrier Hornet some 800 miles from Tokyo and from 1215 bomb Tokyo, Yokohama, Kobe and Nagoya. All crash-land or are abandoned in China, except one that lands near Vladivostok, where its crew is interned. Two crews are captured, and some of the airmen are executed in October 1942.",
  },
  {
    date: "1944-06-15",
    title: "Yawata",
    text: "The first B-29 raid on Japan: from the bases round Chengdu in China, staged forward from India, 68 Superfortresses set out by night against the Imperial Iron and Steel Works at Yawata. Forty-seven bomb the primary target; seven planes and 55 men are lost.",
  },
  {
    date: "1944-11-24",
    title: "Tokyo from the Marianas",
    text: "With the Marianas taken, XXI Bomber Command opens the campaign against Japan's aircraft industry: 111 B-29s take off from Isley Field on Saipan against the Nakajima engine plant at Musashino on the edge of Tokyo. Seventeen turn back; 24 bomb the plant and 64 the docks and the city.",
  },
  {
    date: "1945-03-09",
    title: "The fire raid on Tokyo",
    text: "The B-29s turn to low-level night attacks with incendiaries. On the night of 9–10 March 334 bombers burn out 15.8 square miles of Tokyo: some 83,800 people are killed and more than a million made homeless.",
  },
  {
    date: "1945-08-06",
    title: "Hiroshima",
    text: "The Enola Gay takes off from North Field on Tinian at 0245 with two observation planes, meets them over Iwo Jima, and at 0815 Hiroshima time drops the first atomic bomb used in war on the city.",
  },
  {
    date: "1945-08-09",
    title: "Nagasaki",
    text: "Bock's Car, with two other planes, takes off at 0349 for Kokura; finding it covered, it turns to the secondary target, Nagasaki, and drops the second atomic bomb at 1058. The Soviet Union has entered the war the same day.",
  },
  {
    date: "1945-09-02",
    title: "Surrender",
    text: "Japan accepted the Allied terms on 14 August, and offensive action ended on the 15th. On 2 September Japan signs the instrument of surrender aboard USS Missouri in Tokyo Bay.",
  },
];

const data: AirData = {
  bbox: { lon0: 122, lon1: 150, lat0: 24, lat1: 46 },
  land: JAPAN_LAND,
  labels: [
    { text: "Japan", at: [138.3, 36.4], kind: "country" },
    { text: "Korea", at: [127.6, 37.0], kind: "country" },
    { text: "Sea of Japan", at: [134.5, 39.8], kind: "sea" },
    { text: "Pacific Ocean", at: [145.0, 31.0], kind: "sea" },
    { text: "East China Sea", at: [126.0, 29.5], kind: "sea" },
  ],
  cities: [
    { name: "Tokyo", at: [139.69, 35.69], capital: true },
    { name: "Yokohama", at: [139.64, 35.44] },
    { name: "Nagoya", at: [136.9, 35.18] },
    { name: "Osaka", at: [135.5, 34.69] },
    { name: "Kobe", at: [135.19, 34.69] },
    { name: "Kokura", at: [130.88, 33.88] },
    { name: "Sapporo", at: [141.35, 43.06] },
    { name: "Seoul", at: [126.98, 37.57] },
    { name: "Naha", at: [127.68, 26.21] },
  ],
  phases: PHASES.map(({ date, title }) => ({ date, title })),
  bases: [],
  raids: [
    {
      date: "1942-04-18",
      force: "allies",
      from: "the carrier USS Hornet, some 800 miles from Tokyo (off the map to the east)",
      target: "Tokyo",
      time: "midday",
      aircraft: 16,
      lost: 16,
      route: [[150, 35.9], [145.0, 35.85], [139.75, 35.69]],
      text: "B-25s of the 17th Bombardment Group, striking from 1215 on Tokyo, Kobe, Yokohama and Nagoya (the stream drawn ends at Tokyo). All sixteen were lost, though none to the defences over Japan: all crash-landed or were abandoned in China, except one that landed near Vladivostok.",
      source: `${CHRON}, p. 34`,
    },
    {
      date: "1944-06-15",
      force: "allies",
      from: "XX Bomber Command's staging fields round Chengdu, China (off the map to the west)",
      target: "Yawata steel works",
      time: "night",
      aircraft: 68,
      lost: 7,
      route: [[122, 32.3], [127.0, 33.2], [130.8, 33.87]],
      text: "75 B-29s were dispatched and 68 got airborne; 47 bombed the primary target, the first over it at 2338 China time. Seven planes and 55 men were lost.",
      source: `${CC}, pp. 99–101`,
    },
    {
      date: "1944-11-24",
      force: "allies",
      from: "Isley Field, Saipan (off the map to the south)",
      target: "Musashino aircraft plant",
      aircraft: 111,
      lost: 2,
      route: [[144.5, 24.0], [142.2, 30.0], [140.0, 34.8], [139.56, 35.71]],
      text: "111 B-29s took off at 0615; 17 turned back. 24 bombed the Nakajima plant and 64 the docks and urban areas. Two B-29s were lost.",
      source: `${CC}, pp. 558–559`,
    },
    {
      date: "1945-03-09",
      force: "allies",
      from: "Guam, Saipan and Tinian (off the map to the south)",
      target: "Tokyo",
      time: "night",
      aircraft: 334,
      lost: 14,
      route: [[144.0, 24.0], [141.6, 30.0], [140.0, 34.8], [139.8, 35.68]],
      text: "334 B-29s, low and by night, with incendiaries. Flak damaged 42; 14 were lost, and the crews of 5 of them were picked up (4.2 per cent).",
      source: `${CC}, pp. 614–616`,
    },
    {
      date: "1945-08-06",
      force: "allies",
      from: "North Field, Tinian (off the map to the south), by way of Iwo Jima",
      target: "Hiroshima",
      time: "morning",
      aircraft: 3,
      lost: 0,
      route: [[143.0, 24.0], [141.32, 24.78], [134.8, 32.3], [132.45, 34.39]],
      text: "The Enola Gay with two observation planes; take-off at 0245, rendezvous over Iwo Jima, bomb released at 0815 Hiroshima time.",
      source: `${CC}, pp. 716–717`,
    },
    {
      date: "1945-08-09",
      force: "allies",
      from: "North Field, Tinian (off the map to the south)",
      target: "Nagasaki",
      time: "morning",
      aircraft: 3,
      lost: 0,
      route: [[142.0, 24.0], [134.0, 30.0], [130.88, 33.85], [129.87, 32.75]],
      text: "Bock's Car with two other planes, off at 0349. The primary target, Kokura, was covered, and Sweeney turned to the secondary, Nagasaki: bomb released at 1058 Nagasaki time. Bock's Car made an emergency landing on Okinawa at 1400; all three planes were home by 2339. The route between Tinian and Kokura is drawn schematically.",
      source: `${CC}, pp. 719–720`,
    },
  ],
  targets: [
    {
      name: "Tokyo",
      at: [139.75, 35.69],
      kind: "city",
      civilians: "The Doolittle raiders' bombs of 18 April 1942 killed some civilians; the Chronology gives no figures. The fire raid of 9–10 March 1945 burned out 15.8 square miles in the heart of the city: 267,171 buildings were destroyed, 1,008,005 people made homeless, 83,793 killed and 40,918 wounded (the figures given by Craven and Cate).",
      source: `${CC}, pp. 616–617; ${CHRON}, p. 34`,
    },
    { name: "Yawata steel works", at: [130.8, 33.87], kind: "industry", source: `${CC}, pp. 99–101 (the Imperial Iron and Steel Works); position the town, approximate` },
    { name: "Musashino aircraft plant", at: [139.56, 35.71], kind: "industry", source: `${CC}, pp. 558–559 (Nakajima's Musashino plant); position the town, approximate` },
    {
      name: "Hiroshima",
      at: [132.45, 34.39],
      kind: "city",
      civilians: "The bomb was released at 0815 on 6 August 1945. Japanese figures give 71,379 dead and missing and 68,023 injured, 19,691 of them seriously; the United States Strategic Bombing Survey estimated 70,000 to 80,000 dead.",
      source: `${CC}, pp. 717, 722`,
    },
    {
      name: "Nagasaki",
      at: [129.87, 32.75],
      kind: "city",
      civilians: "The bomb was released at 1058 on 9 August 1945. The official Japanese figures are 23,753 killed, 1,927 missing and 23,345 injured; the Strategic Bombing Survey's estimate was at least 35,000 killed, 5,000 missing and 60,000 injured.",
      source: `${CC}, pp. 720, 725`,
    },
  ],
};

const scene: Scene = {
  id: "japan-campaign",
  kind: "air",
  forces: recordById("japan-campaign")!.forces,
  sources: [
    { title: "The Army Air Forces in World War II, vol. V: The Pacific: Matterhorn to Nagasaki", author: "Wesley Frank Craven and James Lea Cate (eds.)", year: 1953, kind: "official", page: "pp. 99–101, 558–559, 614–617, 716–725", url: "https://www.ibiblio.org/hyperwar/AAF/V/index.html" },
    { title: "Chronology 1941–1945 (United States Army in World War II: Special Studies)", author: "Mary H. Williams", year: 1960, kind: "official", page: "pp. 34, 550–551", url: "https://www.ibiblio.org/hyperwar/USA/USA-SS-Chronology/index.html" },
    { title: "Doolittle Raid", kind: "web", url: "https://en.wikipedia.org/wiki/Doolittle_Raid" },
  ],
  summary:
    "The American air war against the Japanese home islands: the carrier-borne Doolittle Raid of April 1942, the first B-29 raids from China in 1944, the campaign from the Marianas from November 1944, the fire raids on the cities from March 1945, and the atomic bombings of Hiroshima and Nagasaki in August. The map shows the raids that marked each stage, with the aircraft sent and lost, and the places hit.",
  outcome:
    "After the atomic bombings and the Soviet declaration of war, Japan accepted the Allied terms on 14 August 1945 and signed the surrender on 2 September (Chronology, p. 551).",
  aftermath:
    "The American occupation of Japan began on 28 August 1945 (Chronology, p. 551).",
  civilians:
    "Civilians bore the cost of the bombing. In Tokyo the fire raid of 9–10 March 1945 killed 83,793 people and made more than a million homeless (Craven and Cate, p. 617); at Hiroshima Japanese figures give 71,379 dead and missing (p. 722), and at Nagasaki 23,753 killed and 1,927 missing (p. 725), with the Strategic Bombing Survey's higher estimates beside them. The map gives these figures as text on the places hit; it shows no bombs falling, no fires and no explosion.",
  phases: PHASES,
  data,
};

export default scene;
