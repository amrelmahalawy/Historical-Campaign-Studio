/*
  The Alpes-Maritimes front (the Second Battle of the Alps), 23 March –
  2 May 1945 (spec §11, "Operational"; plan Task 8i2).

  The catalogue lists this record as tactical, but the fighting ran the
  length of the Franco-Italian frontier, some 200 km from Menton to the
  Little St Bernard, in a string of small attacks on passes and forts: an
  operational map shows it honestly, a single battlefield could not. The
  catalogue change is in the task report.

  The official histories give the front only in outline: Clarke and Smith,
  Riviera to the Rhine (CMH 1993), pp. 408 and 579–580, on the forces that
  held the frontier through the winter; Fisher, Cassino to the Alps (CMH
  1977), pp. 303, 507 and 512, on the German and Italian corps opposite and
  on the French thrust into Italy at the end. The attacks on the passes and
  forts, with their dates, are from Wikipedia's "Second Battle of the Alps".

  The front is drawn along the 1939 frontier (Tende and La Brigue then
  Italian), by hand and approximate. The patches of French ground the Axis
  held on the crests (the Authion massif, the Mont Cenis plateau, the forts
  at Larche and the Redoute Ruinée) are too small to draw from what I read,
  so they are marked instead. The Italian partisans of the western Alps are
  a force of this record, but none of the sources read dates an action of
  theirs here, so none is drawn.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import { ALPS_LAND } from "./geo/alpes-maritimes";

const FI = "Fisher, Cassino to the Alps (CMH 1977)";
const RR = "Clarke and Smith, Riviera to the Rhine (CMH 1993)";
const WP = "Wikipedia, 'Second Battle of the Alps'";

// The 1939 frontier from the sea at Menton to the top of the map below Mont Dolent, drawn by hand (approximate).
const FRONTIER: LonLat[] = [
  [7.53, 43.6], [7.53, 43.79], [7.5, 43.95], [7.42, 44.1], [7.25, 44.15], [7.0, 44.23], [6.87, 44.36], [6.9, 44.5], [6.95, 44.65], [7.05, 44.7],
  [6.75, 44.9], [6.63, 45.1], [6.85, 45.15], [7.1, 45.25], [6.97, 45.47], [6.8, 45.68], [6.85, 45.83], [7.0, 45.9],
];
const FRANCE: LonLat[] = [[6.5, 43.6], ...FRONTIER, [6.5, 45.9]];
const ITALY: LonLat[] = [...FRONTIER, [8.0, 45.9], [8.0, 43.6]];

const data: OperationalData = {
  bbox: { lon0: 6.5, lon1: 8, lat0: 43.6, lat1: 45.9 },
  land: ALPS_LAND,
  rivers: [],
  labels: [
    { text: "Ligurian Sea", at: [7.75, 43.7], kind: "sea" },
    { text: "France", at: [6.76, 44.7], kind: "country" },
    { text: "Italy", at: [7.6, 44.7], kind: "country" },
    { text: "Maritime Alps", at: [7.15, 44.05], kind: "region" },
  ],
  cities: [
    { name: "Nice", at: [7.27, 43.7] },
    { name: "Menton", at: [7.5, 43.78] },
    { name: "Ventimiglia", at: [7.61, 43.79] },
    { name: "Tende", at: [7.59, 44.09] },
    { name: "Cuneo", at: [7.55, 44.39] },
    { name: "Turin", at: [7.68, 45.07] },
    { name: "Susa", at: [7.05, 45.14] },
    { name: "Aosta", at: [7.32, 45.74] },
    { name: "Briançon", at: [6.64, 44.9] },
  ],
  phases: [
    {
      date: "1945-03-23",
      source: `${RR}, pp. 408, 579–580 (the frontier held through the winter); ${FI}, p. 303 (LXXV Corps formed to guard it); drawn along the 1939 frontier, approximate`,
      front: { allies: [FRANCE], axis: [ITALY] },
      moves: [{ force: "allies", formation: "Chasseurs alpins against the Mont Cenis forts (Operation Izard)", path: [[6.8, 45.15], [6.88, 45.2], [6.92, 45.23]] }],
      battles: [
        { name: "Little St Bernard forts", at: [6.88, 45.68], date: "1945-03-23", to: "1945-03-31", text: "A second French attack on the forts guarding the Little St Bernard pass failed against strong resistance and bad weather.", source: WP },
        { name: "Mont Cenis", at: [6.93, 45.25], date: "1945-04-05", text: "About 3,000 chasseurs alpins under Colonel Le Ray attacked some 1,500 defenders of the Mont Cenis forts; they gained a foothold in the Mont-Froid fort but were pushed back the same day.", source: WP },
      ],
    },
    {
      date: "1945-04-10",
      source: `${WP}; the front drawn along the 1939 frontier, approximate`,
      front: { allies: [FRANCE], axis: [ITALY] },
      moves: [{ force: "allies", formation: "French troops on the Authion massif", path: [[7.25, 43.85], [7.32, 43.93], [7.37, 43.98]] }],
      battles: [
        { name: "The Authion", at: [7.4, 44.0], date: "1945-04-10", to: "1945-04-12", text: "French troops took the Authion massif, on French soil, from the German 34th Infantry Division and Italian troops of the Littorio Division. More than 200 French and more than 100 Germans were killed.", source: WP },
        { name: "Mont Cenis retaken", at: [6.93, 45.25], date: "1945-04-12", text: "A German and Italian counter-attack retook the Mont Cenis fort and drove the French off the plateau.", source: WP },
      ],
    },
    {
      date: "1945-04-22",
      source: `${WP}; the front drawn along the 1939 frontier, approximate`,
      front: { allies: [FRANCE], axis: [ITALY] },
      moves: [{ force: "allies", formation: "French troops through Larche to the Col de Larche", path: [[6.72, 44.43], [6.8, 44.44], [6.86, 44.42]] }],
      battles: [
        { name: "Col de Larche", at: [6.88, 44.42], date: "1945-04-22", to: "1945-04-26", text: "The French took Larche village and the Roche-la-Croix fort on 22 April and Saint-Ours on the 23rd; the pass itself was found abandoned on the 26th. The French lost 15 killed and 38 wounded, the Axis 34 killed and 150 captured.", source: WP },
        { name: "The Aosta front given up", kind: "occupation", at: [7.05, 45.7], date: "1945-04-23", to: "1945-04-25", text: "The Italian and German troops abandoned their positions on the Aosta front.", source: WP },
        { name: "Mont Cenis pass", kind: "occupation", at: [6.93, 45.25], date: "1945-04-27", text: "The Mont Cenis pass was taken after the Axis troops withdrew.", source: WP },
      ],
    },
    {
      date: "1945-04-29",
      source: `${FI}, p. 507 (German forces west of Lake Garda surrendering from 29 April); the front drawn along the 1939 frontier, approximate`,
      front: { allies: [FRANCE], axis: [ITALY] },
      moves: [{ force: "allies", formation: "French 27th Alpine Division into the Susa valley to Turin", path: [[6.9, 45.2], [7.1, 45.15], [7.4, 45.1], [7.62, 45.07]] }],
      battles: [
        { name: "Redoute Ruinée", kind: "occupation", at: [6.85, 45.65], date: "1945-04-29", text: "The Alpini were ordered off French soil on the morning of 29 April; the French occupied the Redoute Ruinée and the Roc de Belleface, the last French ground in Italian hands.", source: WP },
        { name: "Turin", kind: "occupation", at: [7.68, 45.07], date: "1945-05-01", text: "Troops of the French 27th Alpine Division met the US 442d Infantry at Turin on 1 May. General Devers, commanding the 6th Army Group, then ordered the French to cease all offensive operations in north-western Italy.", source: `${FI}, p. 507` },
      ],
    },
    {
      date: "1945-05-02",
      source: `${FI}, pp. 507, 512 (Army Group C's surrender in force; the French in the Aosta and Susa valleys)`,
      front: { allies: [FRANCE] },
      moves: [],
      battles: [
        { name: "The French in Italy", kind: "occupation", at: [7.32, 45.74], date: "1945-05-02", text: "When the surrender took effect the French held ground in the Aosta and Susa valleys and along the Gulf of Genoa, a thrust that gave signs of designs on Italian territory.", source: `${FI}, p. 512` },
      ],
    },
  ],
  hqs: [],
  bases: [],
};

const scene: Scene = {
  id: "alpes-maritimes",
  kind: "operational",
  forces: recordById("alpes-maritimes")!.forces,
  sources: [
    {
      title: "Cassino to the Alps (United States Army in World War II: The Mediterranean Theater of Operations)",
      author: "Ernest F. Fisher, Jr.",
      year: 1977,
      kind: "official",
      page: "pp. 303, 507, 512; read in the HyperWar edition",
      url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-Cassino/",
    },
    {
      title: "Riviera to the Rhine (United States Army in World War II: The European Theater of Operations)",
      author: "Jeffrey J. Clarke and Robert Ross Smith",
      year: 1993,
      kind: "official",
      page: "pp. 408 (n. 3), 579–580; read in the archive.org copy of CMH Pub 7-10-1",
      url: "https://archive.org/details/CMHPub7101RivieraToTheRhine",
    },
    { title: "Second Battle of the Alps", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Second_Battle_of_the_Alps" },
  ],
  summary:
    "From the landings in southern France in August 1944 the Allies had to hold the Franco-Italian frontier against the German and Italian divisions in the mountains opposite; through the winter French Alpine troops and American units held it (Clarke and Smith, pp. 408, 579). In the spring of 1945 General Doyen's French Army Detachment of the Alps attacked the passes and forts that the Axis still held on the crests: the Little St Bernard in March, Mont Cenis and the Authion massif in April, and the Col de Larche from 22 April. As the German armies in Italy collapsed the Axis troops pulled back, and the French followed them into Italy, reaching Turin on 1 May.",
  outcome:
    "Allied victory. By Wikipedia's figures the French lost 393 killed, 1,730 wounded and 164 missing or captured; the Axis about 800 killed or wounded and 653 captured. General Devers halted the French on 1 May (Fisher, p. 507).",
  aftermath:
    "French troops stayed in the Aosta and Susa valleys and along the Gulf of Genoa, giving signs of designs on Italian territory (Fisher, p. 512); by Wikipedia's account they agreed to leave Aosta and Susa but held on longer at Tende, and the last left Ventimiglia a month later. Tende and La Brigue later passed to France after a plebiscite (Wikipedia).",
  civilians:
    "The sources read give no figures for civilians on this front.",
  phases: [
    { date: "1945-03-23", title: "The passes", text: "The French attack the Little St Bernard forts and, on 5 April, Mont Cenis; both attacks fail." },
    { date: "1945-04-10", title: "The Authion", text: "The French take the Authion massif in three days; a counter-attack throws them off Mont Cenis." },
    { date: "1945-04-22", title: "Larche", text: "The French take Larche and its forts. The Axis gives up the Aosta front, and Mont Cenis falls on 27 April." },
    { date: "1945-04-29", title: "Into Italy", text: "The Alpini leave the last French ground; the French follow into Italy and reach Turin on 1 May." },
    { date: "1945-05-02", title: "Surrender", text: "The German surrender in Italy takes effect; the French hold the valleys they have entered." },
  ],
  data,
};

export default scene;
