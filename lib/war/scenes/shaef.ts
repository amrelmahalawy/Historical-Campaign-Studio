/*
  Supreme Headquarters Allied Expeditionary Force, February 1944 – May 1945
  (spec §11, "Command"; plan Task 8b): the ground under Eisenhower's command
  on seven dates, and the headquarters' moves from London to Reims.

  The anchor is the official history, Pogue's The Supreme Command (1954):
  each HQ's place and dates are Pogue's, with the page. The ground is traced
  by hand from the maps named in each area's `source`, generalised to about
  10 km; rings over the sea are invisible (the fill is clipped to the land).
  German garrisons the armies bypassed (the Channel Islands, Lorient,
  St-Nazaire, La Rochelle, Royan, Dunkirk; Brest until September 1944) are
  holes in the ground (even-odd fill).

  Three HQs move: SHAEF Main, SHAEF Forward, and Eisenhower's own advance
  command post. Entries sharing a `unit` are one HQ that moved.
*/
import { recordById } from "../catalogue";
import type { CommandData, LonLat, Scene } from "../types";
import { WESTERN_CITIES, WESTERN_LABELS, WESTERN_LAND } from "./geo/western-europe";

const POGUE = "Pogue, The Supreme Command (CMH 1954)";
const WP = "West Point Department of History, Atlas of the Second World War, European Theater";

/* ---------------------------------------------------- the ground's edges */

// Brittany's coasts and the Channel, west to east (water: drawn nowhere).
const CHANNEL: LonLat[] = [[-5.3, 47.75], [-5.35, 48.5], [-5.1, 48.95], [-3.5, 49.1], [-2.3, 49.9], [-1.0, 50.1], [0.5, 50.5], [2.0, 51.3]];
// The French borders with Switzerland and Italy, north to south, then the Mediterranean, the Pyrenees and the Bay of Biscay.
const SWISS_ITALIAN: LonLat[] = [[6.45, 46.95], [6.1, 46.45], [5.97, 46.2], [6.15, 46.15], [6.8, 46.4], [7.04, 45.92], [6.88, 45.68], [7.1, 45.25], [6.72, 44.93], [6.9, 44.42], [7.65, 44.15], [7.53, 43.78]];
const SOUTH_WEST: LonLat[] = [[7.0, 43.3], [5.0, 42.9], [3.2, 42.5], [1.5, 42.5], [0.7, 42.65], [0.0, 42.7], [-0.7, 42.85], [-1.4, 43.05], [-1.78, 43.37], [-2.0, 44.5], [-2.6, 46.5], [-3.5, 47.3]];
// The Jura border from Basel south-west.
const JURA: LonLat[] = [[7.58, 47.58], [7.0, 47.45], [6.95, 47.3]];

/* ---------------------------------------------------------- the pockets */

const CHANNEL_ISLANDS: LonLat[] = [[-2.75, 49.5], [-2.15, 49.78], [-1.95, 49.2], [-2.3, 49.1], [-2.75, 49.35]];
const BREST: LonLat[] = [[-4.75, 48.45], [-4.35, 48.45], [-4.3, 48.3], [-4.7, 48.25]];
const LORIENT: LonLat[] = [[-3.6, 47.85], [-3.2, 47.85], [-3.15, 47.65], [-3.6, 47.65]];
const ST_NAZAIRE: LonLat[] = [[-2.45, 47.4], [-1.9, 47.4], [-1.9, 47.1], [-2.3, 47.05], [-2.6, 47.25]];
// The pocket north of the Loire only: on 25 August 1944 the ground under SHAEF ended at the river.
const ST_NAZAIRE_NORTH: LonLat[] = [[-2.45, 47.4], [-1.9, 47.4], [-1.9, 47.27], [-2.2, 47.29], [-2.5, 47.31]];
const LA_ROCHELLE: LonLat[] = [[-1.35, 46.25], [-1.0, 46.25], [-0.95, 46.05], [-1.25, 45.9], [-1.5, 46.05]];
const ROYAN: LonLat[] = [[-1.25, 45.75], [-0.85, 45.75], [-0.8, 45.5], [-1.2, 45.5]];
const DUNKIRK: LonLat[] = [[2.15, 51.1], [2.6, 51.1], [2.65, 50.95], [2.2, 50.95]];
// Boulogne (fell 22 September 1944) and Calais (1 October), as in the Northern France scene.
const BOULOGNE: LonLat[] = [[1.5, 50.65], [1.67, 50.66], [1.7, 50.75], [1.62, 50.82], [1.5, 50.82]];
const CALAIS: LonLat[] = [[1.55, 50.86], [1.7, 50.85], [1.9, 50.88], [2.0, 50.95], [2.0, 51.03], [1.55, 50.95]];
const POCKETS_1944 = [CHANNEL_ISLANDS, LORIENT, ST_NAZAIRE, LA_ROCHELLE, ROYAN, DUNKIRK];

