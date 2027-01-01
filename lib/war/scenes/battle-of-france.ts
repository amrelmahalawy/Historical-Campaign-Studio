/*
  The Battle of France, 10 May – 25 June 1940 (spec §11, "Operational"):
  Fall Gelb through the Low Countries and the Ardennes, the corridor to the
  Channel, Dunkirk, Fall Rot across the Somme and the Aisne, Italy's entry
  on 10 June and the armistice.

  The fronts are sketches, by hand at about 10–20 km, from the places and
  dates in the text of Ellis's official history (the BEF's part, in the
  north; his maps were not consulted) and, for June, from the general
  accounts; all are approximate, as each phase's source says. Switzerland, Spain and Italy
  before 10 June were neutral and are not shaded; Britain is not shaded.
  The Channel and the North Sea are not ground (the fills are clipped to
  the land). The Reich east of about 10°E (Austria included) and Italy
  east of about 10°E are run to the map's edges by hand, without a map,
  approximate; the map opens on a view that keeps those edges off the
  stage.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import { WESTERN_LAND } from "./geo/western-europe";
import { AT_SOUTH, DE_BE, DE_CH, DE_NL, FR_BE, FR_CH, FR_DE, FR_IT, FR_LU, PYRENEES_BISCAY, WF_RIVERS, cities, labels, rev, ring } from "./geo/g-western-front";

const ELLIS = "Ellis, The War in France and Flanders 1939–1940 (HMSO 1953)";
const ELLIS_URL = "https://www.ibiblio.org/hyperwar/UN/UK/UK-NWE-Flanders/";
const WP_BOF = "Wikipedia, 'Battle of France' (web)";
/** Every phase: the ground beyond the sources, run to the map's edges by hand. */
const EDGES = "the Reich east of about 10°E (and, from 10 June, Italy) is run to the map's edges by hand, without a map, approximate; Britain is not shaded";
const GQG_WP = "Wikipedia, 'Grand Quartier Général (1939–1940)', citing Garçon, Revue historique des armées 248 (2007), and Chapman, Why France Collapsed (1968), app. A";

/* ------------------------------------------------------------- pieces */

/** Belgium–Luxembourg, Longwy to Ouren. */
const BE_LU: LonLat[] = [[5.8, 49.54], [5.85, 49.7], [5.75, 49.85], [5.95, 50.0], [6.03, 50.17], [6.13, 50.13]];
/** The Reich's border with Italy (Austria's southern border), from the map's east edge (13°E) west to the Swiss border at Reschen. */
const AT_IT: LonLat[] = AT_SOUTH.slice(0, AT_SOUTH.findIndex((p) => p[0] === 13.0) + 1);
/** Germany's outer edge: the map's top edge (54°N) to its east edge (13°E), down to Austria's border with Italy, then west along it and Switzerland's to Basel. The Reich east of about 10°E is drawn by hand, without a map, approximate. */
const NORTH_EAST: LonLat[] = [[6.6, 54.0], [13.0, 54.0], ...rev(AT_IT), ...rev(DE_CH).slice(1)];
/** Off the Dutch coast, the Scheldt to the Frisian islands. */
const DUTCH_SEA: LonLat[] = [[4.0, 52.2], [4.4, 53.3], [6.5, 53.8]];
/** Off the Ems: the Dutch–German border's end at sea. */
const EMS: LonLat[] = [[6.5, 53.8], [6.95, 53.4], [7.2, 53.25]];
/** Mid-Channel, Ushant to the Strait of Dover (the Channel is no one's ground). */
const CHANNEL_WEST: LonLat[] = [[-5.0, 49.4], [-2.5, 49.95], [-1.0, 50.05]];
/** The French Mediterranean coast at sea, Menton round Corsica's north to the Pyrenees, then Biscay and the west edge. */
const SOUTH_WEST: LonLat[] = [[7.53, 43.78], [7.5, 43.5], [9.8, 43.3], [9.8, 42.5], ...PYRENEES_BISCAY, [-5.0, 47.6]];
/** Italy (from 10 June): its border with the Reich from the map's east edge (13°E) to Reschen, Switzerland's to France's, France's to the Ligurian Sea, then out to sea east of Corsica and round the map's bottom and east edges (Italy east of about 10°E drawn by hand, without a map, approximate). */
const ITALY: LonLat[] = [...rev(AT_IT), [10.47, 46.62], [10.15, 46.42], [10.0, 46.35], [9.3, 46.5], [9.03, 45.83], [8.7, 46.1], [8.45, 46.45], [8.1, 46.25], [7.85, 45.92], ...FR_IT, [7.6, 43.6], [9.85, 43.35], [9.85, 42.5], [13.0, 42.5]];

