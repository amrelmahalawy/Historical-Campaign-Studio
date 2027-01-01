/*
  Northern France, 25 July – 14 September 1944 (spec §11, "Operational"):
  the breakout from Normandy (Cobra), the German counter-attack at Mortain,
  the Falaise pocket, the liberation of Paris, and the pursuit to the
  Belgian border, Antwerp and the Moselle — the US Army's campaign of that
  name (CMH Pub 72-30).

  The ground on 25 July, 25 August and 14 September keeps to the lines of
  the SHAEF scene (shaef.ts) where the two meet (the differences are in the
  batch report); the fronts between are sketches by hand at about 10 km
  from the places and dates the sources give, approximate, as each phase's
  source says. Blumenson's maps were not consulted. Brittany is overrun
  from early August; the German garrisons left behind on the coast (Brest,
  Lorient, St-Nazaire, St-Malo until 17 August, the Channel Islands, Le
  Havre, Boulogne, Calais, Dunkirk) are their own rings, drawn as holes in
  the Allied ground. Britain is not shaded. The Netherlands and the Reich
  are drawn to the map's north and east edges (52.5°N, 8.5°E) by hand,
  without a map, approximate; the map opens on a view that keeps the
  edges where the ground is cut off the stage.
*/
import { recordById } from "../catalogue";
import type { LonLat, MapLabel, OperationalData, Scene } from "../types";
import { WESTERN_LAND } from "./geo/western-europe";
import { WF_RIVERS, cities, labels, rev, ring } from "./geo/g-western-front";

const BLUMENSON = "Blumenson, Breakout and Pursuit (CMH 1961)";
const BLUMENSON_URL = "https://www.ibiblio.org/hyperwar/USA/USA-E-Breakout/";
const POGUE = "Pogue, The Supreme Command (CMH 1954)";
const WP = "Wikipedia (web)";
/** Every phase: the ground beyond the sources, run to the map's edges by hand. */
const EDGES = "the German ground in the Netherlands and the Reich is run to the map's north and east edges by hand, without a map, approximate; Britain is not shaded";

/* ------------------------------------------------------------- pieces */

/** Off the Dutch coast, the Scheldt to the map's top edge (52.5°N) at IJmuiden. */
const DUTCH_SEA: LonLat[] = [[3.2, 51.42], [3.35, 51.6], [3.6, 51.8], [3.95, 52.0], [4.25, 52.25], [4.45, 52.5]];
/** The map's top and east edges, then Germany's border with Switzerland west to Basel and France's south to the map's bottom edge. */
const REICH_EDGE: LonLat[] = [[8.5, 52.5], [8.5, 47.64], [8.2, 47.6], [7.58, 47.58], [7.0, 47.45], [6.95, 47.3], [6.53, 47.0]];
/** The Germans' sea edge: off the Seine and the Channel coast to the Scheldt and the Dutch coast, then round the map's edges and Switzerland. */
const GERMAN_SEA: LonLat[] = [[0.05, 49.45], [-0.05, 49.6], [0.3, 49.85], [1.0, 50.05], [1.45, 50.2], [1.45, 50.8], [1.75, 51.0], [2.6, 51.25], ...DUTCH_SEA, ...REICH_EDGE];
/** Round Brittany by sea, west of the map's south-west corner to the Channel west of the Cotentin (the Channel Islands inside). */
const BRITTANY_SEA: LonLat[] = [[-5.45, 47.0], [-5.45, 49.75], [-2.0, 49.75]];
/** The Allies' edge round Brittany from August: the map's south-west corner, out to sea and north of the Channel Islands. */
const ALLIED_WEST: LonLat[] = [[-5.45, 47.0], [-5.45, 49.85]];
/** The Loire from Nantes to its mouth, then out to sea (south of the river German until September). */
const LOIRE_MOUTH: LonLat[] = [[-2.2, 47.25], [-2.6, 47.1], [-3.2, 47.0]];
/** The Allies' sea edge in the Bay of the Seine, as on SHAEF's map (from the west edge to the Orne). */
const BAY_OF_SEINE: LonLat[] = [[-2.0, 49.75], [-1.1, 49.8], [-1.0, 49.45], [-0.3, 49.42]];

