/*
  The Western Front, 6 June 1944 – 8 May 1945 (spec §11, "Operational"):
  the campaign in the west from the Normandy landings to the German
  surrender, in seven steps, each one opening a record of its own
  (Normandy, Northern and Southern France, the Siegfried Line, the
  Ardennes, Central Europe).

  The Allied ground is SHAEF's, as the SHAEF scene (shaef.ts) draws it on
  the same days, cut at the map's west edge (5°W) and top (55°N); the one
  addition is the Riviera beachhead on 25 August, under the Mediterranean
  command until 15 September (a sketch from the Southern France scene). The
  German ground is the rest of the Reich and the lands it held west of the
  Red Army, with the bypassed garrisons as their own rings (holes in the
  Allied ground). On 8 May the last German ground in the west is the
  pocket between SHAEF's line and the Red Army's in Bohemia and Austria (the
  Red Army's line as the Eastern Front scene draws it). Italy, Spain,
  Switzerland, Corsica and the Soviet-held ground are not shaded. Every
  line is generalised at about 10–25 km and is approximate.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import { WESTERN_LAND } from "./geo/western-europe";
import { AT_SOUTH, DE_CH, FR_CH, FR_IT, WF_RIVERS, cities, labels, rev, ring } from "./geo/g-western-front";

const POGUE = "Pogue, The Supreme Command (CMH 1954)";
const POGUE_URL = "https://www.ibiblio.org/hyperwar/USA/USA-E-Supreme/USA-E-Supreme-15.html";
const MAC = "MacDonald, The Last Offensive (CMH 1973)";
const BLUMENSON = "Blumenson, Breakout and Pursuit (CMH 1961)";
const CS = "Clarke and Smith, Riviera to the Rhine (CMH 1993)";
const WP = "Wikipedia (web)";
const SHAEF_SCENE = "SHAEF's area on the day, as the SHAEF scene (shaef.ts) draws it (the maps it cites were not consulted here), cut at 5°W and 55°N";

/* ------------------------------------------- SHAEF's areas (from shaef.ts) */