/* ------------------------------------------------------------- the areas */

const D_DAY: LonLat[][] = [
  [[-1.35, 49.45], [-1.18, 49.42], [-1.2, 49.33], [-1.35, 49.33], [-1.42, 49.4]],
  [[-0.95, 49.37], [-0.75, 49.37], [-0.75, 49.33], [-0.95, 49.33]],
  [[-0.65, 49.35], [-0.2, 49.34], [-0.1, 49.3], [-0.15, 49.2], [-0.35, 49.22], [-0.5, 49.25], [-0.65, 49.3]],
];

const COBRA: LonLat[] = [[-2.0, 49.75], [-1.1, 49.8], [-1.0, 49.45], [-0.3, 49.42], [0.25, 49.35], [0.0, 49.2], [-0.3, 49.1], [-0.7, 49.12], [-0.85, 49.08], [-1.08, 49.1], [-1.3, 49.18], [-1.55, 49.22], [-1.8, 49.25]];

// Out to sea round the Channel Islands, so their garrison is a hole in the ground (water is drawn nowhere).
const SEINE: LonLat[] = [[0.4, 49.45], [0.0, 49.42], [-1.0, 49.8], [-2.0, 49.85], [-3.0, 49.85], [-3.0, 49.0], [-3.5, 48.95], [-5.2, 48.75], [-5.2, 48.3], [-4.6, 47.75], [-3.5, 47.5], [-2.6, 47.1], [-2.2, 47.25], [-1.55, 47.22], [-0.55, 47.47], [0.69, 47.39], [1.9, 47.9], [3.3, 48.2], [4.07, 48.3], [3.4, 48.5], [2.66, 48.54], [2.6, 48.95], [1.7, 49.05], [1.48, 49.1], [1.0, 49.3]];

const MID_SEPTEMBER: LonLat[] = [...CHANNEL, [3.2, 51.25], [4.2, 51.3], [4.45, 51.28], [5.3, 51.1], [5.69, 50.85], [6.1, 50.75], [6.2, 50.0], [6.25, 49.65], [6.0, 49.45], [6.15, 49.1], [6.2, 48.69], [6.45, 48.17], [6.2, 47.7], [6.6, 47.3], ...SWISS_ITALIAN, ...SOUTH_WEST];

const MID_DECEMBER: LonLat[] = [...CHANNEL, [3.3, 51.7], [3.95, 51.62], [4.6, 51.7], [5.3, 51.69], [5.85, 51.85], [5.9, 51.95], [6.0, 51.8], [5.95, 51.5], [6.0, 51.15], [6.12, 50.97], [6.3, 50.9], [6.45, 50.8], [6.3, 50.55], [6.1, 50.2], [6.5, 49.75], [6.6, 49.4], [6.75, 49.32], [7.4, 49.15], [8.0, 49.05], [8.2, 48.97], [7.8, 48.58], [7.75, 48.4], [7.3, 48.2], [7.05, 47.95], [7.2, 47.75], [7.5, 47.72], ...JURA, ...SWISS_ITALIAN, ...SOUTH_WEST];

const RHINE: LonLat[] = [...CHANNEL, [3.3, 51.7], [3.95, 51.62], [4.6, 51.7], [5.3, 51.69], [5.85, 51.85], [6.25, 51.83], [6.4, 51.85], [6.9, 51.8], [7.0, 51.55], [6.75, 51.43], [6.99, 50.94], [7.1, 50.73], [7.4, 50.7], [7.55, 50.5], [7.4, 50.35], [7.6, 50.1], [8.27, 50.0], [8.5, 49.95], [8.6, 49.8], [8.4, 49.7], [8.46, 49.49], [8.43, 49.32], [8.35, 49.0], [8.0, 48.6], [7.6, 48.0], ...JURA, ...SWISS_ITALIAN, ...SOUTH_WEST];

const SURRENDER: LonLat[] = [...CHANNEL, [4.5, 53.2], [5.5, 53.6], [7.0, 53.8], [8.3, 54.2], [8.0, 55.0], [8.0, 55.5], [12.6, 55.5], [12.4, 54.6], [11.45, 54.05], [11.46, 53.9], [11.41, 53.63], [11.5, 53.33], [11.25, 53.14], [11.75, 52.95], [11.64, 52.13], [12.25, 51.85], [12.65, 51.4], [12.75, 50.9], [12.6, 50.4], [12.87, 50.23], [13.38, 49.75], [14.47, 48.97], [14.29, 48.31], [14.47, 48.22], [14.5, 47.9], [14.0, 47.55], [13.0, 47.1], [12.2, 47.0], [11.5, 47.0], [10.45, 46.85], [9.6, 47.05], [9.55, 47.55], [8.6, 47.65], ...JURA, ...SWISS_ITALIAN, ...SOUTH_WEST];