// 25 July: the lodgement as on SHAEF's map (shaef.ts, COBRA) (no map consulted).
const F0725: LonLat[] = [[0.25, 49.35], [0.0, 49.2], [-0.3, 49.1], [-0.7, 49.12], [-0.85, 49.08], [-1.08, 49.1], [-1.3, 49.18], [-1.55, 49.22], [-1.8, 49.25]];
// 8 August: Mortain, Le Mans, the Loire (a sketch; approximate).
const F0808: LonLat[] = [[0.25, 49.35], [0.0, 49.2], [-0.3, 49.05], [-0.4, 48.98], [-0.6, 48.95], [-0.88, 48.84], [-0.85, 48.7], [-0.95, 48.6], [-0.75, 48.45], [-0.5, 48.35], [-0.1, 48.2], [0.2, 48.05], [0.25, 47.95], [-0.1, 47.75], [-0.6, 47.6], [-1.2, 47.45], [-1.6, 47.4], [-2.0, 47.45], [-2.5, 47.45], [-3.2, 47.0]];
// 19 August: the Falaise pocket, its gap between Trun and Chambois nearly shut; the Seine at Mantes; Chartres, Orléans and the Loire (a sketch; approximate).
const F0819: LonLat[] = [[0.25, 49.35], [0.05, 49.15], [0.1, 49.0], [0.15, 48.88], [0.03, 48.86], [-0.15, 48.9], [-0.3, 48.82], [-0.2, 48.74], [-0.02, 48.73], [0.1, 48.79], [0.35, 48.68], [0.7, 48.6], [1.1, 48.65], [1.37, 48.73], [1.6, 48.95], [1.75, 49.02], [1.85, 48.85], [2.0, 48.6], [2.15, 48.42], [2.2, 47.95], [1.95, 47.82], [1.33, 47.6], [0.69, 47.43], [-0.08, 47.26], [-0.55, 47.42], [-1.55, 47.18], ...LOIRE_MOUTH];
// 25 August: the Seine and Paris, Troyes, the Loire — SHAEF's line (shaef.ts, SEINE), Le Havre German.
const F0825: LonLat[] = [[0.4, 49.45], [1.0, 49.3], [1.48, 49.1], [1.7, 49.05], [2.6, 48.95], [2.66, 48.54], [3.4, 48.5], [4.07, 48.3], [3.3, 48.2], [1.95, 47.85], [0.69, 47.39], [-0.55, 47.47], [-1.55, 47.18], ...LOIRE_MOUTH];
// 4 September: the coast from the Somme to the Scheldt still German; Antwerp, Louvain, Namur, the Meuse at Sedan and Verdun, Commercy; south of Troyes to the Loire at Gien (a sketch from Blumenson, ch. XXXII; approximate).
const F0904: LonLat[] = [[1.5, 50.2], [1.65, 50.22], [2.0, 50.32], [2.3, 50.55], [2.55, 50.68], [3.0, 50.75], [3.3, 50.85], [3.7, 51.02], [4.2, 51.17], [4.33, 51.27], [4.48, 51.27], [4.75, 51.05], [4.75, 50.85], [4.85, 50.6], [4.87, 50.47], [4.88, 50.2], [4.75, 49.9], [4.85, 49.72], [5.1, 49.6], [5.3, 49.45], [5.55, 49.25], [5.65, 49.1], [5.6, 48.9], [5.65, 48.65], [5.35, 48.4], [4.9, 48.2], [4.4, 48.05], [3.6, 47.85], [2.95, 47.7], [2.63, 47.69], [1.95, 47.82], [1.33, 47.55], [0.69, 47.35], [-0.08, 47.26], [-0.55, 47.42], [-1.55, 47.18], ...LOIRE_MOUTH];
// 14 September: SHAEF's line for the 15th (shaef.ts, MID_SEPTEMBER), the Scheldt to the Swiss border; moved a few km north of Antwerp and east of Luxembourg (both liberated by then: 4 and 10 September).
const F0914: LonLat[] = [[3.2, 51.25], [4.2, 51.3], [4.45, 51.28], [5.3, 51.1], [5.69, 50.85], [6.1, 50.75], [6.2, 50.0], [6.25, 49.65], [6.0, 49.45], [6.15, 49.1], [6.2, 48.69], [6.45, 48.17], [6.2, 47.7], [6.6, 47.3]];
/** Allied sea edge after the coast was cleared: off the Seine and the Channel to the Scheldt. */
const ALLIED_COAST: LonLat[] = [[-1.0, 49.8], [0.3, 49.9], [0.9, 50.1], [1.4, 50.3], [1.4, 51.0], [2.0, 51.3], [3.0, 51.4]];