const CHANNEL: LonLat[] = [[-5.3, 47.75], [-5.35, 48.5], [-5.1, 48.95], [-3.5, 49.1], [-2.3, 49.9], [-1.0, 50.1], [0.5, 50.5], [2.0, 51.3]];
const SWISS_ITALIAN: LonLat[] = [[6.45, 46.95], [6.1, 46.45], [5.97, 46.2], [6.15, 46.15], [6.8, 46.4], [7.04, 45.92], [6.88, 45.68], [7.1, 45.25], [6.72, 44.93], [6.9, 44.42], [7.65, 44.15], [7.53, 43.78]];
const SOUTH_WEST: LonLat[] = [[7.0, 43.3], [5.0, 42.9], [3.2, 42.5], [1.5, 42.5], [0.7, 42.65], [0.0, 42.7], [-0.7, 42.85], [-1.4, 43.05], [-1.78, 43.37], [-2.0, 44.5], [-2.6, 46.5], [-3.5, 47.3]];
const JURA: LonLat[] = [[7.58, 47.58], [7.0, 47.45], [6.95, 47.3]];
const CHANNEL_ISLANDS: LonLat[] = [[-2.75, 49.5], [-2.15, 49.78], [-1.95, 49.2], [-2.3, 49.1], [-2.75, 49.35]];
const BREST: LonLat[] = [[-4.75, 48.45], [-4.35, 48.45], [-4.3, 48.3], [-4.7, 48.25]];
const LORIENT: LonLat[] = [[-3.6, 47.85], [-3.2, 47.85], [-3.15, 47.65], [-3.6, 47.65]];
const ST_NAZAIRE: LonLat[] = [[-2.45, 47.4], [-1.9, 47.4], [-1.9, 47.1], [-2.3, 47.05], [-2.6, 47.25]];
const ST_NAZAIRE_NORTH: LonLat[] = [[-2.45, 47.4], [-1.9, 47.4], [-1.9, 47.27], [-2.2, 47.29], [-2.5, 47.31]];
const LA_ROCHELLE: LonLat[] = [[-1.35, 46.25], [-1.0, 46.25], [-0.95, 46.05], [-1.25, 45.9], [-1.5, 46.05]];
const ROYAN: LonLat[] = [[-1.25, 45.75], [-0.85, 45.75], [-0.8, 45.5], [-1.2, 45.5]];
const DUNKIRK: LonLat[] = [[2.15, 51.1], [2.6, 51.1], [2.65, 50.95], [2.2, 50.95]];
const BOULOGNE: LonLat[] = [[1.5, 50.65], [1.67, 50.66], [1.7, 50.75], [1.62, 50.82], [1.5, 50.82]];
const CALAIS: LonLat[] = [[1.55, 50.86], [1.7, 50.85], [1.9, 50.88], [2.0, 50.95], [2.0, 51.03], [1.55, 50.95]];
const POCKETS_1944 = [CHANNEL_ISLANDS, LORIENT, ST_NAZAIRE, LA_ROCHELLE, ROYAN, DUNKIRK];
const POCKETS_1945 = [CHANNEL_ISLANDS, LORIENT, ST_NAZAIRE, LA_ROCHELLE, DUNKIRK];
const D_DAY: LonLat[][] = [
  [[-1.35, 49.45], [-1.18, 49.42], [-1.2, 49.33], [-1.35, 49.33], [-1.42, 49.4]],
  [[-0.95, 49.37], [-0.75, 49.37], [-0.75, 49.33], [-0.95, 49.33]],
  [[-0.65, 49.35], [-0.2, 49.34], [-0.1, 49.3], [-0.15, 49.2], [-0.35, 49.22], [-0.5, 49.25], [-0.65, 49.3]],
];
const COBRA: LonLat[] = [[-2.0, 49.75], [-1.1, 49.8], [-1.0, 49.45], [-0.3, 49.42], [0.25, 49.35], [0.0, 49.2], [-0.3, 49.1], [-0.7, 49.12], [-0.85, 49.08], [-1.08, 49.1], [-1.3, 49.18], [-1.55, 49.22], [-1.8, 49.25]];
const SEINE: LonLat[] = [[0.4, 49.45], [0.0, 49.42], [-1.0, 49.8], [-2.0, 49.85], [-3.0, 49.85], [-3.0, 49.0], [-3.5, 48.95], [-5.2, 48.75], [-5.2, 48.3], [-4.6, 47.75], [-3.5, 47.5], [-2.6, 47.1], [-2.2, 47.25], [-1.55, 47.22], [-0.55, 47.47], [0.69, 47.39], [1.9, 47.9], [3.3, 48.2], [4.07, 48.3], [3.4, 48.5], [2.66, 48.54], [2.6, 48.95], [1.7, 49.05], [1.48, 49.1], [1.0, 49.3]];
// SHAEF's line, moved a few km north of Antwerp and east of Luxembourg (both free by then), as in the Northern France scene.
const F_SEPTEMBER: LonLat[] = [[3.2, 51.25], [4.2, 51.3], [4.45, 51.28], [5.3, 51.1], [5.69, 50.85], [6.1, 50.75], [6.2, 50.0], [6.25, 49.65], [6.0, 49.45], [6.15, 49.1], [6.2, 48.69], [6.45, 48.17], [6.2, 47.7], [6.6, 47.3]];
const F_DECEMBER: LonLat[] = [[3.3, 51.7], [3.95, 51.62], [4.6, 51.7], [5.3, 51.69], [5.85, 51.85], [5.9, 51.95], [6.0, 51.8], [5.95, 51.5], [6.0, 51.15], [6.12, 50.97], [6.3, 50.9], [6.45, 50.8], [6.3, 50.55], [6.1, 50.2], [6.5, 49.75], [6.6, 49.4], [6.75, 49.32], [7.4, 49.15], [8.0, 49.05], [8.2, 48.97], [7.8, 48.58], [7.75, 48.4], [7.3, 48.2], [7.05, 47.95], [7.2, 47.75], [7.5, 47.72], [7.58, 47.58]];
// (Cologne's vertex moved 2 km east, off the city on the west bank, taken on 6 March.)
const F_RHINE: LonLat[] = [[3.3, 51.7], [3.95, 51.62], [4.6, 51.7], [5.3, 51.69], [5.85, 51.85], [6.25, 51.83], [6.4, 51.85], [6.9, 51.8], [7.0, 51.55], [6.75, 51.43], [6.99, 50.94], [7.1, 50.73], [7.4, 50.7], [7.55, 50.5], [7.4, 50.35], [7.6, 50.1], [8.27, 50.0], [8.5, 49.95], [8.6, 49.8], [8.4, 49.7], [8.46, 49.49], [8.43, 49.32], [8.35, 49.0], [8.0, 48.6], [7.6, 48.0], [7.58, 47.58]];
const F_SURRENDER: LonLat[] = [[4.5, 53.2], [5.5, 53.6], [7.0, 53.8], [8.3, 54.2], [8.0, 55.0], [8.0, 55.5], [12.6, 55.5], [12.4, 54.6], [11.45, 54.05], [11.46, 53.9], [11.41, 53.63], [11.5, 53.33], [11.25, 53.14], [11.75, 52.95], [11.64, 52.13], [12.25, 51.85], [12.65, 51.4], [12.75, 50.9], [12.6, 50.4], [12.87, 50.23], [13.38, 49.75], [14.47, 48.97], [14.29, 48.31], [14.47, 48.22], [14.5, 47.9], [14.0, 47.55], [13.0, 47.1], [12.2, 47.0], [11.5, 47.0], [10.45, 46.85], [9.6, 47.05], [9.55, 47.55], [8.6, 47.65], [7.58, 47.58]];