const data: CommandData = {
  bbox: { lon0: -6, lon1: 16, lat0: 42.5, lat1: 55.5 },
  view: { lon0: -6, lon1: 15, lat0: 43, lat1: 55 },
  land: WESTERN_LAND,
  labels: WESTERN_LABELS,
  cities: WESTERN_CITIES,
  areas: [
    { date: "1944-06-06", area: D_DAY, source: `${WP}, map 55; ${POGUE}, map 1` },
    { date: "1944-07-25", area: [COBRA], source: `${WP}, maps 59 and 62 (the line of 24 July 1944, Lessay–Périers–St-Lô–Caumont–south of Caen–Troarn)` },
    { date: "1944-08-25", area: [SEINE, BREST, LORIENT, ST_NAZAIRE_NORTH, CHANNEL_ISLANDS], source: `${POGUE}, map II; ${WP}, map 65` },
    { date: "1944-09-15", area: [MID_SEPTEMBER, ...POCKETS_1944, BREST, BOULOGNE, CALAIS], source: `${POGUE}, p. 229 (the forces from southern France pass to SHAEF on 15 September) and map III; ${WP}, maps 66 and 67; Brest held until 19 September (Blumenson, Breakout and Pursuit (CMH 1961), p. 652), Boulogne until 22 September and Calais until 1 October (Wikipedia, 'Operation Wellhit' and 'Operation Undergo')` },
    { date: "1944-12-15", area: [MID_DECEMBER, ...POCKETS_1944], source: `${WP}, map 71; ${POGUE}, map IV` },
    { date: "1945-03-25", area: [RHINE, ...POCKETS_1944], source: `${WP}, map 79; ${POGUE}, map V` },
    { date: "1945-05-07", area: [SURRENDER, CHANNEL_ISLANDS, LORIENT, ST_NAZAIRE, LA_ROCHELLE, DUNKIRK], source: `${WP}, map 82; ${POGUE}, map VI (the line of 7 May 1945, Wismar–Elbe–Mulde–Pilsen–Budweis–Linz–Enns–Innsbruck–Brenner)` },
  ],
  hqs: [
    { force: "allies", unit: "SHAEF Main", name: "SHAEF, Norfolk House, St James's Square, London", label: "Norfolk House", at: [-0.133, 51.507], from: "1944-01", to: "1944-03-04", source: `${POGUE}, pp. 49, 96 (from mid-January 1944)` },
    { force: "allies", unit: "SHAEF Main", name: "SHAEF Main, Bushy Park, Teddington ('Widewing')", label: "Widewing", at: [-0.329, 51.419], from: "1944-03-05", to: "1944-10-04", source: `${POGUE}, pp. 97, 278; Butcher, My Three Years with Eisenhower (1946), 11 March 1944` },
    { force: "allies", unit: "SHAEF Main", name: "SHAEF Main, Trianon Palace Hotel, Versailles", label: "Versailles", at: [2.12, 48.811], from: "1944-10-05", to: "1945-05-25", source: `${POGUE}, pp. 276–278, 513` },
    { force: "allies", unit: "SHAEF Main", name: "SHAEF, I.G. Farben building, Frankfurt", label: "Frankfurt", at: [8.668, 50.126], from: "1945-05-26", to: "1945-05", source: `${POGUE}, pp. 513, 515; National Archives, guide to Record Group 331 (SHAEF stayed in Frankfurt until it was dissolved on 14 July 1945, after the record's dates, so the map shows it here only to the end of May)` },
    { force: "allies", unit: "Eisenhower's advance CP", name: "Advance command post SHARPENER, Southwick House near Portsmouth", label: "Southwick", at: [-1.102, 50.875], from: "1944-05", to: "1944-08-06", source: `${POGUE}, pp. 97, 275–276 (the D-Day decision taken here, p. 169); the post stayed open to about 28 August` },
    { force: "allies", unit: "Eisenhower's advance CP", name: "Advance command post SHELLBURST, Tournières, Normandy", label: "Shellburst", at: [-0.929, 49.234], from: "1944-08-07", to: "1944-08-31", source: `${POGUE}, p. 276` },
    { force: "allies", unit: "Eisenhower's advance CP", name: "Eisenhower's advance command post, Gueux near Reims", label: "Gueux", at: [3.91, 49.251], from: "1944-09-19", to: "1945-02-17", source: `${POGUE}, p. 277` },
    { force: "allies", unit: "SHAEF Forward", name: "SHAEF Forward, Jullouville near Granville", label: "Granville", at: [-1.566, 48.775], from: "1944-09-01", to: "1944-09-19", source: `${POGUE}, pp. 265, 276–277` },
    { force: "allies", unit: "SHAEF Forward", name: "SHAEF Forward, Trianon Palace Hotel, Versailles", label: "Versailles", at: [2.12, 48.811], from: "1944-09-20", to: "1945-02-19", source: `${POGUE}, pp. 276–278` },
    { force: "allies", unit: "SHAEF Forward", name: "SHAEF Forward, Collège moderne et technique, Reims: the surrender signed here at 0241 on 7 May 1945", label: "Reims", at: [4.027, 49.263], from: "1945-02-20", to: "1945-05-25", source: `${POGUE}, pp. 419, 487–488` },
  ],
  subordinate: ["battle-of-normandy", "northern-france", "southern-france", "siegfried-line", "central-europe"],
};

