/*
  The Hungarian invasion of Carpatho-Ukraine, 14–18 March 1939 (spec §11,
  "Operational"; plan Task 8e).

  Ground: Carpatho-Ukraine within the border of the First Vienna Award (2
  November 1938), and Hungary with the ground that award gave it; on 18
  March, Hungary's alone. Both lines are drawn by hand and approximate (see
  geo/hungarian-invasion-of-carpatho-ukraine.ts). Between 14 and 17 March
  the advance is shown by the three Hungarian groups' directions, as Jarnecki
  and Kołakowski (Res Historica 59, 2025, p. 1652) name them, not by redrawn
  ground: no source we have maps a line for those days.

  The one headquarters drawn is the Carpatho-Ukrainian government's seat at
  Khust, until it left on 16 March (Jarnecki and Kołakowski, pp. 1652–1654).
  Horonda's marker stands on the village of that name, which lies inside the
  ground Hungary already held: its position is unresolved, and its text says
  so.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { CARPATHO_UKRAINE_1939, CU_LAND, HUNGARY_1939, HUNGARY_WITH_CU } from "./geo/hungarian-invasion-of-carpatho-ukraine";

const WIKI = "Wikipedia, 'Hungarian invasion of Carpatho-Ukraine'";
const JK = "Jarnecki and Kołakowski, 'Karpacka Sicz – powstanie, losy i spuścizna', Res Historica 59 (2025)";
const GROUND = `Carpatho-Ukraine within the border of the First Vienna Award (2 November 1938), drawn by hand from the towns it gave Hungary (Uzhhorod, Mukachevo, Berehove) and left to Carpatho-Ukraine (Khust, Vynohradiv); the Carpathian ridge (the Polish border of 1938) also by hand: both approximate, about 5–10 km (${WIKI})`;

const data: OperationalData = {
  bbox: { lon0: 22.0, lon1: 24.8, lat0: 47.8, lat1: 49.2 },
  land: CU_LAND,
  rivers: [],
  labels: [
    { text: "POLAND", at: [23.6, 49.05], kind: "country" },
    { text: "ROMANIA", at: [24.0, 47.85], kind: "country" },
    { text: "SLOVAKIA", at: [22.1, 49.05], kind: "country" },
    { text: "HUNGARY", at: [22.4, 48.0], kind: "country" },
    { text: "CARPATHO-UKRAINE", at: [23.45, 48.4], kind: "country" },
  ],
  cities: [
    { name: "Khust", at: [23.29, 48.18], capital: true },
    { name: "Uzhhorod", at: [22.3, 48.62] },
    { name: "Mukachevo", at: [22.72, 48.44] },
    { name: "Berehove", at: [22.64, 48.21] },
    { name: "Vynohradiv", at: [23.03, 48.14] },
    { name: "Svaliava", at: [22.99, 48.55] },
    { name: "Tiachiv", at: [23.57, 48.01] },
    { name: "Rakhiv", at: [24.2, 48.05] },
  ],
  phases: [
    {
      date: "1939-03-14",
      source: GROUND,
      front: { "carpatho-ukraine": [CARPATHO_UKRAINE_1939], hungary: [HUNGARY_1939] },
      moves: [],
      battles: [
        { name: "Khust: the Sich and the Czechoslovak army", at: [23.29, 48.18], date: "1939-03-14" },
      ],
    },
    {
      date: "1939-03-15",
      source: `${GROUND}. The arrows are the three directions of the Hungarian attack, the Uzhhorod, Mukachevo and Berehove groups (${JK}, p. 1652), drawn along the valleys between the towns named there: schematic`,
      front: { "carpatho-ukraine": [CARPATHO_UKRAINE_1939], hungary: [HUNGARY_1939] },
      moves: [
        { force: "hungary", formation: "Uzhhorod group: Velykyi Bereznyi–Uzhok", path: [[22.3, 48.62], [22.42, 48.76], [22.46, 48.89], [22.7, 48.94], [22.86, 48.98]] },
        { force: "hungary", formation: "Mukachevo group: Chynadiieve–Svaliava–Volovets", path: [[22.72, 48.44], [22.83, 48.5], [22.99, 48.55], [23.1, 48.64], [23.18, 48.71]] },
        { force: "hungary", formation: "Mukachevo group: Irshava–Dovhe", path: [[22.75, 48.42], [23.04, 48.32], [23.27, 48.37]] },
        { force: "hungary", formation: "Berehove group: Sevliush–Khust–Tiachiv–Rakhiv–Yasinia", path: [[22.64, 48.21], [23.03, 48.14], [23.29, 48.18], [23.57, 48.01], [24.2, 48.05], [24.36, 48.27]] },
      ],
      battles: [
        { name: "Sevliush (Vynohradiv)", at: [23.03, 48.14], date: "1939-03-15", text: "The Hungarians attack through Sevliush, which holds out for fourteen hours on 15 March, then turn on Velyka Kopania.", source: `${JK}, p. 1654` },
        { name: "Krasne Pole", at: [23.25, 48.2], date: "1939-03-15", to: "1939-03-16", text: "On the plain outside Khust the Sich covers the evacuation of the state offices and even counterattacks. About 230 Sich fighters are said to have been killed and 450 taken prisoner.", source: `${JK}, p. 1654 and n. 53` },
        { name: "Horonda (position unresolved)", at: [22.568, 48.379], date: "1939-03-15", to: "1939-03-16", text: "Wikipedia has the Sich holding out for sixteen hours at Horonda. The village of that name lies here, inside the ground Hungary held since November 1938, and the published account we read names no fight there: where this fight was is unresolved.", source: WIKI },
        { name: "Polish raid near Torun (disputed)", at: [23.567, 48.667], date: "1939-03-15", kind: "raid", text: "A Ukrainian account, not confirmed by Polish researchers, has a group of 250 Polish soldiers or saboteurs pushing 4 km in near Torun, in the Volovets district, and being driven back by the Sich, which then blew up the bridges near the border. The hand-drawn ridge passes just south of the village.", source: `${JK}, pp. 1654–1655` },
      ],
    },
    {
      date: "1939-03-16",
      source: GROUND,
      front: { "carpatho-ukraine": [CARPATHO_UKRAINE_1939], hungary: [HUNGARY_1939] },
      moves: [],
      battles: [
        { name: "Khust taken", at: [23.29, 48.18], date: "1939-03-16", kind: "occupation", text: "In the afternoon the Hungarians break the defence at Krasne Pole and at about 16:00 begin entering Khust.", source: `${JK}, p. 1654` },
      ],
    },
    {
      date: "1939-03-18",
      source: `Hungary with all of Carpatho-Ukraine up to the Polish and Romanian borders, reached on 17–18 March (${WIKI}); the Carpathian ridge drawn by hand, approximate`,
      front: { hungary: [HUNGARY_WITH_CU] },
      moves: [],
      battles: [
        { name: "Rakhiv and Yasinia", at: [24.2, 48.05], date: "1939-03-17" },
        { name: "Volovets", at: [23.18, 48.71], date: "1939-03-18" },
      ],
    },
  ],
  hqs: [
    { force: "carpatho-ukraine", kind: "command_post", name: "Government of Carpatho-Ukraine (Voloshyn), Khust", label: "Khust government", at: [23.29, 48.18], from: "1939-03-14", to: "1939-03-16", source: `${JK}, pp. 1652–1654 (independence proclaimed at the Soim's first session in Khust on 15 March; on the 16th the Sich covered the evacuation of the state offices before the town fell at about 16:00)` },
  ],
  bases: [],
};

const scene: Scene = {
  id: "hungarian-invasion-of-carpatho-ukraine",
  kind: "operational",
  forces: recordById("hungarian-invasion-of-carpatho-ukraine")!.forces,
  sources: [
    { title: "Karpacka Sicz – powstanie, losy i spuścizna", author: "Michał Jarnecki and Piotr Kołakowski", year: 2025, kind: "published", page: "Res Historica 59, pp. 1627–1662 (DOI 10.17951/rh.2025.59.1627-1662): pp. 1651–1652 (the forces and the three groups), 1654 (Sevliush, Krasne Pole, Khust), 1654–1655 (the disputed Polish raid, the end of the fighting); read in the open-access PDF" },
    { title: "Hungarian invasion of Carpatho-Ukraine", kind: "web", url: "https://en.wikipedia.org/wiki/Hungarian_invasion_of_Carpatho-Ukraine" },
    { title: "Polshcha i Zakarpattia (Dombrovskyi, 2012) and Tsivilizatsiia ili varvarstvo (Pushkash, 2006), as cited by Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Hungarian_invasion_of_Carpatho-Ukraine" },
  ],
  summary:
    "As Germany broke up Czechoslovakia in March 1939, Hungary invaded Carpatho-Ukraine, the autonomous eastern end of the republic, which proclaimed its independence on 15 March. Its Carpathian Sich, with OUN volunteers and, until 16 March, some Czechoslovak army units, fought the Hungarian army for three days.",
  outcome:
    "Hungarian victory. Khust fell on 16 March; by 17–18 March Hungary held the whole country up to the Polish and Romanian borders. Hungary's official losses were 72 dead and some 164 wounded; the Sich's losses are given very differently, from about 230 dead (for Krasne Pole alone) and 430 dead (Vegesh) to 1,500 and more. Jarnecki and Kołakowski think the Hungarian figure too low and the Ukrainian one too high (p. 1655).",
  aftermath:
    "Hungary annexed the territory. Sich fighters who crossed into Poland were shot or handed back; those who fled to Romania were disarmed and handed to Hungary, and prisoners were held at Varjúlapos near Nyíregyháza. Some Sich groups fought on in the mountains until January 1940. On 23 March Hungary attacked Slovakia (the Slovak–Hungarian War).",
  civilians:
    "Civilian losses are not reliably known; the figures given range very widely and the higher ones are disputed. In the months after the occupation tens of thousands of people were deported to Hungary for forced labour, and many fled to the Soviet Union. The map shows none of this as events: it shows only the columns and the places fought over.",
  phases: [
    { date: "1939-03-14", title: "Khust", text: "Slovakia declares its independence. In Khust the Carpathian Sich seizes the gendarmerie's weapons and is attacked by Czechoslovak troops with light tanks; after more than eight hours Voloshyn and General Prchala agree a truce. Hungarian units cross the border and take three villages near Mukachevo, and Prchala orders the defence to begin." },
    { date: "1939-03-15", title: "Independence and invasion", text: "Voloshyn proclaims Carpatho-Ukraine's independence and rejects Hungary's offer of a peaceful takeover. Hungary attacks in three groups, from Uzhhorod, Mukachevo and Berehove; Sevliush holds out for fourteen hours, and the Sich fights its bloodiest battle at Krasne Pole outside Khust. A Ukrainian account, not confirmed by Polish researchers and so disputed, has 250 Polish soldiers or saboteurs crossing near Torun that day and being driven back (Jarnecki and Kołakowski, pp. 1654–1655)." },
    { date: "1939-03-16", title: "Khust falls", text: "The government leaves Khust for the Romanian border; the Sich covers its going at Krasne Pole, and at about 16:00 Hungarian troops begin entering the town. Prchala orders the Czechoslovak troops and officials out, west to Slovakia, north to Poland and south-east to Romania." },
    { date: "1939-03-18", title: "All of Carpatho-Ukraine taken", text: "On 17 March Hungarian troops take Rakhiv, Yasinia and Bushtyno, and Voloshyn crosses into Romania near Velykyi Bychkiv. On the 18th Volovets falls and Hungary declares the fighting over, though Sich groups fight on for some days round Volovets and north-east of Rakhiv until about 23 March (Jarnecki and Kołakowski, p. 1655)." },
  ],
  data,
};

export default scene;