/** A ring cut at the map's west edge (just inside 5°W) and top (55°N). */
const clip = (r: LonLat[]): LonLat[] => ring(r.map(([x, y]): LonLat => [Math.max(x, -4.98), Math.min(y, 55.0)]));
const shaef = (front: LonLat[]) => clip([...CHANNEL, ...front, ...(front[front.length - 1][0] === 7.58 ? JURA.slice(1) : []), ...SWISS_ITALIAN, ...SOUTH_WEST]);

/* -------------------------------------------------------- the rest of it */

/** Great Britain within the map. */
const BRITAIN: LonLat[] = [[-4.98, 49.9], [-3.7, 50.1], [-2.4, 50.45], [-1.3, 50.5], [0.3, 50.65], [1.0, 50.88], [1.5, 51.15], [1.65, 51.4], [1.9, 52.5], [1.8, 53.0], [0.5, 53.6], [0.0, 54.2], [-0.6, 55.0], [-4.98, 55.0]];
/** Mid-Channel and the North Sea, between Britain and the Continent. */
const CHANNEL_MID: LonLat[] = [[-5.0, 49.55], [-3.6, 49.75], [-2.35, 50.05], [-1.2, 50.15], [0.35, 50.4], [0.97, 50.6], [1.42, 50.9], [2.2, 51.4], [3.3, 51.75]];
const NORTH_SEA: LonLat[] = [[3.9, 52.1], [4.4, 53.3], [6.5, 53.8], [8.0, 54.5], [8.0, 55.0]];
/** The Alps: Germany's (and Austria's) borders with Switzerland and Italy, Basel to the map's east edge. */
const ALPS: LonLat[] = [...DE_CH, ...AT_SOUTH.slice(1)];
// The Red Army's front on 25 March 1945, west edge (as in the Central Europe scene, a sketch from Wikipedia; approximate).
const EAST_MARCH: LonLat[] = [[14.6, 54.3], [14.45, 53.7], [14.4, 53.35], [14.15, 52.95], [14.45, 52.6], [14.6, 52.3], [14.7, 51.95], [14.75, 51.6], [15.0, 51.15], [15.3, 51.05], [16.0, 50.75], [16.0, 46.7]];
const EAST_1944: LonLat[] = [[16.0, 55.0], [16.0, 46.7]];

/** The Pyrenees, from the Biscay coast to the Mediterranean. */
const PYRENEES: LonLat[] = [[-1.78, 43.37], [-1.4, 43.05], [-0.7, 42.85], [0.0, 42.7], [0.7, 42.65], [1.5, 42.5], [3.2, 42.5]];
/** German-held Europe west of the Red Army, June–August 1944: France, the Low Countries, Denmark, the Reich (holes cut by the Allied rings). */
const GERMAN_WEST: LonLat[] = ring(rev(CHANNEL_MID), [[-5.0, 44.5], [-1.9, 43.45]], PYRENEES, [[8.2, 42.5], [8.2, 43.4]], rev(FR_IT), rev(FR_CH), ALPS, rev(EAST_1944), rev(NORTH_SEA));
/** German-held ground east of a SHAEF front (which runs from the North Sea coast to Basel, or to the Swiss border at 6.6°E). */
function germanEast(front: LonLat[], east: LonLat[]): LonLat[] {
  const toBasel = front[front.length - 1][0] === 7.58 ? front : [...front, ...rev(JURA)];
  const top: LonLat[] = east === EAST_1944 ? [] : [[12.8, 55.0]];
  return ring([front[0]], [[3.5, 51.85]], NORTH_SEA, top, east, rev(ALPS), rev(toBasel));
}