/* ------------------------------------------------------------- fronts */

// 15 May: the Dyle line (Antwerp–Louvain–Wavre–Namur) and the Meuse, broken at Dinant and Sedan (a sketch from Ellis, ch. III; the bridgeheads approximate).
const F15: LonLat[] = [[3.6, 51.85], [4.1, 51.7], [4.3, 51.55], [4.4, 51.4], [4.5, 51.28], [4.57, 51.13], [4.6, 50.95], [4.7, 50.88], [4.61, 50.72], [4.7, 50.56], [4.87, 50.47], [4.75, 50.3], [4.55, 50.2], [4.6, 50.05], [4.7, 49.9], [4.55, 49.75], [4.6, 49.62], [4.85, 49.58], [5.05, 49.6], [5.4, 49.62]];
// 24 May to 5 June: the Somme and the Aisne (the German bridgeheads at Abbeville, Amiens and Péronne), to the Meuse and Longwy (a sketch; approximate east of Péronne).
const SOMME_AISNE: LonLat[] = [[1.45, 50.2], [1.62, 50.15], [1.75, 50.08], [1.9, 50.06], [2.1, 49.97], [2.25, 49.84], [2.4, 49.85], [2.6, 49.88], [2.93, 49.9], [3.07, 49.75], [3.36, 49.66], [3.6, 49.5], [4.0, 49.45], [4.36, 49.5], [4.7, 49.47], [4.92, 49.55], [5.15, 49.57], [5.4, 49.62]];
// 24 May: the northern pocket, Gravelines along the canal line by St-Omer, Aire and Béthune, round Douai and Valenciennes, up the Escaut and the Lys to the coast at Knokke (a sketch from Ellis, ch. VIII; approximate in Belgium).
const POCKET_24: LonLat[] = [[2.12, 51.0], [2.22, 50.8], [2.3, 50.72], [2.42, 50.62], [2.64, 50.53], [2.85, 50.5], [3.1, 50.38], [3.4, 50.33], [3.55, 50.38], [3.6, 50.5], [3.45, 50.6], [3.3, 50.75], [3.27, 50.83], [3.5, 50.98], [3.73, 51.05], [3.6, 51.2], [3.45, 51.3], [3.37, 51.36]];
const POCKET_24_SEA: LonLat[] = [[3.3, 51.45], [2.5, 51.25], [2.15, 51.1]];
// The coast held by the Germans on 24 May, with Boulogne and Calais still holding out.
const BOULOGNE: LonLat[] = [[1.5, 50.66], [1.58, 50.67], [1.66, 50.69], [1.68, 50.75], [1.62, 50.8], [1.5, 50.8]];
const CALAIS: LonLat[] = [[1.72, 50.97], [1.77, 50.93], [1.88, 50.9], [1.95, 50.94], [1.95, 51.0]];
const COAST_24: LonLat[] = [[1.45, 50.2], [1.45, 50.6], ...BOULOGNE, [1.55, 50.88], ...CALAIS, [2.12, 51.0]];
// 28 May: the corridor from Dunkirk to Lille, the morning Belgium capitulated (Ellis, p. 218, for the perimeter; approximate inland).
const POCKET_28: LonLat[] = [[2.2, 51.03], [2.3, 50.95], [2.37, 50.9], [2.49, 50.8], [2.6, 50.72], [2.75, 50.65], [2.95, 50.58], [3.15, 50.55], [3.22, 50.62], [3.12, 50.72], [2.98, 50.78], [2.88, 50.85], [2.8, 50.97], [2.75, 51.13]];
const POCKET_28_SEA: LonLat[] = [[2.78, 51.25], [2.2, 51.12]];
const COAST_28: LonLat[] = [[1.45, 50.2], [1.45, 50.6], [1.5, 50.85], [1.8, 51.02], [2.1, 51.06], [2.2, 51.03]];
const COAST_ALL: LonLat[] = [[1.45, 50.2], [1.45, 50.6], [1.5, 50.85], [1.8, 51.02], [2.3, 51.15], [3.0, 51.35], [3.5, 51.6]];
// 14 June: Paris taken; the Germans across the lower Seine, at Évreux, Dreux, Étampes, Troyes and Saint-Dizier, and at Verdun's door (approximate).
const F14: LonLat[] = [[-0.1, 49.45], [-0.1, 49.3], [0.2, 49.15], [0.6, 49.0], [1.15, 48.95], [1.4, 48.75], [1.8, 48.55], [2.15, 48.43], [2.6, 48.3], [3.2, 48.2], [3.8, 48.25], [4.1, 48.3], [4.6, 48.4], [4.95, 48.6], [5.15, 48.9], [5.35, 49.1], [5.5, 49.35], [5.65, 49.48], [5.8, 49.54]];
// 25 June: where the German armies stood when the armistices came into force — Royan, Angoulême, south of Vichy and Clermont, Saint-Étienne, Lyon, Voreppe, Chambéry, Geneva (approximate; the demarcation line agreed on 22 June ran further north and west).
const F25: LonLat[] = [[-1.4, 45.6], [-1.03, 45.62], [-0.6, 45.72], [0.16, 45.65], [0.8, 45.9], [1.5, 46.2], [2.3, 46.3], [2.8, 45.85], [3.15, 45.7], [3.6, 45.55], [4.39, 45.43], [4.85, 45.6], [5.3, 45.45], [5.63, 45.29], [5.92, 45.57], [6.0, 45.9], [6.15, 46.15]];