// Garrisons cut off on the coast (approximate outlines). Brest, Lorient, St-Nazaire and the Channel Islands as in the SHAEF scene (shaef.ts);
// St-Malo and Dinard, besieged from 4 August, the citadel surrendering on the 17th (Blumenson, ch. XXI, pp. 390, 409); Le Havre as besieged from 3 September.
const BREST: LonLat[] = [[-4.75, 48.45], [-4.35, 48.45], [-4.3, 48.3], [-4.7, 48.25]];
const LORIENT: LonLat[] = [[-3.6, 47.85], [-3.2, 47.85], [-3.15, 47.65], [-3.6, 47.65]];
const ST_NAZAIRE: LonLat[] = [[-2.45, 47.4], [-1.9, 47.4], [-1.9, 47.1], [-2.3, 47.05], [-2.6, 47.25]];
// North of the Loire only (the south bank German ground until September), its edge just inside the river line so the town lies in it.
const ST_NAZAIRE_NORTH: LonLat[] = [[-2.45, 47.4], [-1.9, 47.4], [-1.9, 47.235], [-2.2, 47.26], [-2.5, 47.15]];
const ST_MALO: LonLat[] = [[-2.15, 48.58], [-1.92, 48.58], [-1.88, 48.72], [-2.15, 48.72]];
const CHANNEL_ISLANDS: LonLat[] = [[-2.75, 49.5], [-2.15, 49.7], [-1.95, 49.2], [-2.3, 49.1], [-2.75, 49.35]];
const LE_HAVRE: LonLat[] = [[0.0, 49.45], [0.25, 49.45], [0.28, 49.52], [0.22, 49.6], [0.15, 49.68], [0.0, 49.68]];
const BOULOGNE: LonLat[] = [[1.5, 50.65], [1.67, 50.66], [1.7, 50.75], [1.62, 50.82], [1.5, 50.82]];
const CALAIS: LonLat[] = [[1.55, 50.86], [1.7, 50.85], [1.9, 50.88], [2.0, 50.95], [2.0, 51.03], [1.55, 50.95]];
const DUNKIRK: LonLat[] = [[2.15, 51.1], [2.6, 51.1], [2.65, 50.95], [2.2, 50.95]];

/* --------------------------------------------------------------- rings */

const germanyFrom = (front: LonLat[]) => ring([front[0]], GERMAN_SEA, rev(front));

// The lodgement's sea edge a hair inside the August ring's, so the front morph sees it inside the ground it grows into.
const ALLIES_0725 = ring(F0725, [[-1.98, 49.73], [-1.1, 49.78], [-1.02, 49.44], [-0.3, 49.4]]);
const GERMANY_0725 = ring([F0725[0]], GERMAN_SEA, BRITTANY_SEA, rev(F0725));
const ALLIES_0808 = ring(F0808, ALLIED_WEST, BAY_OF_SEINE);
const ALLIES_0819 = ring(F0819, ALLIED_WEST, BAY_OF_SEINE);
const ALLIES_0825 = ring(F0825, ALLIED_WEST, [[-1.0, 49.8], [0.0, 49.42], [0.2, 49.43]]);
const GERMANY_0825 = ring([F0825[0]], GERMAN_SEA, rev(F0825));
const ALLIES_0904 = ring(F0904, ALLIED_WEST, ALLIED_COAST.slice(0, 4), [[1.3, 50.15]]);
const GERMANY_0904 = ring([F0904[0]], GERMAN_SEA.slice(GERMAN_SEA.findIndex((p) => p[0] === 1.45 && p[1] === 50.8)), rev(F0904));
const ALLIES_0914 = ring(F0914, [[6.6, 47.0]], ALLIED_WEST, ALLIED_COAST);
const GERMANY_0914 = ring([F0914[0]], DUTCH_SEA, REICH_EDGE.slice(0, -1), rev(F0914));