// The Riviera beachhead about 25 August (under the Mediterranean command until 15 September): Grenoble held, the Germans still at Montélimar; Toulon and Marseille, under attack, are drawn inside the beachhead though their garrisons held out until the 28th; the eastern edge short of Nice. A sketch after Clarke and Smith, ch. VIII–X; approximate.
const DRAGOON: LonLat[] = [[4.9, 43.3], [4.85, 43.7], [4.85, 43.95], [5.05, 44.45], [5.05, 44.65], [5.3, 44.8], [5.5, 45.05], [5.72, 45.25], [6.2, 45.15], [6.72, 44.93], [6.9, 44.42], [7.0, 44.0], [7.05, 43.55], [7.05, 42.9], [5.0, 42.85]];

// 8 May: the German pocket between SHAEF's line and the Red Army's in Bohemia and Austria (the Red Army's line as in the Eastern Front scene, BOHEMIA_EAST, cut at 16°E). Drawn a hair inside the map's edge and the Austrian border so the morph sees it inside the ground of 25 March.
const BOHEMIA: LonLat[] = [[12.6, 50.4], [12.87, 50.23], [13.38, 49.75], [14.47, 48.97], [14.29, 48.31], [14.47, 48.22], [14.5, 47.9], [14.0, 47.55], [13.0, 47.1], [13.0, 46.62], [13.7, 46.54], [14.55, 46.44], [15.0, 46.64], [15.5, 47.1], [15.1, 47.75], [15.6, 48.3], [15.98, 48.7], [15.98, 50.66], [15.8, 50.75], [14.6, 50.9], [13.5, 50.7]];

/* --------------------------------------------------------------- rings */

const SEINE_C = clip(SEINE);
const SEPT = shaef(F_SEPTEMBER);
const DEC = shaef(F_DECEMBER);
const MARCH = shaef(F_RHINE);
const MAY = shaef(F_SURRENDER);

