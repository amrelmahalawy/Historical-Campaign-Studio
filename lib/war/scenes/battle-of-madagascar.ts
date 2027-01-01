/*
  Madagascar, 5 May – 6 November 1942 (spec §11, "Operational"; plan Task
  8k): the British landing at Diego Suarez, the Japanese midget submarines
  in its harbour, and the occupation of the rest of the island.

  Ground: drawn by hand through the places and dates of Kirby, vol. II, map
  7 (facing p. 142), approximate, some 30–60 km; the troops followed the
  roads and there was no continuous line. The Comoros are left unshaded:
  Kirby gives a date only for Mayotte, which is marked. The landings at
  Diego Suarez are within 25 km of each other, so their arrows are short:
  zoom in on the north to see them. Ships' tracks are schematic.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { MADAGASCAR_LAND } from "./geo/battle-of-madagascar";
import * as M from "./geo/k-madagascar-fronts";

const KIRBY = "Kirby, The War against Japan, vol. II (HMSO 1958)";
const ROSKILL = "Roskill, The War at Sea, vol. II (HMSO 1956)";
const MAP7 = `${KIRBY}, map 7 (Madagascar 1942, facing p. 142)`;
const CUT = (what: string) => `Drawn by hand through the places and dates on ${MAP7}, with ${what}: approximate, some 30–60 km`;

const data: OperationalData = {
  bbox: { lon0: 42, lon1: 51.5, lat0: -26, lat1: -11.5 },
  land: MADAGASCAR_LAND,
  rivers: [],
  labels: [
    { text: "Mozambique Channel", at: [43.9, -17.2], kind: "sea" },
    { text: "Indian Ocean", at: [49.9, -20.4], kind: "sea" },
    { text: "MADAGASCAR", at: [46.0, -20.1], kind: "country" },
    { text: "Comoros", at: [44.2, -11.85], kind: "region" },
  ],
  cities: [
    { name: "Tananarive", at: [47.52, -18.91], capital: true },
    { name: "Diego Suarez", at: [49.29, -12.27] },
    { name: "Majunga", at: [46.32, -15.72] },
    { name: "Tamatave", at: [49.41, -18.15] },
    { name: "Maromandia", at: [48.09, -14.2] },
    { name: "Antalaha", at: [50.28, -14.9] },
    { name: "Andriba", at: [46.93, -17.6] },
    { name: "Morondava", at: [44.28, -20.29] },
    { name: "Antsirabe", at: [47.03, -19.87] },
    { name: "Fianarantsoa", at: [47.09, -21.45] },
    { name: "Tulear", at: [43.68, -23.35] },
    { name: "Fort Dauphin", at: [46.99, -25.03] },
  ],
  phases: [
    {
      date: "1942-05-05",
      source: `The whole island with Vichy on the morning of the landing (${KIRBY}, pp. 133–137); the ring is cut to the coast`,
      front: { vichy: [M.ISLAND], allies: [], japan: [] },
      moves: [
        { force: "allies", formation: "Force 121 from Durban", path: [[42.0, -19.5], [42.5, -16.3], [44.6, -13.6], [47.2, -12.2], [48.6, -12.15]] },
        { force: "allies", formation: "29th Brigade to Antsirane", path: [[48.95, -12.24], [49.08, -12.34], [49.2, -12.36], [49.27, -12.3]] },
      ],
      battles: [
        {
          name: "Diego Suarez",
          at: [49.27, -12.32],
          date: "1942-05-05",
          to: "1942-05-07",
          text: "The troops land unopposed in Courrier and Ambararata Bays from 4.30 a.m. on the 5th but are held before Antsirane. On the evening of the 6th the destroyer Anthony puts fifty marines ashore in the harbour behind the defenders, and by 3 a.m. on the 7th the town is taken.",
          source: `${KIRBY}, pp. 136–140; ${ROSKILL}, pp. 188–191`,
        },
      ],
    },
    {
      date: "1942-05-08",
      source: CUT("the ground round Diego Suarez, the bay and the airfield, held after the surrender of 8 May"),
      front: { vichy: [M.SOUTH_OF_DIEGO], allies: [M.NORTH_TIP], japan: [] },
      moves: [
        { force: "japan", formation: "Japanese 4th Submarine Flotilla", path: [[51.5, -11.75], [50.7, -11.85], [49.85, -12.15]] },
      ],
      battles: [
        { name: "Surrender at Diego Suarez", at: [49.29, -12.27], date: "1942-05-08", kind: "surrender", text: "The French commander accepts the terms at the Residency in Antsirane. More than 100 British are dead and nearly 300 wounded; the French gave their losses as over 150 killed and some 500 wounded.", source: `${KIRBY}, p. 140` },
        { name: "Midget submarines in the bay", at: [49.42, -12.2], date: "1942-05-30", kind: "raid", text: "At 8.25 p.m. torpedoes from Japanese midget submarines damage the battleship Ramillies and sink a tanker. Two of the crewmen, found ashore a few days later, are shot when they refuse to surrender.", source: `${KIRBY}, pp. 141–142; ${ROSKILL}, p. 191; position in the bay approximate` },
        { name: "Mayotte", at: [45.16, -12.82], date: "1942-07-02", kind: "occupation", text: "The island of Mayotte is occupied and an airstrip is built.", source: `${KIRBY}, p. 142` },
      ],
    },
    {
      date: "1942-09-23",
      source: CUT("Majunga taken 10 September, Andriba 16 September, Tamatave 18 September and Tananarive 23 September; the northern limit is the South African brigade's, from Maromandia to Antalaha, whose dates the map does not give"),
      front: { vichy: [M.VICHY_BETWEEN, M.VICHY_SOUTH], allies: [M.NORTH_SEPTEMBER, M.CORRIDOR], japan: [] },
      moves: [
        { force: "allies", formation: "22nd East African Brigade", path: [[46.35, -15.8], [46.75, -16.6], [46.93, -17.6], [47.3, -18.5], [47.5, -18.8]] },
        { force: "allies", formation: "29th Brigade from Tamatave", path: [[50.3, -18.0], [49.45, -18.15], [49.05, -18.82], [48.2, -18.95], [47.65, -18.92]] },
        { force: "allies", formation: "7th South African Brigade", path: [[49.25, -12.55], [48.95, -13.2], [48.4, -13.8], [48.1, -14.15]] },
      ],
      battles: [
        { name: "Majunga", at: [46.32, -15.72], date: "1942-09-10", text: "The 29th Brigade secures the port against little opposition and the 22nd East African Brigade lands and starts for the capital. A commando makes a diversion at Morondava.", source: `${KIRBY}, p. 143` },
        { name: "Tamatave", at: [49.41, -18.15], date: "1942-09-18", kind: "occupation", text: "The 29th Brigade, re-embarked from Majunga, lands at Tamatave the day after the governor rejects the terms.", source: `${KIRBY}, p. 143` },
        { name: "Tananarive", at: [47.52, -18.91], date: "1942-09-23", kind: "occupation", text: "The French declare the capital an open town, and the East African brigade occupies it that afternoon.", source: `${KIRBY}, p. 143` },
      ],
    },
    {
      date: "1942-10-29",
      source: CUT("Tulear and Fort Dauphin taken 29 September and Fianarantsoa 29 October; what lay between Ambalavao and the southern ports is shown as still with Vichy"),
      front: { vichy: [M.VICHY_OCTOBER], allies: [M.NORTH_OCTOBER, M.SOUTH_OCTOBER], japan: [] },
      moves: [
        { force: "allies", formation: "22nd East African Brigade", path: [[47.45, -19.05], [47.03, -19.87], [47.15, -20.7], [47.1, -21.35]] },
      ],
      battles: [
        { name: "Tulear", at: [43.68, -23.35], date: "1942-09-29", kind: "occupation", text: "Troops land at Tulear, in the south-west.", source: `${KIRBY}, p. 144` },
        { name: "Fort Dauphin", at: [46.99, -25.03], date: "1942-09-29", kind: "occupation", text: "Troops land the same day at Fort Dauphin, at the island's southern end.", source: `${KIRBY}, p. 144` },
        { name: "Fianarantsoa", at: [47.09, -21.45], date: "1942-10-29", kind: "occupation", text: "Slowed by the rains, the brigade that left the capital on 9 October occupies the town to which the governor had withdrawn; he has gone on to Ambalavao.", source: `${KIRBY}, p. 144` },
      ],
    },
    {
      date: "1942-11-06",
      source: `The whole island after the capitulation signed early on 6 November (${KIRBY}, p. 144)`,
      front: { vichy: [], allies: [M.ISLAND], japan: [] },
      moves: [],
      battles: [
        { name: "Capitulation", at: [46.93, -21.83], date: "1942-11-06", kind: "surrender", text: "Isolated at Ambalavao, the governor asks for terms on 5 November and signs the capitulation early on the 6th.", source: `${KIRBY}, p. 144 and map 7` },
      ],
    },
  ],
  hqs: [],
  bases: [
    { force: "vichy", kind: "port", name: "Antsirane (naval base of Diego Suarez)", label: "Antsirane", at: [49.3, -12.27], from: "1942-05-05", to: "1942-05-07", source: `${KIRBY}, pp. 135–140` },
    { force: "allies", kind: "port", name: "Diego Suarez (British naval base)", label: "Diego Suarez", at: [49.3, -12.27], from: "1942-05-08", to: "1942-11-06", source: `${KIRBY}, pp. 140–142` },
    { force: "vichy", kind: "airfield", name: "Antsirane airfield, five miles south of the base", label: "Airfield", at: [49.3, -12.35], from: "1942-05-05", to: "1942-05-07", source: `${KIRBY}, pp. 135–138 and map 7` },
    { force: "allies", kind: "port", name: "Majunga (landing port of the advance on the capital)", label: "Majunga", at: [46.31, -15.72], from: "1942-09-10", to: "1942-11-06", source: `${KIRBY}, p. 143` },
  ],
};

const scene: Scene = {
  id: "battle-of-madagascar",
  kind: "operational",
  forces: recordById("battle-of-madagascar")!.forces,
  sources: [
    { title: "The War against Japan, vol. II: India's Most Dangerous Hour", author: "S. W. Kirby and others (HMSO)", year: 1958, page: "pp. 133–144, map 7", kind: "official" },
    { title: "The War at Sea 1939–1945, vol. II: The Period of Balance", author: "S. W. Roskill (HMSO)", year: 1956, page: "pp. 185–192", url: "https://archive.org/details/war-at-sea-1939-1945-vol-2", kind: "official" },
  ],
  summary:
    "With Japan in the Indian Ocean, Britain decided to deny the harbour of Diego Suarez, at the northern end of Vichy-held Madagascar, to a Japanese fleet that could have cut the Cape route from it. The landing of 5 May 1942 was the first large British amphibious assault since the Dardanelles, and took the base in three days. Months of talks with the governor led nowhere, and in September new landings opened the occupation of the whole island.",
  outcome:
    "The governor capitulated early on 6 November 1942, eight weeks after the landing at Majunga. Diego Suarez had cost more than 100 British and, by the French account, over 150 French dead; the second part of the campaign cost the British side 107 battle casualties, and far more men to malaria (Kirby, vol. II, pp. 140, 144).",
  aftermath:
    "The Cape route stayed open, though Japanese submarines sank some twenty ships in and near the Mozambique Channel in June and July 1942 (Roskill, vol. II, p. 185). The brigades kept in Madagascar reached India late and weakened by malaria, which upset General Wavell's plans for Burma (Kirby, vol. II, p. 144).",
  civilians:
    "Tananarive was declared an open town and occupied without a fight on 23 September. The official histories read for this map say nothing of civilian losses, and none are given here.",
  phases: [
    { date: "1942-05-05", title: "Operation Ironclad", text: "Two convoys from Durban pass a mined channel by night and land their troops on the west side of the isthmus, within a dozen miles of the base. Carrier aircraft strike the airfield and the ships in the bay. The French line south of Antsirane stops the first attacks with loss; a night assault on 6 May, with marines landed in the harbour behind it, breaks it (Kirby, vol. II, pp. 135–140)." },
    { date: "1942-05-08", title: "Midget submarines", text: "The terms are signed on 8 May. On the evening of the 30th midget submarines launched from two boats of the Japanese 4th Submarine Flotilla torpedo Ramillies and a tanker in the bay. Talks with the governor drag on through the summer; Mayotte is occupied on 2 July (Kirby, vol. II, pp. 140–142)." },
    { date: "1942-09-23", title: "To Tananarive", text: "Landings at Majunga on 10 September and Tamatave on the 18th bring two brigades up the roads to the capital, which is entered on the 23rd, while a South African brigade moves south from Diego Suarez (Kirby, vol. II, p. 143)." },
    { date: "1942-10-29", title: "The south", text: "Tulear and Fort Dauphin are occupied on 29 September. The advance south from the capital begins on 9 October and reaches Fianarantsoa on the 29th (Kirby, vol. II, p. 144)." },
    { date: "1942-11-06", title: "Capitulation", text: "The governor asks for terms on 5 November and signs early the next morning. They are much the same as those offered at Diego Suarez in May (Kirby, vol. II, p. 144)." },
  ],
  data,
};

export default scene;