const SEA_LABELS: MapLabel[] = [
  { text: "English Channel", at: [-0.6, 50.15], kind: "sea" },
  { text: "England", at: [-0.9, 51.15], kind: "country" },
  { text: "France", at: [2.6, 47.55], kind: "country" },
  { text: "Germany", at: [6.65, 50.35], kind: "country" },
];

const data: OperationalData = {
  bbox: { lon0: -5.5, lon1: 8.5, lat0: 47, lat1: 52.5 },
  // The view keeps the map's north, south and east edges (where the German ground is cut) outside the stage on a phone and a wide screen.
  view: { lon0: -4.3, lon1: 5.9, lat0: 47.8, lat1: 51.7 },
  land: WESTERN_LAND,
  rivers: WF_RIVERS,
  labels: [...SEA_LABELS, ...labels("belgium", "normandy", "ardennes", "flanders", "burgundy")],
  cities: cities("Paris", "Brussels", "Luxembourg", "Antwerp", "Lille", "Dunkirk", "Calais", "Arras", "Amiens", "Sedan", "Liège", "Metz", "Nancy", "Reims", "Rouen", "Le Havre", "Cherbourg", "Caen", "Amsterdam", "Arnhem", "Rennes", "Brest", "Lorient", "St-Malo", "St-Nazaire", "Nantes", "Orléans", "Tours", "Le Mans", "Chartres", "Troyes", "Dijon", "Besançon", "Aachen", "Cologne"),
  phases: [
    {
      date: "1944-07-25",
      source: `SHAEF's area on 25 July (shaef.ts, COBRA; the atlas it cites was not consulted here), unchanged; ${EDGES}`,
      front: { allies: [ALLIES_0725], germany: [GERMANY_0725] },
      moves: [{ force: "allies", formation: "US VII and VIII Corps: Operation Cobra, St-Lô to Coutances and Avranches", path: [[-1.1, 49.08], [-1.3, 48.95], [-1.36, 48.72]] }],
      battles: [
        { name: "Operation Cobra", at: [-1.1, 49.1], date: "1944-07-25", to: "1944-07-31", ref: "battle-of-normandy" },
        { name: "Avranches", at: [-1.36, 48.68], date: "1944-07-31" },
      ],
    },
    {
      date: "1944-08-08",
      source: `a sketch from the places and dates in ${WP}, 'Operation Lüttich' and 'Operation Cobra' (Mortain, Mayenne, Laval, Le Mans on 8 August); Brittany overrun, with Brest, Lorient (reached on 7 August and contained, ${BLUMENSON}, ch. XIX, pp. 363–366) and St-Malo (besieged from 4 August, ch. XXI, p. 390) held by their garrisons, outlines as in the SHAEF scene or sketched; the St-Nazaire coast still joined to the German ground south of the Loire; approximate throughout; ${EDGES}`,
      front: { allies: [ALLIES_0808, BREST, LORIENT, ST_MALO, CHANNEL_ISLANDS], germany: [germanyFrom(F0808), BREST, LORIENT, ST_MALO, CHANNEL_ISLANDS] },
      moves: [
        { force: "germany", formation: "XLVII Panzer Corps' counter-attack at Mortain (Operation Lüttich)", path: [[-0.75, 48.66], [-1.05, 48.64]] },
        { force: "allies", formation: "US XV Corps north from Le Mans towards Alençon and Argentan", path: [[0.2, 48.0], [0.09, 48.43], [0.0, 48.68]] },
        { force: "allies", formation: "First Canadian Army: Operation Totalize towards Falaise", path: [[-0.35, 49.12], [-0.25, 48.95]] },
      ],
      battles: [
        { name: "Mortain", at: [-0.94, 48.65], date: "1944-08-07", to: "1944-08-13" },
        { name: "Operation Totalize", at: [-0.3, 49.05], date: "1944-08-08", to: "1944-08-09" },
        { name: "St-Malo", at: [-2.01, 48.65], date: "1944-08-04", to: "1944-08-17", text: "The US 83rd Division attacked St-Malo from 4 August; the walled town fell on the 14th and the citadel surrendered on the 17th.", source: `${BLUMENSON}, ch. XXI, pp. 390, 404, 409` },
        { name: "Lorient", at: [-3.37, 47.75], date: "1944-08-07", text: "The 4th Armored Division reached the outskirts of Lorient on 7 August, found its defences too strong to storm and was ordered to contain it.", source: `${BLUMENSON}, ch. XIX, pp. 363–366` },
      ],
    },
    {
      date: "1944-08-19",
      source: `a sketch from the places and dates in ${WP}, 'Falaise pocket' (Trun, Chambois, Mont Ormel, 19 August) and 'Liberation of Paris' (Chartres, Dreux, Orléans, the Seine at Mantes); the Breton garrisons as on 8 August, St-Malo taken on the 17th and the St-Nazaire pocket north of the Loire cut off; approximate throughout; ${EDGES}`,
      front: { allies: [ALLIES_0819, BREST, LORIENT, ST_NAZAIRE_NORTH, CHANNEL_ISLANDS], germany: [germanyFrom(F0819), BREST, LORIENT, ST_NAZAIRE_NORTH, CHANNEL_ISLANDS] },
      moves: [
        { force: "allies", formation: "US Third Army east towards Sens and Troyes", path: [[2.2, 48.4], [3.2, 48.25], [3.95, 48.3]] },
        { force: "allies", formation: "French 2nd Armoured Division towards Paris", path: [[1.6, 48.45], [2.0, 48.6], [2.25, 48.78]] },
      ],
      battles: [
        { name: "The Falaise pocket", at: [-0.1, 48.8], date: "1944-08-12", to: "1944-08-21" },
        { name: "The Seine at Mantes", at: [1.72, 48.99], date: "1944-08-19", to: "1944-08-20" },
      ],
    },
    {
      date: "1944-08-25",
      source: `SHAEF's area on 25 August (shaef.ts, SEINE), with its pockets at Brest, Lorient, St-Nazaire and the Channel Islands; Le Havre and the right bank of the lower Seine German (${BLUMENSON}, ch. XXXI: the British reach Rouen on 30 August, p. 674), Orléans and Nantes on the Allied side; ${EDGES}`,
      front: { allies: [ALLIES_0825, BREST, LORIENT, ST_NAZAIRE_NORTH, CHANNEL_ISLANDS], germany: [GERMANY_0825, BREST, LORIENT, ST_NAZAIRE_NORTH, CHANNEL_ISLANDS] },
      moves: [
        { force: "allies", formation: "British XXX Corps from the Seine to Amiens, Arras and Brussels", path: [[1.5, 49.1], [2.3, 49.8], [2.8, 50.25], [4.25, 50.8]] },
        { force: "allies", formation: "US First Army north-east to Mons", path: [[2.6, 49.0], [3.4, 49.6], [3.95, 50.4]] },
        { force: "allies", formation: "US Third Army to the Meuse", path: [[4.0, 48.4], [4.9, 48.7], [5.35, 49.1]] },
      ],
      battles: [
        { name: "The liberation of Paris", at: [2.35, 48.86], date: "1944-08-19", to: "1944-08-25" },
        { name: "Rouen entered", kind: "occupation", at: [1.09, 49.44], date: "1944-08-30", text: "Canadian and British troops entered Rouen on 30 August.", source: `${BLUMENSON}, p. 674` },
        { name: "Amiens taken", kind: "occupation", at: [2.3, 49.89], date: "1944-08-31", text: "British armour seized Amiens and its Somme bridges on 31 August, capturing General Eberbach, commander of the Seventh Army.", source: `${BLUMENSON}, p. 674` },
        { name: "The Mons pocket", at: [3.95, 50.45], date: "1944-09-02", to: "1944-09-04" },
        { name: "Brest", at: [-4.49, 48.39], date: "1944-08-25", to: "1944-09-19", text: "The VIII Corps opened its main attack on Brest on 25 August; the city capitulated on 18 September and General Ramcke, its commander, surrendered on the 19th.", source: `${BLUMENSON}, ch. XXX, pp. 633, 651–652` },
      ],
    },
    {
      date: "1944-09-04",
      source: `a sketch from the places and dates in ${BLUMENSON}, ch. XXXII (Brussels on 3 September, Antwerp on the 4th, the Meuse, Le Havre held until the 12th); the Breton and Channel Islands garrisons as before; approximate throughout; ${EDGES}`,
      front: { allies: [ALLIES_0904, LE_HAVRE, BREST, LORIENT, ST_NAZAIRE_NORTH, CHANNEL_ISLANDS], germany: [GERMANY_0904, LE_HAVRE, BREST, LORIENT, ST_NAZAIRE_NORTH, CHANNEL_ISLANDS] },
      moves: [
        { force: "allies", formation: "First Canadian Army up the coast past the Somme", path: [[1.25, 49.85], [1.7, 50.25], [2.1, 50.5]] },
        { force: "allies", formation: "US Third Army across the Meuse towards the Moselle", path: [[5.45, 49.05], [5.8, 49.0], [6.0, 48.95]] },
      ],
      battles: [
        { name: "Antwerp entered", kind: "occupation", at: [4.4, 51.22], date: "1944-09-04", text: "British armour entered Antwerp on 4 September; the Germans still held the Scheldt below the city.", source: `${BLUMENSON}, ch. XXXII` },
        { name: "Le Havre (Operation Astonia)", at: [0.12, 49.52], date: "1944-09-10", to: "1944-09-12" },
      ],
    },
    {
      date: "1944-09-14",
      source: `SHAEF's line for 15 September (shaef.ts, MID_SEPTEMBER; the maps it cites were not consulted here); Brest held until 19 September (${BLUMENSON}, p. 652), Boulogne and Calais until 22 September and 1 October (${WP}, 'Operation Wellhit' and 'Operation Undergo'); Lorient, St-Nazaire (now both banks), Dunkirk and the Channel Islands as in the SHAEF scene; outlines approximate; ${EDGES}`,
      front: { allies: [ALLIES_0914, DUNKIRK, CALAIS, BOULOGNE, BREST, LORIENT, ST_NAZAIRE, CHANNEL_ISLANDS], germany: [GERMANY_0914, DUNKIRK, CALAIS, BOULOGNE, BREST, LORIENT, ST_NAZAIRE, CHANNEL_ISLANDS] },
      moves: [],
      battles: [
        { name: "Boulogne", at: [1.6, 50.73], date: "1944-09-17", to: "1944-09-22" },
        { name: "Calais", at: [1.85, 50.95], date: "1944-09-25", to: "1944-10-01" },
      ],
    },
  ],
  hqs: [
    { force: "allies", unit: "SHAEF Main", name: "SHAEF Main, Bushy Park, Teddington ('Widewing')", label: "Widewing", at: [-0.329, 51.419], from: "1944-07", to: "1944-09-30", source: `${POGUE}, p. 278 (the main echelons moved to Versailles from the end of September, finishing by 5 October)` },
    { force: "allies", unit: "Eisenhower's advance CP", name: "Advance command post SHARPENER, near Portsmouth (Southwick House)", label: "Southwick", at: [-1.102, 50.875], from: "1944-07", to: "1944-08-06", source: `${POGUE}, p. 275 (SHARPENER near Montgomery's headquarters at Portsmouth; the house, Southwick, as in the SHAEF scene)` },
    { force: "allies", unit: "Eisenhower's advance CP", name: "Advance command post SHELLBURST, Tournières, Normandy", label: "Shellburst", at: [-0.929, 49.234], from: "1944-08-07", to: "1944-08-31", source: `${POGUE}, p. 276 (opened on 7 August in a tent and trailer camp near Tournières, about twelve miles south-west of Bayeux)` },
    { force: "allies", unit: "Eisenhower's advance CP", name: "Eisenhower's advance command post, Gueux near Reims", label: "Gueux", at: [3.91, 49.251], from: "1944-09-19", to: "1944-09-30", source: `${POGUE}, p. 277 (opened on 19 September at Gueux, about seven miles north-west of Reims, used until 17 February 1945; shown to the end of this record)` },
    { force: "allies", unit: "SHAEF Forward", name: "SHAEF Forward, Jullouville near Granville", label: "Granville", at: [-1.566, 48.775], from: "1944-09-01", to: "1944-09-19", source: `${POGUE}, p. 265 (SHAEF operational on the Continent at Jullouville on 1 September) and p. 276 (the move from Portsmouth began on 28 August)` },
    { force: "allies", unit: "SHAEF Forward", name: "SHAEF Forward, Trianon Palace Hotel, Versailles", label: "Versailles", at: [2.12, 48.811], from: "1944-09-20", to: "1944-09-30", source: `${POGUE}, pp. 276–277 (moving from 15 September, opened officially on the 20th; shown to the end of this record)` },
    { force: "germany", name: "Army Group B HQ (Kluge, then Model), château of La Roche-Guyon", label: "HG B", at: [1.63, 49.08], from: "1944-07", to: "1944-08-19", source: `${WP}, 'Château de La Roche-Guyon' and 'Walter Model' (Army Group B's headquarters from 1944; Model took command there on 17 August). The day it left is not given in the pages read; shown to 19 August, approximate` },
    { force: "germany", name: "OB West HQ (Rundstedt, then Kluge), Saint-Germain-en-Laye", label: "OB West (inferred dates)", at: [2.09, 48.9], from: "1944-07", to: "1944-08-15", source: "Wikipedia, 'Oberbefehlshaber West' (OB West's headquarters at Saint-Germain-en-Laye from 1940). The day it left in August 1944 is not given in the pages read: the end date, mid-August, is inferred, not sourced" },
  ],
  bases: [],
  partisans: [
    {
      force: "french-resistance",
      name: "FFI in Paris",
      region: [[2.22, 48.8], [2.47, 48.8], [2.47, 48.92], [2.22, 48.92]],
      from: "1944-08-19",
      to: "1944-08-25",
      source: `${BLUMENSON}, ch. XXIX, pp. 594–599 (the rising in Paris from 19 August)`,
      actions: [
        { date: "1944-08-22", to: "1944-08-25", at: [2.35, 48.86], kind: "road", name: "Barricades in Paris", text: "The FFI rose in Paris on 19 August; from the 22nd barricades went up across the city until the French 2nd Armoured Division and the US 4th Division arrived on the 24th–25th.", source: `${BLUMENSON}, ch. XXIX` },
      ],
    },
  ],
  civilians: [
    { kind: "bombed", name: "Le Havre", at: [0.1, 49.49], date: "1944-09-05", to: "1944-09-11", text: "Before the assault on Le Havre, Allied bombers struck the town and its defences between 5 and 11 September: about 2,000 French civilians were killed (the town's own count was 1,536 dead and 517 missing). The garrison surrendered on 12 September.", source: `${WP}, 'Operation Astonia' (about 2,000 civilians, citing Ellis, Victory in the West II, and Stacey, The Victory Campaign; the town's count of 1,536 dead and 517 missing citing Knapp, War in History 14, 2007)` },
  ],
};