const data: OperationalData = {
  bbox: { lon0: -5, lon1: 16, lat0: 42.5, lat1: 55 },
  land: WESTERN_LAND,
  rivers: WF_RIVERS,
  labels: labels("channel", "north", "biscay", "med", "baltic", "england", "france", "belgium", "netherlands", "germany", "switzerland", "italy", "spain", "austria", "czech", "denmark", "normandy", "ardennes", "alsace", "ruhr", "bavaria"),
  cities: cities("London", "Paris", "Brussels", "Amsterdam", "Luxembourg", "Berlin", "Prague", "Bern", "Antwerp", "Cherbourg", "Caen", "Brest", "Le Havre", "Rouen", "Lille", "Reims", "Metz", "Strasbourg", "Lyon", "Marseille", "Toulon", "Bordeaux", "Nantes", "Aachen", "Cologne", "Frankfurt", "Munich", "Nuremberg", "Leipzig", "Hamburg", "Bremen", "Dresden", "Arnhem", "Bastogne", "Remagen", "Torgau"),
  phases: [
    {
      date: "1944-06-06",
      source: `${SHAEF_SCENE}; the German ground is the rest of the occupied west, approximate`,
      front: { allies: [...D_DAY, BRITAIN], germany: [GERMAN_WEST, ...D_DAY] },
      moves: [{ force: "allies", formation: "The Allied armies ashore in Normandy", path: [[-0.8, 50.0], [-0.75, 49.6], [-0.7, 49.3]] }],
      battles: [{ name: "The Normandy landings", at: [-0.6, 49.33], date: "1944-06-06", ref: "battle-of-normandy" }],
    },
    {
      date: "1944-07-25",
      source: `${SHAEF_SCENE}`,
      front: { allies: [COBRA, BRITAIN], germany: [GERMAN_WEST, COBRA] },
      moves: [
        { force: "allies", formation: "US First and Third Armies: the breakout (Cobra) and the turn east", path: [[-1.1, 49.05], [-1.35, 48.7], [0.2, 48.0], [1.5, 48.5]] },
        { force: "allies", formation: "US Seventh Army and French Army B from the Riviera (from 15 August)", path: [[6.6, 43.3], [5.95, 44.2], [5.72, 45.1]] },
      ],
      battles: [
        { name: "Operation Cobra", at: [-1.1, 49.1], date: "1944-07-25", to: "1944-07-31", ref: "northern-france" },
        { name: "The Falaise pocket", at: [-0.1, 48.8], date: "1944-08-12", to: "1944-08-21", ref: "northern-france" },
        { name: "Operation Dragoon", at: [6.65, 43.3], date: "1944-08-15", ref: "southern-france" },
        { name: "The liberation of Paris", at: [2.35, 48.86], date: "1944-08-19", to: "1944-08-25", ref: "northern-france" },
      ],
    },
    {
      date: "1944-08-25",
      source: `${SHAEF_SCENE}; the Riviera beachhead a sketch of the ground held about 25 August (${CS}, ch. VIII–X), approximate, with Toulon and Marseille, still holding out until the 28th, drawn inside it. The German ground is the rest of the occupied west, so it includes the south-west the Germans were leaving: Toulouse was free from 20 August (Wikipedia (fr), 'Toulouse pendant la Seconde Guerre mondiale')`,
      front: { allies: [SEINE_C, BREST, LORIENT, ST_NAZAIRE_NORTH, CHANNEL_ISLANDS, DRAGOON, BRITAIN], germany: [GERMAN_WEST, SEINE_C, BREST, LORIENT, ST_NAZAIRE_NORTH, CHANNEL_ISLANDS, DRAGOON] },
      moves: [
        { force: "allies", formation: "21 Army Group from the Seine to Brussels and Antwerp", path: [[1.5, 49.1], [2.8, 50.25], [4.3, 50.85]] },
        { force: "allies", formation: "US Third Army to the Meuse and the Moselle", path: [[3.6, 48.45], [5.35, 49.0], [6.0, 48.95]] },
        { force: "allies", formation: "US Seventh Army and French First Army up the Rhône", path: [[4.85, 45.2], [5.0, 46.3], [5.95, 47.2]] },
      ],
      battles: [
        { name: "Lyon entered", kind: "occupation", at: [4.84, 45.76], date: "1944-09-03", text: "The French 1st Infantry Division entered Lyon on 3 September.", source: `${CS}, p. 181` },
        { name: "Antwerp entered", kind: "occupation", at: [4.4, 51.22], date: "1944-09-04", text: "British armour entered Antwerp on 4 September, the day after Brussels was freed.", source: `${BLUMENSON}, ch. XXXII` },
        { name: "Le Havre (Operation Astonia)", at: [0.12, 49.52], date: "1944-09-10", to: "1944-09-12" },
      ],
    },
    {
      date: "1944-09-15",
      source: `${SHAEF_SCENE}; the forces from southern France pass to SHAEF on this day (${POGUE}, p. 229); Brest held until 19 September (${BLUMENSON}, p. 652), Boulogne until 22 September and Calais until 1 October (${WP}, 'Operation Wellhit' and 'Operation Undergo')`,
      front: { allies: [SEPT, ...POCKETS_1944, BREST, BOULOGNE, CALAIS, BRITAIN], germany: [germanEast(F_SEPTEMBER, EAST_1944), ...POCKETS_1944, BREST, BOULOGNE, CALAIS] },
      moves: [{ force: "allies", formation: "Operation Market Garden towards Arnhem", path: [[5.4, 51.2], [5.55, 51.5], [5.85, 51.85]] }],
      battles: [
        { name: "Market Garden", at: [5.9, 51.98], date: "1944-09-17", to: "1944-09-25", ref: "market-garden" },
        { name: "Aachen", at: [6.08, 50.78], date: "1944-10-02", to: "1944-10-21", ref: "siegfried-line" },
        { name: "The Scheldt", at: [3.8, 51.4], date: "1944-10-02", to: "1944-11-08" },
      ],
    },
    {
      date: "1944-12-16",
      source: `${SHAEF_SCENE} (for 15 December)`,
      front: { allies: [DEC, ...POCKETS_1944, BRITAIN], germany: [germanEast(F_DECEMBER, EAST_1944), ...POCKETS_1944] },
      moves: [{ force: "germany", formation: "The German Ardennes offensive towards the Meuse", path: [[6.3, 50.35], [5.7, 50.25], [5.05, 50.25]] }],
      battles: [
        { name: "The Ardennes", at: [5.9, 50.2], date: "1944-12-16", to: "1945-01-25", ref: "ardennes" },
        { name: "Operation Nordwind", at: [7.6, 49.0], date: "1944-12-31", to: "1945-01-25" },
        { name: "The Colmar pocket", at: [7.36, 48.08], date: "1945-01-20", to: "1945-02-09" },
        { name: "The Remagen bridge", at: [7.23, 50.58], date: "1945-03-07", to: "1945-03-24", ref: "central-europe" },
      ],
    },
    {
      date: "1945-03-25",
      source: `${SHAEF_SCENE}; the Red Army's line a sketch from ${WP}, 'Vistula–Oder offensive', approximate`,
      front: { allies: [MARCH, ...POCKETS_1944, BRITAIN], germany: [germanEast(F_RHINE, EAST_MARCH), ...POCKETS_1944] },
      moves: [
        { force: "allies", formation: "21 Army Group to the Elbe and the Baltic", path: [[6.8, 51.8], [8.5, 52.6], [10.4, 53.3]] },
        { force: "allies", formation: "US Ninth and First Armies round the Ruhr to the Elbe", path: [[7.5, 51.7], [9.5, 52.0], [11.55, 52.1]] },
        { force: "allies", formation: "US Third Army into Thuringia and Bohemia", path: [[8.5, 50.0], [10.5, 50.6], [12.3, 50.4]] },
        { force: "allies", formation: "US Seventh and French First Armies into Bavaria and Austria", path: [[9.0, 49.5], [10.0, 48.4], [11.5, 47.9]] },
      ],
      battles: [
        { name: "The Rhine crossings", at: [6.62, 51.66], date: "1945-03-22", to: "1945-03-28", ref: "central-europe" },
        { name: "The Ruhr pocket surrenders", kind: "surrender", at: [7.4, 51.3], date: "1945-04-18", text: "Organized resistance in the Ruhr ended on 18 April; some 317,000 Germans were captured.", source: `${MAC}, p. 372` },
        { name: "Berlin", at: [13.4, 52.52], date: "1945-04-16", to: "1945-05-02", ref: "berlin" },
      ],
    },
    {
      date: "1945-05-08",
      source: `${SHAEF_SCENE} (for 7 May); the last German ground in Bohemia and Austria between SHAEF's line and the Red Army's (as in the Eastern Front scene), approximate`,
      front: { allies: [MAY, ...POCKETS_1945, BRITAIN], germany: [BOHEMIA, ...POCKETS_1945] },
      moves: [],
      battles: [{ name: "The surrender at Reims", kind: "surrender", at: [4.027, 49.263], date: "1945-05-07", text: "General Jodl signed the surrender of all German forces in Eisenhower's headquarters at Reims at 2.41 a.m. on 7 May, to take effect at 11.01 p.m. on 8 May.", source: `${MAC}, p. 475` }],
    },
  ],
  hqs: [
    { force: "allies", unit: "SHAEF Main", name: "SHAEF Main, Bushy Park, Teddington ('Widewing')", label: "Widewing", at: [-0.329, 51.419], from: "1944-06-06", to: "1944-10-04", source: `${POGUE}, p. 278 (the main echelons moved to Versailles from the end of September, finishing by 5 October)` },
    { force: "allies", unit: "SHAEF Main", name: "SHAEF Main, Trianon Palace Hotel, Versailles", label: "Versailles", at: [2.12, 48.811], from: "1944-10-05", to: "1945-05-08", source: `${POGUE}, p. 278` },
    { force: "allies", unit: "Eisenhower's advance CP", name: "Advance command post SHARPENER, near Portsmouth (Southwick House)", label: "Southwick", at: [-1.102, 50.875], from: "1944-06-06", to: "1944-08-06", source: `${POGUE}, p. 275 (near Montgomery's headquarters at Portsmouth; the house as in the SHAEF scene)` },
    { force: "allies", unit: "Eisenhower's advance CP", name: "Advance command post SHELLBURST, Tournières, Normandy", label: "Shellburst", at: [-0.929, 49.234], from: "1944-08-07", to: "1944-08-31", source: `${POGUE}, p. 276` },
    { force: "allies", unit: "Eisenhower's advance CP", name: "Eisenhower's advance command post, Gueux near Reims", label: "Gueux", at: [3.91, 49.251], from: "1944-09-19", to: "1945-02-17", source: `${POGUE}, p. 277 (opened 19 September, used until 17 February 1945)` },
    { force: "allies", unit: "SHAEF Forward", name: "SHAEF Forward, Jullouville near Granville", label: "Granville", at: [-1.566, 48.775], from: "1944-09-01", to: "1944-09-19", source: `${POGUE}, p. 265 (SHAEF operational on the Continent at Jullouville on 1 September) and p. 276 (the move from Portsmouth began on 28 August)` },
    { force: "allies", unit: "SHAEF Forward", name: "SHAEF Forward, Trianon Palace Hotel, Versailles", label: "Versailles", at: [2.12, 48.811], from: "1944-09-20", to: "1945-02-19", source: `${POGUE}, p. 277 (opened officially on 20 September)` },
    { force: "allies", unit: "SHAEF Forward", name: "SHAEF Forward, Collège moderne et technique, Reims", label: "Reims", at: [4.027, 49.263], from: "1945-02-20", to: "1945-05-08", source: `${MAC}, p. 475 (Eisenhower's headquarters in a red brick boys' school at Reims on 7 May); from 20 February as in the SHAEF scene` },
    { force: "germany", name: "Army Group B HQ, château of La Roche-Guyon", label: "HG B", at: [1.63, 49.08], from: "1944-06-06", to: "1944-08-19", source: `${WP}, 'Château de La Roche-Guyon' (Rommel's, then Model's, headquarters in 1944); the day it left is not given in the pages read, shown to 19 August, approximate` },
    { force: "germany", unit: "Führer HQ", name: "Führer headquarters 'Adlerhorst', Ziegenberg", label: "Adlerhorst", at: [8.62, 50.37], from: "1944-12-11", to: "1945-01-15", source: `${WP}, 'Adlerhorst' (Hitler there for the Ardennes and Nordwind offensives) and 'Führerbunker' (back in Berlin on 16 January)` },
    { force: "germany", unit: "Führer HQ", kind: "command_post", name: "Hitler's headquarters, the Reich Chancellery and its bunker, Berlin", label: "Führerbunker", at: [13.381, 52.512], from: "1945-01-16", to: "1945-04-30", source: `${WP}, 'Führerbunker' (in Berlin from 16 January); Hitler killed himself there on 30 April` },
  ],
  bases: [],
  partisans: [
    {
      force: "resistance",
      name: "The resistance in France, Belgium and the Netherlands",
      from: "1944-06-06",
      to: "1945-05-08",
      source: `${BLUMENSON}, ch. XXIX, pp. 594–599; ${CS}, ch. VIII and X; ${WP}, 'Liberation of Antwerp' and 'Dutch famine of 1944–45'`,
      actions: [
        { date: "1944-08-18", at: [6.1, 43.75], kind: "road", name: "The Verdon crossings", text: "FFI guides helped an American task force cross the Verdon on 18 August.", source: `${CS}, ch. VIII` },
        { date: "1944-08-22", to: "1944-08-25", at: [2.35, 48.86], kind: "road", name: "Barricades in Paris", text: "The FFI rose in Paris on 19 August; barricades went up across the city from the 22nd until the Allied troops arrived.", source: `${BLUMENSON}, ch. XXIX` },
        { date: "1944-09-01", to: "1944-09-08", at: [4.95, 46.7], kind: "road", name: "Harassing the roads north of Lyon", text: "FFI bands harassed the Germans on the roads between Lyon and Dijon as they withdrew.", source: `${CS}, p. 184` },
        { date: "1944-09-04", at: [4.4, 51.24], kind: "road", name: "Antwerp's docks held", text: "On 4 September Belgian resistance men, some 600 dock workers under Eugène Colson, held key points in Antwerp's harbour against demolition until British armour arrived, so the port was taken largely intact.", source: `${WP}, 'Liberation of Antwerp'` },
        { date: "1944-09-17", at: [5.12, 52.09], kind: "rail", name: "The Dutch railway strike", text: "At the London government's call, Dutch railway workers struck on 17 September, the day of Market Garden; the German reprisal, an embargo on food transport, led to the famine of the winter.", source: `${WP}, 'Dutch famine of 1944–45'` },
      ],
    },
  ],
  civilians: [
    { kind: "bombed", name: "Le Havre", at: [0.1, 49.49], date: "1944-09-05", to: "1944-09-11", text: "Allied bombers struck Le Havre before its assault, between 5 and 11 September; about 2,000 French civilians were killed. The garrison surrendered on 12 September.", source: `${WP}, 'Operation Astonia'` },
    { kind: "siege", name: "The Hunger Winter in the western Netherlands", at: [4.9, 52.37], date: "1944-10-01", to: "1945-05-05", text: "Cut off by the German embargo after the railway strike and by the hard winter, the cities of the western Netherlands starved; some 20,000 people died before the Allied food drops of late April and the liberation in May.", source: `${WP}, 'Dutch famine of 1944–45'` },
  ],
};