/* --------------------------------------------------------------- rings */

const FR_BE_EAST = FR_BE.slice(FR_BE.findIndex((p) => p[0] === 5.4));
/** The Allied ground from a front that ends at Longwy, round France's borders and coasts back to the front's start in the Channel or North Sea. */
const alliesFrom = (front: LonLat[], sea: LonLat[]) => ring(front, FR_LU, FR_DE, FR_CH, FR_IT, SOUTH_WEST, CHANNEL_WEST, sea);
const germanyTo = (front: LonLat[], sea: LonLat[]) => ring(sea, DUTCH_SEA, NORTH_EAST, rev(FR_DE), rev(FR_LU), rev(front));

// 10 May: the borders at dawn; Luxembourg overrun that day.
const ALLIES_10 = ring(CHANNEL_WEST, [[0.5, 50.3], [1.3, 50.75], [1.45, 50.95], [1.7, 51.05], [2.3, 51.25], [3.3, 51.6]], DUTCH_SEA, EMS, rev(DE_NL), rev(DE_BE), rev(BE_LU), FR_LU, FR_DE, FR_CH, FR_IT, SOUTH_WEST);
const GERMANY_10 = ring(rev(EMS), NORTH_EAST, rev(FR_DE), rev(FR_LU), BE_LU, DE_BE, DE_NL);

const ALLIES_15 = alliesFrom([...F15, ...FR_BE_EAST], [[0.5, 50.3], [1.3, 50.75], [1.45, 50.95], [1.7, 51.05], [2.3, 51.25], [3.3, 51.6]]);
const GERMANY_15 = germanyTo([...F15, ...FR_BE_EAST], [[3.6, 51.85]]);

const ALLIES_SOMME = alliesFrom([...SOMME_AISNE, ...FR_BE_EAST], [[0.5, 50.3]]);
const GERMANY_24 = germanyTo([...SOMME_AISNE, ...FR_BE_EAST], [...COAST_24, ...POCKET_24, [3.5, 51.45]]);
const GERMANY_28 = germanyTo([...SOMME_AISNE, ...FR_BE_EAST], [...COAST_28, ...POCKET_28, [2.9, 51.3], [3.5, 51.6]]);
const GERMANY_05 = germanyTo([...SOMME_AISNE, ...FR_BE_EAST], COAST_ALL);

const ALLIES_14 = alliesFrom(F14, []);
const GERMANY_14 = germanyTo(F14, [[0.5, 50.3], [1.3, 50.75], [1.45, 50.95], [1.7, 51.05], [2.3, 51.25], [3.3, 51.6]]);