const scene: Scene = {
  id: "northern-france",
  kind: "operational",
  forces: recordById("northern-france")!.forces,
  sources: [
    { title: "Breakout and Pursuit", author: "Martin Blumenson", year: 1961, kind: "official", page: "ch. XIX, pp. 363–366 (Lorient), ch. XXI, pp. 390, 404, 409 (St-Malo), ch. XXIX, pp. 594–599, 615–617 (the rising in Paris, the surrender), ch. XXX, pp. 633, 651–652 (Brest), ch. XXXI (the German First Army's command post, p. 672; Rouen on 30 August and Amiens on the 31st, p. 674), ch. XXXII (Brussels, Antwerp, Le Havre)", url: BLUMENSON_URL },
    { title: "The Supreme Command", author: "Forrest C. Pogue", year: 1954, kind: "official", page: "p. 265 (SHAEF at Jullouville on 1 September), ch. XV, pp. 275–278 (the moves of Supreme Headquarters)", url: "https://www.ibiblio.org/hyperwar/USA/USA-E-Supreme/USA-E-Supreme-15.html" },
    { title: "Operation Lüttich; Operation Cobra; Falaise pocket; Liberation of Paris; Operation Astonia; Operation Wellhit; Operation Undergo; Château de La Roche-Guyon; Oberbefehlshaber West", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Falaise_pocket" },
  ],
  summary:
    "The Allied breakout from Normandy and the pursuit across northern France: Operation Cobra broke the German line west of St-Lô on 25 July; the German counter-attack at Mortain failed, much of two German armies was trapped in the Falaise pocket, Paris was liberated on 25 August, and the Allies drove to Belgium, Antwerp and the Moselle by mid-September.",
  outcome:
    "Allied victory. The German armies in France lost most of their equipment west of the Seine; by 14 September the Allies stood on the German border from Antwerp to the Moselle, short of supplies, with the Channel ports still held by German garrisons.",
  aftermath:
    "The campaign gave way to the fighting on the German border (Market Garden, Aachen, the Moselle) and the long effort to open Antwerp, whose approaches were not cleared until November.",
  civilians:
    "French civilians lived through the fighting and the bombing: towns in its path in Normandy were wrecked, and Le Havre, bombed before its assault in September, lost about 2,000 people. The map marks Le Havre; Paris rose against its garrison on 19 August.",
  phases: [
    { date: "1944-07-25", title: "Operation Cobra", text: "After a carpet bombing west of St-Lô, the US First Army breaks through the German line; by the 31st its armour is in Avranches, at the gate to Brittany." },
    { date: "1944-08-08", title: "Mortain", text: "The German counter-attack towards Avranches is held at Mortain. Patton's Third Army, active from 1 August, takes Le Mans on the 8th and turns north towards Argentan, while the Canadians attack south towards Falaise. In Brittany the VIII Corps has overrun the peninsula; the garrisons of Brest, Lorient and St-Malo hold out." },
    { date: "1944-08-19", title: "The Falaise pocket", text: "Canadian and Polish troops from the north and Americans from the south close the gap between Trun and Chambois on the 19th–21st. To the east, the Third Army reaches the Seine at Mantes, Chartres and Orléans; Paris rises on the 19th." },
    { date: "1944-08-25", title: "Paris and the Seine", text: "Paris is liberated on the 25th. The Allies cross the Seine and drive north-east: Rouen falls on the 30th, Amiens on the 31st. In Brittany the assault on Brest opens on the 25th." },
    { date: "1944-09-04", title: "The pursuit", text: "Brussels is liberated on the 3rd and Antwerp on the 4th, its port intact; the Germans still hold the coast from the Somme to the Scheldt and Le Havre, and the Third Army is on the Meuse and short of fuel." },
    { date: "1944-09-14", title: "The German border", text: "Le Havre has fallen on the 12th. The Allies are on the German border from the Scheldt to the Moselle; Brest (until the 19th), Boulogne, Calais and Dunkirk remain in German hands, and Lorient and St-Nazaire are contained. SHAEF takes the Riviera armies under its command on the 15th." },
  ],
  data,
};

export default scene;