const scene: Scene = {
  id: "western-front-1944-45",
  kind: "operational",
  forces: recordById("western-front-1944-45")!.forces,
  sources: [
    { title: "The Supreme Command", author: "Forrest C. Pogue", year: 1954, kind: "official", page: "p. 229 (the forces from the Mediterranean pass to SHAEF), p. 265 (SHAEF at Jullouville on 1 September), ch. XV, pp. 275–278 (the moves of Supreme Headquarters)", url: POGUE_URL },
    { title: "The Last Offensive", author: "Charles B. MacDonald", year: 1973, kind: "official", page: "p. 372 (the Ruhr), p. 475 (the surrender at Reims)", url: "https://www.ibiblio.org/hyperwar/USA/USA-E-Last/" },
    { title: "Breakout and Pursuit", author: "Martin Blumenson", year: 1961, kind: "official", page: "ch. XXIX, pp. 594–599, 615–617 (Paris), ch. XXX, p. 652 (Brest), ch. XXXII (Antwerp)", url: "https://www.ibiblio.org/hyperwar/USA/USA-E-Breakout/" },
    { title: "Riviera to the Rhine", author: "Jeffrey J. Clarke and Robert Ross Smith", year: 1993, kind: "official", page: "ch. VIII; ch. X, pp. 181, 184", url: "https://www.ibiblio.org/hyperwar/USA/USA-E-Riviera/" },
    { title: "Western Front (World War II); Operation Astonia; Operation Wellhit; Operation Undergo; Liberation of Antwerp; Dutch famine of 1944–45; Oradour-sur-Glane massacre; Malmedy massacre; Natzweiler-Struthof; Ohrdruf concentration camp; Buchenwald concentration camp; Bergen-Belsen concentration camp; Adlerhorst; Château de La Roche-Guyon; Vistula–Oder offensive; Führerbunker", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Western_Front_(World_War_II)" },
  ],
  summary:
    "The war in north-west Europe from the Allied landings in Normandy on 6 June 1944 to Germany's surrender: the battle for Normandy and the breakout, the landings in southern France, the pursuit to the German border, the autumn's battles and the German Ardennes offensive, the crossing of the Rhine and the conquest of western Germany.",
  outcome:
    "Allied victory. Germany surrendered unconditionally at Reims on 7 May 1945, in force at 11.01 p.m. on 8 May; the Western Allies met the Red Army on the Elbe on 25 April.",
  aftermath: "Germany was occupied and divided into four zones; the Allied Control Council took over its government in June 1945.",
  civilians:
    "Civilians across France, the Low Countries and Germany were killed by the bombing and the fighting, among them about 2,000 in Le Havre in September 1944; in the western Netherlands some 20,000 died in the famine of the winter of 1944–45. German troops killed civilians and prisoners: a company of the SS division Das Reich killed 642 people at Oradour-sur-Glane on 10 June 1944, and Kampfgruppe Peiper shot 84 American prisoners at the Baugnez crossroads near Malmedy on 17 December. The advancing armies found the camps: Natzweiler-Struthof in Alsace, already emptied by the SS, on 23 November 1944; Ohrdruf on 4 April 1945, Buchenwald on 11 April and Bergen-Belsen on 15 April, where thousands lay dead or dying — at Belsen more than 13,000 unburied dead and some 60,000 prisoners, most of them sick and starving. The map marks Le Havre and the Hunger Winter; the camps and the massacres are not drawn.",
  phases: [
    { date: "1944-06-06", title: "D-Day", text: "American, British and Canadian troops land on five beaches in Normandy, with airborne troops on their flanks; the German defenders hold them to a narrow strip on the first day." },
    { date: "1944-07-25", title: "The breakout", text: "After seven weeks of fighting in the hedgerows and round Caen, the Americans break out west of St-Lô. The Germans are trapped near Falaise in August; on 15 August a second Allied force lands on the Riviera, and Paris is freed on the 25th." },
    { date: "1944-08-25", title: "The pursuit", text: "The Allies cross the Seine and race north and east: Brussels on 3 September, Antwerp on the 4th; the Riviera armies drive up the Rhône to Lyon. German garrisons hold out in the Breton and Atlantic ports." },
    { date: "1944-09-15", title: "The German border", text: "The two invasions have joined, and SHAEF commands from the North Sea to Switzerland. The airborne attempt to cross the Rhine at Arnhem fails; Aachen falls in October, and the Scheldt is cleared to open Antwerp in November." },
    { date: "1944-12-16", title: "The Ardennes", text: "Germany's last great offensive in the west strikes the thin American line in the Ardennes; it is halted short of the Meuse and the ground retaken by late January. Germany also attacks in northern Alsace." },
    { date: "1945-03-25", title: "Across the Rhine", text: "After clearing the Rhineland, the Allies cross the Rhine at Remagen, Oppenheim, Rees and Wesel; they encircle the Ruhr on 1 April and drive to the Elbe, meeting the Red Army on 25 April." },
    { date: "1945-05-08", title: "Victory in Europe", text: "German forces in the north-west surrender to Montgomery on 4 May; the general surrender is signed at Reims on the 7th and takes effect at 11.01 p.m. on the 8th. The last German ground in the west is in Bohemia and Austria; the Channel Islands and the Atlantic ports surrender in the days after." },
  ],
  data,
};

export default scene;