const ALLIES_25 = ring(F25, FR_CH.slice(FR_CH.findIndex((p) => p[0] === 6.15)), FR_IT.slice(1), SOUTH_WEST.slice(1, SOUTH_WEST.findIndex((p) => p[0] === -2.0) + 1));
const GERMANY_25 = ring(F25.slice(0, 1), [[-2.6, 46.5], [-3.5, 47.3], [-5.0, 47.6]], CHANNEL_WEST, [[0.5, 50.3], [1.3, 50.75], [1.45, 50.95], [1.7, 51.05], [2.3, 51.25], [3.3, 51.6]], DUTCH_SEA, NORTH_EAST, FR_CH.slice(0, FR_CH.findIndex((p) => p[0] === 6.15)), rev(F25));

/* --------------------------------------------------------------- scene */

const data: OperationalData = {
  bbox: { lon0: -5, lon1: 13, lat0: 42.5, lat1: 54 },
  // The view keeps the map's north, south and east edges (where the German and Italian ground is cut) outside the stage on a phone and a wide screen.
  view: { lon0: -5, lon1: 10, lat0: 45.55, lat1: 51.05 },
  land: WESTERN_LAND,
  rivers: WF_RIVERS,
  labels: labels("channel", "north", "biscay", "med", "england", "france", "belgium", "netherlands", "germany", "switzerland", "italy", "spain", "ardennes", "flanders"),
  cities: cities("London", "Paris", "Brussels", "Amsterdam", "Luxembourg", "Bern", "Rotterdam", "Antwerp", "Lille", "Dunkirk", "Calais", "Arras", "Amiens", "Abbeville", "Sedan", "Liège", "Metz", "Strasbourg", "Reims", "Rouen", "Le Havre", "Cherbourg", "Orléans", "Tours", "Dijon", "Lyon", "Marseille", "Bordeaux", "Toulouse", "Vichy", "Limoges", "Cologne"),
  phases: [
    {
      date: "1940-05-10",
      source: `the 1939 borders, traced by hand at about 10 km; ${ELLIS}, ch. III (pp. 35–58); ${EDGES}`,
      front: { allies: [ALLIES_10], germany: [GERMANY_10] },
      moves: [
        { force: "germany", formation: "Army Group B into the Netherlands and northern Belgium", path: [[6.6, 51.75], [5.8, 51.7], [5.0, 51.68]] },
        { force: "germany", formation: "Army Group A's panzers through the Ardennes", path: [[6.5, 50.0], [5.8, 49.9], [5.2, 49.8]] },
        { force: "allies", formation: "Plan D: the BEF and the French First Army to the Dyle", path: [[3.15, 50.55], [3.9, 50.72], [4.55, 50.8]] },
        { force: "allies", formation: "French Seventh Army towards Breda", path: [[2.6, 50.95], [3.7, 51.2], [4.6, 51.5]] },
      ],
      battles: [
        { name: "Fort Eben-Emael", at: [5.68, 50.8], date: "1940-05-10", to: "1940-05-11" },
        { name: "The Grebbe line", at: [5.6, 51.95], date: "1940-05-11", to: "1940-05-13" },
        { name: "The Dutch capitulation", kind: "surrender", at: [4.3, 52.08], date: "1940-05-14", text: "The Dutch commander-in-chief ordered his forces to cease fire on the evening of 14 May, after the bombing of Rotterdam; the troops in Zeeland fought on for some days.", source: `${ELLIS}, ch. III` },
      ],
    },
    {
      date: "1940-05-15",
      source: `${ELLIS}, ch. III (the Dyle line; the Dutch cease-fire of 14 May; the Germans across the Meuse at Sedan and Dinant on 13 May); the line as on the morning of 15 May, before the panzers broke out of the Meuse bridgeheads (they were at Montcornet, some 60 km on, by the 16th–17th); a sketch from the places and dates in his text, approximate, the bridgeheads especially; ${EDGES}`,
      front: { allies: [ALLIES_15], germany: [GERMANY_15] },
      moves: [
        { force: "germany", formation: "Panzer Group Kleist and Hoth's panzer corps west from the Meuse", path: [[4.8, 49.75], [3.9, 49.85], [2.9, 49.95], [1.95, 50.15]] },
        { force: "germany", formation: "Sixth Army against the Dyle line", path: [[5.4, 50.8], [4.85, 50.78]] },
      ],
      battles: [
        { name: "Hannut", at: [5.08, 50.67], date: "1940-05-12", to: "1940-05-13" },
        { name: "Gembloux", at: [4.7, 50.56], date: "1940-05-14", to: "1940-05-15" },
        { name: "Sedan", at: [4.95, 49.7], date: "1940-05-12", to: "1940-05-15" },
        { name: "Dinant", at: [4.91, 50.26], date: "1940-05-13", to: "1940-05-15" },
        { name: "Montcornet", at: [3.98, 49.69], date: "1940-05-17" },
        { name: "Arras counter-attack", at: [2.78, 50.29], date: "1940-05-21" },
      ],
    },
    {
      date: "1940-05-24",
      source: `${ELLIS}, ch. V (2nd Panzer Division at Abbeville on 20 May, p. 80; the coast reached that day, p. 85) and ch. VIII (the Germans at the canal line by St-Omer on 22–23 May); the line is a sketch from the places in his text, approximate, the pocket's line in Belgium and the Somme–Aisne line east of Péronne especially; ${EDGES}`,
      front: { allies: [ALLIES_SOMME, ring(POCKET_24, POCKET_24_SEA), BOULOGNE, CALAIS], germany: [GERMANY_24] },
      moves: [{ force: "germany", formation: "Army Group B against the Lys and the Escaut", path: [[4.0, 50.9], [3.55, 50.9]] }],
      battles: [
        { name: "Boulogne", at: [1.6, 50.73], date: "1940-05-22", to: "1940-05-25" },
        { name: "Calais", at: [1.85, 50.95], date: "1940-05-22", to: "1940-05-26" },
        { name: "The Lys", at: [3.27, 50.83], date: "1940-05-24", to: "1940-05-28" },
        { name: "Dunkirk", at: [2.37, 51.03], date: "1940-05-26", to: "1940-06-04", ref: "dunkirk" },
      ],
    },
    {
      date: "1940-05-28",
      source: `${ELLIS}, ch. XIV (Gort's HQ at La Panne on the 28th and the perimeter from Bergues to Nieuport on the 29th, p. 218); the corridor's line inland is a sketch, approximate; the Belgian capitulation from ${WP_BOF}; ${EDGES}`,
      front: { allies: [ALLIES_SOMME, ring(POCKET_28, POCKET_28_SEA)], germany: [GERMANY_28] },
      moves: [{ force: "allies", formation: "The BEF and the French First Army back to the Dunkirk perimeter", path: [[3.0, 50.68], [2.7, 50.85], [2.55, 51.0]] }],
      battles: [
        { name: "Dunkirk", at: [2.37, 51.03], date: "1940-05-26", to: "1940-06-04", ref: "dunkirk" },
        { name: "Lille", at: [3.06, 50.63], date: "1940-05-28", to: "1940-05-31" },
        { name: "The Belgian capitulation", kind: "surrender", at: [3.22, 51.21], date: "1940-05-28", text: "King Leopold III's army, pressed back to the Lys and the coast, laid down its arms at 4 a.m. on 28 May.", source: WP_BOF },
      ],
    },
    {
      date: "1940-06-05",
      source: `the Somme–Aisne ('Weygand') line, drawn as on 24 May (Ellis, ch. V and VIII), after Wikipedia, 'Fall Rot' (web); approximate; ${EDGES}`,
      front: { allies: [ALLIES_SOMME], germany: [GERMANY_05] },
      moves: [
        { force: "germany", formation: "Army Group B across the Somme (Fall Rot)", path: [[1.9, 50.0], [1.45, 49.6], [1.1, 49.55]] },
        { force: "germany", formation: "Army Group A across the Aisne (from 9 June)", path: [[4.3, 49.55], [4.4, 49.1], [4.55, 48.75]] },
      ],
      battles: [
        { name: "The Somme", at: [2.3, 49.92], date: "1940-06-05", to: "1940-06-07" },
        { name: "The Aisne", at: [4.1, 49.42], date: "1940-06-09", to: "1940-06-11" },
        { name: "St-Valery-en-Caux", at: [0.73, 49.87], date: "1940-06-10", to: "1940-06-12" },
      ],
    },
    {
      date: "1940-06-14",
      source: `the Germans in Paris on 14 June; their front that day a sketch from the places and dates in Wikipedia, 'Fall Rot' (web), approximate throughout; ${EDGES}`,
      front: { allies: [ALLIES_14], germany: [GERMANY_14, ITALY] },
      moves: [
        { force: "germany", formation: "Guderian's panzer group to the Swiss border (Pontarlier, 17 June)", path: [[4.95, 48.4], [5.3, 47.8], [6.0, 47.3], [6.35, 46.95]] },
        { force: "germany", formation: "Army Group B to the Loire", path: [[1.3, 48.6], [1.0, 48.1], [0.75, 47.55]] },
      ],
      battles: [
        { name: "Paris entered", kind: "occupation", at: [2.35, 48.86], date: "1940-06-14", text: "Paris had been declared an open city; German troops entered it unopposed on the morning of 14 June.", source: WP_BOF },
        { name: "The Maginot Line (Operation Tiger)", at: [7.0, 49.1], date: "1940-06-14", to: "1940-06-15" },
        { name: "Saumur", at: [-0.08, 47.26], date: "1940-06-19", to: "1940-06-20" },
        { name: "The Alps", at: [6.9, 45.0], date: "1940-06-20", to: "1940-06-24" },
      ],
    },
    {
      date: "1940-06-25",
      source: `the German forward positions at the armistice (in force 0.35 a.m. on 25 June), a sketch from the places named in Wikipedia, 'Fall Rot' and 'Armistice of 22 June 1940' (web), approximate throughout; ${EDGES}`,
      front: { allies: [ALLIES_25], germany: [GERMANY_25, ITALY] },
      moves: [],
      battles: [
        { name: "Armistice at Compiègne", kind: "surrender", at: [2.906, 49.427], date: "1940-06-22", text: "France signed the armistice with Germany on 22 June in the forest of Compiègne, in the railway carriage where Germany had signed the armistice of 1918; it came into force at 0.35 a.m. on 25 June, after the armistice with Italy.", source: "Wikipedia, 'Armistice of 22 June 1940' (web)" },
      ],
    },
  ],
  hqs: [
    { force: "germany", unit: "Führer HQ", name: "Führer headquarters 'Felsennest', near Bad Münstereifel", label: "Felsennest", at: [6.769, 50.546], from: "1940-05-10", to: "1940-06-05", source: "Wikipedia, 'Felsennest' (Hitler there from 10 May; he moved on to Brûly-de-Pesche on 6 June)" },
    { force: "germany", unit: "Führer HQ", name: "Führer headquarters 'Wolfsschlucht', Brûly-de-Pesche", label: "Wolfsschlucht", at: [4.46, 49.99], from: "1940-06-06", to: "1940-06-25", source: "Wikipedia, 'Wolfsschlucht' (in use from 6 June; the day Hitler left, 24–28 June, differs between sources; shown to 25 June; position approximate)" },
    { force: "germany", name: "Army Group A HQ (Rundstedt), Charleville", label: "HG A", at: [4.72, 49.77], from: "1940-05-24", to: "1940-05-24", source: "historynet.com, 'Decisions: Hitler's Halt Order' (Hitler at Rundstedt's headquarters at Charleville on 24 May, where the halt order was confirmed); the days before and after are not given" },
    { force: "allies", kind: "command_post", unit: "Gamelin", name: "General Gamelin's command post, Château de Vincennes", label: "Vincennes", at: [2.435, 48.843], from: "1940-05-10", to: "1940-05-19", source: `${GQG_WP} (Gamelin at Vincennes until he was dismissed on 19 May)` },
    { force: "allies", unit: "GQG", name: "GQG, Château de Montry", label: "Montry", at: [2.83, 48.885], from: "1940-05-10", to: "1940-06-08", source: `${GQG_WP} (at Montry from 18 January to 8–9 June)` },
    { force: "allies", unit: "GQG", name: "GQG, Briare", label: "Briare", at: [2.74, 47.64], from: "1940-06-09", to: "1940-06-14", source: `${GQG_WP} (at Briare from 9 June)` },
    { force: "allies", unit: "GQG", name: "GQG, Vichy", label: "GQG", at: [3.43, 46.13], from: "1940-06-15", to: "1940-06-16", source: `${GQG_WP} (at Vichy on 15 June)` },
    { force: "allies", unit: "GQG", name: "GQG, Ussel", label: "GQG", at: [2.31, 45.55], from: "1940-06-17", to: "1940-06-18", source: `${GQG_WP} (at Ussel on 17 June)` },
    { force: "allies", unit: "GQG", name: "GQG, La Bourboule", label: "GQG", at: [2.74, 45.59], from: "1940-06-19", to: "1940-06-19", source: `${GQG_WP} (at La Bourboule on 19 June)` },
    { force: "allies", unit: "GQG", name: "GQG, Montauban", label: "GQG", at: [1.35, 44.02], from: "1940-06-20", to: "1940-06-30", source: `${GQG_WP} (at Montauban from 20 June; to Clermont-Ferrand at the end of the month, disbanded 1 July)` },
    { force: "allies", unit: "Georges", name: "North-East Front HQ (General Georges), Château des Bondons, La Ferté-sous-Jouarre", label: "Georges (inferred end)", at: [3.13, 48.95], from: "1940-05-10", to: "1940-06-08", source: `${GQG_WP} (Georges's staff at La Ferté-sous-Jouarre; the day it left is not given: the end date, when GQG left Montry, is inferred, not sourced)` },
    { force: "allies", unit: "BEF GHQ", name: "BEF General Headquarters, Arras", label: "BEF GHQ", at: [2.78, 50.29], from: "1940-05-10", to: "1940-05-15", source: `${ELLIS}, ch. III (GHQ at Arras; the day it left is not in the pages read, shown to 15 May; position approximate)` },
    { force: "allies", kind: "command_post", unit: "Gort", name: "Lord Gort's command post, Wahagnies", label: "Gort", at: [3.04, 50.49], from: "1940-05-10", to: "1940-05-14", source: `${ELLIS}, ch. III (the command post to open at Wahagnies at 1 p.m. on 10 May)` },
    { force: "allies", kind: "command_post", unit: "Gort", name: "Lord Gort's command post, Lennick St Quentin", label: "Gort", at: [4.17, 50.82], from: "1940-05-15", to: "1940-05-16", source: `${ELLIS}, ch. III (at Lennick St Quentin by 15 May; the day it moved back is not given)` },
    { force: "allies", kind: "command_post", unit: "Gort", name: "Lord Gort's headquarters, La Panne", label: "Gort", at: [2.59, 51.1], from: "1940-05-28", to: "1940-05-31", source: `${ELLIS}, p. 218 (GHQ arrived at La Panne on the afternoon of 28 May; Gort left for England on the night of 31 May)` },
  ],
  bases: [],
  civilians: [
    { kind: "bombed", name: "Rotterdam", at: [4.48, 51.92], date: "1940-05-14", text: "German bombers struck the centre of Rotterdam on 14 May while its surrender was being negotiated: nearly 900 people were killed and some 85,000 left homeless. The Netherlands capitulated that evening.", source: `Wikipedia, 'Rotterdam Blitz' (web); ${ELLIS}, ch. III (the Dutch cease-fire of 14 May)` },
    { kind: "refugees", name: "Refugees from Belgium and the north", at: [[4.35, 50.85], [3.06, 50.63], [2.78, 50.29], [2.3, 49.89]], date: "1940-05-15", to: "1940-05-20", text: "From 15 May the roads of Belgium and northern France filled with civilians fleeing west and south, among the armies and in their way. The route is schematic.", source: `${ELLIS}, ch. III (refugees on the roads from 15 May)` },
    { kind: "refugees", name: "The exodus from Paris", at: [[2.35, 48.86], [2.16, 48.43], [1.91, 47.9], [2.07, 47.22], [1.69, 46.81], [1.26, 45.83]], date: "1940-06-10", to: "1940-06-14", text: "As the Germans neared Paris, most of its people and millions of others in northern France took to the roads south: between six and ten million people fled their homes in May and June 1940, in what the French call the exode. The route is schematic.", source: `Wikipedia, 'Exode de 1940' (6–10 million, as cited there from Vidalenc, L'Exode de mai–juin 1940, 1957; web)` },
  ],
};

