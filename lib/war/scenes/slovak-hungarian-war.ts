/*
  The Slovak–Hungarian War ("Little War"), 23–31 March 1939 (spec §11,
  "Operational"; plan Task 8e).

  Ground: Slovakia within the border of the First Vienna Award, and Hungary
  with the ground that award gave it and with Carpatho-Ukraine, taken the
  week before; from the ceasefire of 24–26 March, the strip around Sobrance
  and Stakčín that Hungary held and was given on 4 April. All three lines are
  drawn by hand and approximate (see geo/slovak-hungarian-war.ts); the Vienna
  line runs south of Trebišov and Pavlovce nad Uhom, which stayed Slovak.
  Village positions of the fighting are approximate to a few km.

  No headquarters are drawn: we found no source placing either side's
  command post.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import { HUNGARY_APRIL_1939, HUNGARY_MARCH_1939, SK_LAND, SLOVAKIA_APRIL_1939, SLOVAKIA_MARCH_1939 } from "./geo/slovak-hungarian-war";

const WIKI = "Wikipedia, 'Slovak–Hungarian War'";
const JANEK = "Janek, 'The History of the Slovak-Hungarian \"Little War\"', Prague Papers on the History of International Relations 2/2015";
const VIENNA = `the Slovak–Hungarian border of the First Vienna Award (2 November 1938), drawn by hand north of Rožňava and Košice and south of Trebišov, Michalovce and Pavlovce nad Uhom: approximate, about 5–10 km (${WIKI})`;

const data: OperationalData = {
  bbox: { lon0: 20.3, lon1: 22.8, lat0: 48.4, lat1: 49.3 },
  land: SK_LAND,
  rivers: [],
  labels: [
    { text: "SLOVAKIA", at: [21.0, 49.05], kind: "country" },
    { text: "HUNGARY", at: [21.0, 48.5], kind: "country" },
    { text: "POLAND", at: [21.6, 49.27], kind: "country" },
    { text: "Carpatho-Ukraine (Hungarian)", at: [22.6, 48.55], kind: "region" },
  ],
  cities: [
    { name: "Michalovce", at: [21.92, 48.76] },
    { name: "Sobrance", at: [22.18, 48.74] },
    { name: "Snina", at: [22.15, 48.99] },
    { name: "Prešov", at: [21.24, 49.0] },
    { name: "Košice", at: [21.26, 48.72] },
    { name: "Spišská Nová Ves", at: [20.56, 48.94] },
    { name: "Uzhhorod", at: [22.3, 48.62] },
  ],
  phases: [
    {
      date: "1939-03-23",
      source: `Slovakia and Hungary on ${VIENNA}. The arrows are schematic: the sources name the area attacked, not the roads`,
      front: { slovakia: [SLOVAKIA_MARCH_1939], hungary: [HUNGARY_MARCH_1939] },
      moves: [
        { force: "hungary", formation: "Hungarian advance on Ubľa and Stakčín", path: [[22.46, 48.9], [22.39, 48.9], [22.26, 48.99]] },
        { force: "hungary", formation: "Hungarian advance on Sobrance", path: [[22.3, 48.64], [22.24, 48.7], [22.16, 48.75]] },
      ],
      battles: [
        {
          name: "Ulič, Ubľa and Veľký Bereznyj (air attacks)",
          at: [22.39, 48.93],
          date: "1939-03-23",
          to: "1939-03-24",
          kind: "air",
          text: "Slovak aircraft from Spišská Nová Ves machine-gun the advancing Hungarian columns on 23 and 24 March, causing them minor losses.",
          source: `${JANEK}, p. 96`,
        },
      ],
    },
    {
      date: "1939-03-24",
      source: `As on 23 March: ${VIENNA}`,
      front: { slovakia: [SLOVAKIA_MARCH_1939], hungary: [HUNGARY_MARCH_1939] },
      moves: [{ force: "slovakia", formation: "Slovak counterattack from Michalovce", path: [[21.92, 48.76], [22.0, 48.77], [22.06, 48.78]] }],
      battles: [
        { name: "Nižná Rybnica, Úbrež and Vyšné Revištia", at: [22.04, 48.76], date: "1939-03-24", to: "1939-03-25" },
        { name: "Pavlovce nad Uhom (Pálóc)", at: [22.08, 48.61], date: "1939-03-24", to: "1939-03-25", text: "The fiercest of the Slovak counterattacks of 24 and 25 March; they failed everywhere.", source: `${JANEK}, p. 96 (place approximate)` },
      ],
    },
    {
      date: "1939-03-25",
      source: `The ground Hungary held at the ceasefire, drawn on the border of the agreement of 4 April 1939 around Sobrance and Stakčín: 1,056 km² and 74 villages by ${JANEK}, p. 100, 1,697 km² and 78 municipalities by ${WIKI}; drawn at about 1,300 km², approximate`,
      front: { slovakia: [SLOVAKIA_APRIL_1939], hungary: [HUNGARY_APRIL_1939] },
      moves: [],
      battles: [
        { name: "Nižná Rybnica, Úbrež and Vyšné Revištia", at: [22.04, 48.76], date: "1939-03-24", to: "1939-03-25" },
        { name: "Pavlovce nad Uhom (Pálóc)", at: [22.08, 48.61], date: "1939-03-24", to: "1939-03-25", text: "The fiercest of the Slovak counterattacks of 24 and 25 March; they failed everywhere.", source: `${JANEK}, p. 96 (place approximate)` },
      ],
    },
  ],
  hqs: [],
  bases: [],
  civilians: [
    {
      kind: "bombed",
      name: "Spišská Nová Ves",
      at: [20.56, 48.94],
      date: "1939-03-24",
      text: "Hungarian bombers attacked the air base and the town; only 9 reached it, the others lost their way or bombed the wrong airfield, and the Slovak fighters could not take off, so the town was attacked undisturbed. Thirteen victims, some of them civilians, were buried on 27 March.",
      source: `${JANEK}, p. 96 (the raid); ${WIKI} (the burial of 27 March)`,
    },
  ],
};

const scene: Scene = {
  id: "slovak-hungarian-war",
  kind: "operational",
  forces: recordById("slovak-hungarian-war")!.forces,
  sources: [
    { title: "The History of the Slovak-Hungarian \"Little War\" and Its Interpretations in National Histories", author: "István Janek", year: 2015, kind: "published", page: "Prague Papers on the History of International Relations 2/2015, pp. 85–101: pp. 95–96 (the forces and the fighting), 97–98 (the ceasefire), 99–100 (the agreement, the losses, the strip); read in the open-access PDF" },
    { title: "Slovak–Hungarian War", kind: "web", url: "https://en.wikipedia.org/wiki/Slovak%E2%80%93Hungarian_War" },
    { title: "Malá vojna (Deák, 1993) and Axis Slovakia (Axworthy, 2002), as cited by Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Slovak%E2%80%93Hungarian_War" },
  ],
  summary:
    "A week after taking Carpatho-Ukraine, Hungary attacked the new Slovak Republic at dawn on 23 March 1939 to move the frontier west of Uzhhorod. Slovak aircraft and troops, with Czech soldiers still in Slovak service, fought back for three days until German pressure brought a ceasefire.",
  outcome:
    "Hungarian victory. By the agreement signed on 4 April 1939 Hungary kept the strip around Stakčín and Sobrance: 1,056 km², 74 villages and 40,777 people by Janek (p. 100); 1,697 km², 78 municipalities and 69,930 people by Wikipedia. Janek counts 25 Hungarian dead and 56 wounded, and on the Slovak side 22 soldiers and 36 civilians dead; Hungary took 360 Slovak and 211 Czech prisoners (p. 100; Wikipedia has 311 Czechs).",
  aftermath:
    "Slovakia, bound to Germany by the Treaty of Protection of 18–23 March, took part in the invasion of Poland that September. The ceded strip returned to Czechoslovakia after the war.",
  civilians:
    "Janek counts 36 civilians killed on the Slovak side (p. 100); Wikipedia adds 15 Hungarian civilians, 51 in all. Thirteen victims of the bombing of Spišská Nová Ves on 24 March, some of them civilians, were buried on 27 March. The map marks the town with its sourced text and shows nothing happening to its people.",
  phases: [
    { date: "1939-03-23", title: "Hungary attacks", text: "At dawn Hungarian troops attack from Carpatho-Ukraine into eastern Slovakia; Tiso signs the German protection treaty only after the attack has begun (Janek, p. 99). General Čatloš forms three groups: one round Stakčín, one round Michalovce and a reserve from Prešov (p. 95). Slovak aircraft attack the Hungarians near Ulič, Ubľa, Veľký Bereznyj and Sobrance." },
    { date: "1939-03-24", title: "The Slovak counterattack", text: "Slovak armoured cars reach Michalovce and push east; the counterattacks at Nižná Rybnica, Úbrež, Vyšné Revištia and Pavlovce nad Uhom fail under Hungarian artillery. Hungarian bombers strike Spišská Nová Ves, and Slovak aircraft bomb Uzhhorod, Sobrance and Veľký Bereznyj (Janek, p. 96)." },
    { date: "1939-03-25", title: "Ceasefire", text: "A ceasefire is declared on the evening of 24 March, after German intervention; Čatloš orders his troops to stop at 20:50, but some units hear only on the 25th, when a last Slovak attack fails. The ceasefire is complete on the morning of 26 March and the fighting ends by the 28th (Janek, pp. 97–98). On 4 April Slovakia signs away the strip Hungary holds (p. 99)." },
  ],
  data,
};

export default scene;