const scene: Scene = {
  id: "shaef",
  kind: "command",
  forces: recordById("shaef")!.forces,
  sources: [
    { title: "The Supreme Command", author: "Forrest C. Pogue", year: 1954, kind: "official", page: "maps 1, II–VI; pp. 49, 96–97, 169, 229, 265, 275–278, 419, 487–488, 513–515", url: "https://www.ibiblio.org/hyperwar/USA/USA-E-Supreme/index.html" },
    { title: "My Three Years with Eisenhower", author: "Harry C. Butcher", year: 1946, kind: "published" },
    { title: "Crusade in Europe", author: "Dwight D. Eisenhower", year: 1948, kind: "published" },
    { title: "Records of Allied Operational and Occupation Headquarters, World War II (Record Group 331)", author: "National Archives", kind: "archive", url: "https://www.archives.gov/research/guide-fed-records/groups/331.html" },
    { title: "Atlas of the Second World War, European Theater", author: "United States Military Academy, Department of History", kind: "map", page: "maps 55, 59, 62, 65–67, 71, 79, 82" },
  ],
  summary:
    "The Allied headquarters that planned and commanded the invasion of north-west Europe, under General Dwight D. Eisenhower: from London in early 1944 to Normandy, Versailles and Reims, where Germany's surrender was signed on 7 May 1945.",
  outcome:
    "The Allied Expeditionary Force landed in Normandy on 6 June 1944, liberated France and the Low Countries and crossed the Rhine in March 1945; by 7 May its armies stood on the Elbe, in Bohemia and in the Alps.",
  aftermath: "SHAEF was dissolved on 14 July 1945; its tasks passed to the American and British occupation authorities in Germany.",
  civilians:
    "The campaign it commanded was fought through towns and villages: tens of thousands of French civilians died in the Allied bombing before and during the invasion, and the Netherlands north of the rivers went hungry in the winter of 1944–45. Those figures belong to the campaigns' own records.",
  phases: [
    { date: "1944-02-12", title: "The directive", text: "The Combined Chiefs of Staff give Eisenhower his directive: to enter the continent of Europe and undertake operations aimed at the heart of Germany. SHAEF works from Norfolk House in London and moves to Bushy Park in March." },
    { date: "1944-06-06", title: "D-Day", text: "Eisenhower gives the order from Southwick House; five beaches and three airborne drops in Normandy." },
    { date: "1944-07-25", title: "Cobra", text: "The breakout at St-Lô opens; the lodgement is about to break open." },
    { date: "1944-08-25", title: "Paris", text: "Paris is liberated and the armies close on the Seine; Eisenhower's advance post is in Normandy." },
    { date: "1944-09-15", title: "Command on the continent", text: "SHAEF Forward is at Granville; Eisenhower has taken over the land battle, and the armies from southern France pass to SHAEF." },
    { date: "1944-12-15", title: "Before the Ardennes", text: "SHAEF is at Versailles; the line runs from Nijmegen to the Alsace on the eve of the German offensive in the Ardennes." },
    { date: "1945-03-25", title: "The Rhine", text: "The armies are across the Rhine at Wesel, Remagen and Oppenheim; SHAEF Forward has moved to Reims." },
    { date: "1945-05-07", title: "Surrender at Reims", text: "Germany's unconditional surrender is signed at SHAEF Forward in Reims at 0241 on 7 May 1945, to take effect on 8 May." },
  ],
  data,
};

export default scene;