const scene: Scene = {
  id: "battle-of-france",
  kind: "operational",
  forces: recordById("battle-of-france")!.forces,
  sources: [
    { title: "The War in France and Flanders 1939–1940", author: "L. F. Ellis", year: 1953, kind: "official", page: "ch. III (pp. 35–58: GHQ, Gort's command posts, the Dyle, the Meuse, the Dutch cease-fire, refugees), ch. V (Abbeville, p. 80; the coast, p. 85), ch. VIII (the canal line), ch. XIV (La Panne and the perimeter, p. 218)", url: ELLIS_URL },
    { title: "Battle of France; Grand Quartier Général (1939–1940); Felsennest; Wolfsschlucht; Rotterdam Blitz; Exode de 1940; Fall Rot; Armistice of 22 June 1940", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Battle_of_France" },
    { title: "Decisions: Hitler's Halt Order", author: "HistoryNet", kind: "web", url: "https://www.historynet.com/decisions-hitlers-halt-order/" },
  ],
  summary:
    "Germany's invasion of the Netherlands, Belgium, Luxembourg and France on 10 May 1940. While the Allies' best armies moved into Belgium to meet the attack there, German armour crossed the Ardennes and the Meuse at Sedan and Dinant and drove to the Channel, cutting off the armies in the north; after Dunkirk, a second offensive across the Somme and the Aisne broke the French army.",
  outcome:
    "German victory. The Netherlands capitulated on 14 May and Belgium on 28 May; some 338,000 Allied troops were taken off from Dunkirk by 4 June. Italy declared war on 10 June; Paris fell on 14 June, and France signed armistices with Germany on 22 June and Italy on 24 June, in force from 25 June.",
  aftermath:
    "Germany occupied northern and western France; the Vichy regime governed the south. Britain fought on alone, and de Gaulle's Free French from London.",
  civilians:
    "Civilians were caught in the fighting from the first day: Rotterdam's centre was bombed on 14 May, and between six and ten million people in Belgium and France fled their homes in May and June (the exode). The map shows the bombing of Rotterdam and the main roads of flight, schematically.",
  phases: [
    { date: "1940-05-10", title: "Fall Gelb", text: "German airborne troops land in the Netherlands and seize Fort Eben-Emael; the Allied armies on the French border move forward into Belgium to the Dyle under Plan D, while the German panzers enter the Ardennes." },
    { date: "1940-05-15", title: "Across the Meuse", text: "The Netherlands has surrendered. The Germans are across the Meuse at Dinant and Sedan and break out west; the Allies in Belgium, holding on the Dyle, are ordered back to the Escaut from the 16th. The panzers reach the sea at Abbeville on the 20th; a British counter-attack at Arras on the 21st is stopped." },
    { date: "1940-05-24", title: "Cut off", text: "The armies in the north — the BEF, the French First Army and the Belgians — are cut off in a pocket around Lille and the Flanders coast; Boulogne and Calais hold out. The panzers halt on the canal line by order on the 24th." },
    { date: "1940-05-28", title: "Dunkirk", text: "Belgium capitulates at 4 a.m. on the 28th. The BEF and part of the French First Army fall back into the Dunkirk perimeter while the rest of the French First Army is cut off round Lille; Operation Dynamo takes troops off the beaches and the harbour from the 26th to 4 June." },
    { date: "1940-06-05", title: "Fall Rot", text: "The Germans attack across the Somme on 5 June and the Aisne on the 9th. The 51st Highland Division is cut off on the coast and surrenders at St-Valery-en-Caux on the 12th." },
    { date: "1940-06-14", title: "Paris falls", text: "Italy has declared war on the 10th. The Germans enter Paris, declared an open city, on the 14th; the French government has left for Bordeaux. Guderian's panzers drive to the Swiss border, trapping the armies of the Maginot Line." },
    { date: "1940-06-25", title: "The armistice", text: "France signed the armistice with Germany at Compiègne on 22 June and with Italy on the 24th; fighting stops at 0.35 a.m. on the 25th. The map shows where the German armies stood; under the armistice they withdrew to the demarcation line in July." },
  ],
  data,
};

export default scene;
