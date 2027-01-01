/**
 * The Italian bombing of Bahrain, 19 October 1940 (spec §11, "Air"; plan
 * Task 8h): one night raid by Italian bombers flown from Rhodes to the oil
 * installations of the Persian Gulf, landing in Eritrea; bombs also fell by
 * mistake near Al Khobar on the Saudi coast.
 *
 * A record of one night: one phase, two raids, two places hit. The official
 * source is the American diplomatic record (FRUS 1940, vol. II, docs. 839–848),
 * which dates the attack to "the night of October 18" (the night of 18/19
 * October); the record and the Italian accounts give the 19th. The routes
 * are schematic: the formation came from Rhodes over Syria and Iraq (Italian
 * accounts, as Wikipedia gives them) and enters the map from the north-west.
 */
import { recordById } from "../catalogue";
import type { AirData, Scene } from "../types";
import { BAHRAIN_LAND } from "./geo/bahrain";

const FRUS = "Foreign Relations of the United States, 1940, vol. II (Washington 1957)";
const WIKI = "Wikipedia, 'Bombing of Bahrain in World War II' (citing the Italian accounts on dodecaneso.org, Saudi Aramco World 1976, Time 28 October 1940, and Lembo 2002, p. 5)";

const PHASES = [
  {
    date: "1940-10-19",
    title: "The raid on the Gulf",
    text: "Italian Savoia-Marchetti SM.82 bombers that left Rhodes the evening before reach the Persian Gulf in the dark after a flight over Syria and Iraq, bomb the Bahrain Petroleum Company's refinery and fly on across Arabia to land at Zula in Eritrea, some 15 hours and over 4,000 km after take-off by the Italian accounts. Bombs also fall near Al Khobar, on the property of the California Arabian Standard Oil Company in neutral Saudi Arabia: about 28 craters, a water line and an oil line damaged. The American record dates the attack to the night of 18 October.",
  },
];

const data: AirData = {
  bbox: { lon0: 48, lon1: 52, lat0: 24, lat1: 28 },
  land: BAHRAIN_LAND,
  labels: [
    { text: "Persian Gulf", at: [50.9, 27.2], kind: "sea" },
    { text: "BAHRAIN", at: [50.75, 25.95], kind: "country" },
    { text: "SAUDI ARABIA", at: [49.0, 25.0], kind: "country" },
    { text: "QATAR", at: [51.2, 25.25], kind: "country" },
    { text: "Al Hasa", at: [49.5, 25.6], kind: "region" },
  ],
  cities: [
    { name: "Manama", at: [50.586, 26.228] },
    { name: "Dhahran", at: [50.15, 26.29] },
    { name: "Al Khobar", at: [50.21, 26.28] },
  ],
  phases: PHASES.map(({ date, title }) => ({ date, title })),
  bases: [],
  raids: [
    {
      date: "1940-10-19",
      force: "italy",
      from: "Rhodes (Gadurrà), by way of Syria and Iraq; landed at Zula, Eritrea",
      target: "Bahrain refinery",
      aircraft: 4,
      lost: 0,
      time: "night",
      route: [
        [48.0, 27.9],
        [49.4, 27.0],
        [50.3, 26.45],
        [50.61, 26.14],
      ],
      text: "Four SM.82 bombers by the Italian accounts, led, by the same accounts, by Ettore Muti; all landed in Eritrea. The route over the map is schematic (the formation came down the Gulf from Iraq).",
      source: `${WIKI}; route schematic`,
    },
    {
      date: "1940-10-19",
      force: "italy",
      from: "the same formation, from Rhodes; landed at Zula, Eritrea",
      target: "Al Khobar (CASOC property)",
      aircraft: 1,
      lost: 0,
      time: "night",
      route: [
        [48.0, 27.9],
        [49.3, 27.0],
        [50.21, 26.28],
      ],
      text: "How many aircraft bombed here is uncertain. The company's man reported one plane sighted and thought there were two or three (FRUS doc. 841); the State Department's protest of 26 October spoke of three aircraft (doc. 844); Rome answered that the bombing was 'due to a mistake on the part of the Italian pilot' who thought he was over British territory (doc. 846). One aircraft is drawn, after Rome's answer, as part of the formation of four; this is our reading.",
      source: `${FRUS}, docs. 841 (pp. 722–724), 844 (pp. 724–725) and 846 (pp. 725–726); route schematic`,
    },
  ],
  targets: [
    {
      name: "Bahrain refinery",
      at: [50.61, 26.14],
      kind: "industry",
      civilians: "No one is recorded killed. Italian accounts claimed two refineries heavily damaged and wells and oil stores set on fire; the oil company's representative told Washington that damage was done 'only on the Arabian side' (FRUS doc. 839).",
      source: `${FRUS}, doc. 839 (pp. 721–722); ${WIKI}; the refinery's position at Sitra is approximate`,
    },
    {
      name: "Al Khobar (CASOC property)",
      at: [50.21, 26.28],
      kind: "industry",
      civilians: "No one is recorded killed. About 28 bomb craters; the company's water line and oil line near Al Khobar were damaged (FRUS doc. 844). The United States protested to Italy on 23 October; Italy expressed regret to Saudi Arabia, which treated the matter as closed (docs. 846–848).",
      source: `${FRUS}, docs. 841–848 (pp. 723–727); position of the company's property near Al Khobar approximate`,
    },
  ],
};

const scene: Scene = {
  id: "bahrain",
  kind: "air",
  forces: recordById("bahrain")!.forces,
  sources: [
    {
      title: "Foreign Relations of the United States, Diplomatic Papers, 1940, vol. II: General and Europe",
      author: "U.S. Department of State",
      year: 1957,
      page: "docs. 839–848, pp. 721–727 (the attack on the California Arabian Standard Oil Company's property and the protest to Italy)",
      url: "https://history.state.gov/historicaldocuments/frus1940v02/d839",
      kind: "official",
    },
    { title: "Bombing of Bahrain in World War II", url: "https://en.wikipedia.org/wiki/Bombing_of_Bahrain_in_World_War_II", kind: "web" },
  ],
  summary:
    "On the night of 18/19 October 1940 a few Italian bombers flew from Rhodes to the Persian Gulf, more than 2,000 km from their base, and bombed the American-run oil refinery in Bahrain, a British-protected state; bombs also fell near Al Khobar in neutral Saudi Arabia. The aircraft flew on to Eritrea.",
  outcome:
    "Little material damage: the oil company reported damage only on the Arabian side. The raid showed that the Gulf's oil was within reach of Italian aircraft, and it brought protests from the United States and Saudi Arabia, to which Italy apologised for the bombs near Al Khobar (FRUS 1940, vol. II, pp. 721–727).",
  aftermath:
    "The Gulf's air defences were strengthened; Italy did not repeat the raid. Italian East Africa, where the bombers landed, fell to British and Commonwealth forces in 1941.",
  civilians: "No deaths or injuries are recorded on the ground at Bahrain or Al Khobar in the sources read (FRUS 1940, vol. II; Wikipedia).",
  phases: PHASES,
  data,
};

export default scene;
