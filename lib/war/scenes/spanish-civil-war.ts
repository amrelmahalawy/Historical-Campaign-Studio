/*
  The Spanish Civil War, 17 July 1936 – 1 April 1939 (spec §11,
  "Operational"; plan Task 8e): the zones held by the Republic and the
  Nationalists at nine dated phases, the operations that opened them, the
  battles, the two sides' supreme headquarters, and the civilians.

  Fronts are drawn by hand through the places that Wikipedia's articles on
  the war and its campaigns date for each phase; no published or staff map
  was opened for them. They are generalised to some 20–40 km; Spain's coasts
  and borders are Natural Earth's (see geo/spanish-civil-war.ts). Spanish
  Morocco, Nationalist from the first day, lies mostly south of the map: the
  sliver of it the map shows is shaded Nationalist in every phase. The
  Canary Islands are off the map.

  Franco's headquarters are placed by the German Foreign Office's papers
  (DGFP, Series D, vol. III: Cáceres in September 1936, Salamanca from 6
  October 1936, Burgos by October 1937), with the day of the move to Burgos
  from es.wikipedia; the Republican government's seats are web-only. Pockets (Oviedo and Granada in
  July 1936) are rings of their own, held by one side and a hole in the
  other's ground.

  Moves never end on a civilian marker of the same phase: the arrow on
  Madrid in November 1936 stops some 25 km short of the city.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import * as G from "./geo/spanish-civil-war";

const WIKI = "Wikipedia, 'Spanish Civil War'";
const DGFP = "Documents on German Foreign Policy 1918–1945, Series D, vol. III: Germany and the Spanish Civil War (1950)";
const DRAWN = `Drawn by hand through the places ${WIKI} and its articles on the campaigns date for this phase; no published or staff map was opened: approximate, about 20–40 km. Spanish Morocco's sliver of coast Nationalist throughout`;

const RETIRADA: LonLat[] = [[2.17, 41.39], [2.4, 41.6], [2.82, 41.98], [2.96, 42.27], [2.86, 42.46]];
const MALAGA_ROAD: LonLat[] = [[-4.42, 36.72], [-3.9, 36.75], [-3.52, 36.74], [-2.9, 36.75], [-2.47, 36.84]];

const data: OperationalData = {
  bbox: { lon0: -10, lon1: 4.5, lat0: 35.5, lat1: 44 },
  land: G.SPAIN_LAND,
  rivers: [],
  labels: [
    { text: "Bay of Biscay", at: [-4.5, 43.85], kind: "sea" },
    { text: "Atlantic Ocean", at: [-9.75, 41.0], kind: "sea" },
    { text: "Mediterranean Sea", at: [2.6, 38.4], kind: "sea" },
    { text: "FRANCE", at: [1.2, 43.6], kind: "country" },
    { text: "PORTUGAL", at: [-8.1, 39.9], kind: "country" },
  ],
  cities: [
    { name: "Madrid", at: [-3.7, 40.42], capital: true },
    { name: "Barcelona", at: [2.17, 41.39] },
    { name: "Valencia", at: [-0.38, 39.47] },
    { name: "Seville", at: [-5.98, 37.39] },
    { name: "Zaragoza", at: [-0.88, 41.65] },
    { name: "Bilbao", at: [-2.93, 43.26] },
    { name: "Málaga", at: [-4.42, 36.72] },
    { name: "Salamanca", at: [-5.66, 40.97] },
    { name: "Burgos", at: [-3.7, 42.34] },
    { name: "Oviedo", at: [-5.85, 43.36] },
    { name: "Teruel", at: [-1.11, 40.34] },
    { name: "Toledo", at: [-4.02, 39.86] },
    { name: "Badajoz", at: [-6.97, 38.88] },
    { name: "Córdoba", at: [-4.78, 37.88] },
    { name: "Granada", at: [-3.6, 37.18] },
    { name: "Santander", at: [-3.8, 43.46] },
    { name: "Lleida", at: [0.62, 41.62] },
    { name: "Almería", at: [-2.47, 36.84] },
  ],
  phases: [
    {
      date: "1936-07-25",
      source: `${DRAWN}. The zones after the rising of 17–20 July: the Nationalist north and west, the Seville–Cádiz–Córdoba pocket, Granada and Oviedo besieged`,
      front: { nationalists: [...G.NAT_J36, G.MOROCCO_NORTH], republicans: G.REP_J36 },
      moves: [
        { force: "nationalists", formation: "Army of Africa across the Strait to Seville", path: [[-5.37, 35.6], [-5.6, 36.05], [-5.95, 37.35]] },
        { force: "nationalists", formation: "Yagüe's columns, Seville to Badajoz", path: [[-5.98, 37.42], [-6.1, 38.2], [-6.34, 38.92], [-6.9, 38.9]] },
        { force: "nationalists", formation: "Mola's columns to the Guadarrama", path: [[-3.7, 42.3], [-3.9, 41.6], [-4.0, 41.0]] },
      ],
      battles: [
        { name: "Siege of Oviedo", at: [-5.85, 43.36], date: "1936-07-19", to: "1936-10-17" },
        { name: "Alcázar of Toledo", at: [-4.02, 39.86], date: "1936-07-21", to: "1936-09-27" },
        { name: "Badajoz", at: [-6.97, 38.88], date: "1936-08-14" },
        { name: "Irun", at: [-1.79, 43.34], date: "1936-08-19", to: "1936-09-05" },
      ],
    },
    {
      date: "1936-11-07",
      source: `${DRAWN}. The Nationalist zones joined through Extremadura; Gipuzkoa and the Tagus valley taken; the front on Madrid's edge`,
      front: { nationalists: [...G.NAT_N36, G.MOROCCO_NORTH], republicans: G.REP_N36 },
      moves: [{ force: "nationalists", formation: "Army of Africa from Toledo on Madrid", path: [[-4.02, 39.88], [-3.96, 40.08], [-3.9, 40.25]] }],
      battles: [
        { name: "Madrid", at: [-3.73, 40.44], date: "1936-11-08", to: "1936-11-23" },
        { name: "Málaga", at: [-4.42, 36.72], date: "1937-02-03", to: "1937-02-08" },
        { name: "Jarama", at: [-3.5, 40.27], date: "1937-02-06", to: "1937-02-27" },
        { name: "Guadalajara", at: [-2.85, 40.78], date: "1937-03-08", to: "1937-03-23" },
      ],
    },
    {
      date: "1937-03-23",
      source: `${DRAWN}. Málaga taken by the Nationalists; the northern zone from Biscay to Asturias before the Biscay campaign`,
      front: { nationalists: [...G.NAT_M37, G.MOROCCO_NORTH], republicans: G.REP_M37 },
      moves: [{ force: "nationalists", formation: "Army of the North (Mola) on Bilbao", path: [[-2.68, 42.85], [-2.8, 43.05], [-2.98, 43.18]] }],
      battles: [
        { name: "Bilbao", at: [-2.93, 43.26], date: "1937-03-31", to: "1937-06-19" },
        { name: "Brunete", at: [-4.0, 40.4], date: "1937-07-06", to: "1937-07-25" },
        { name: "Santander", at: [-3.8, 43.46], date: "1937-08-14", to: "1937-09-01" },
        { name: "Belchite", at: [-0.75, 41.3], date: "1937-08-24", to: "1937-09-07" },
      ],
    },
    {
      date: "1937-10-21",
      source: `${DRAWN}. The north taken by the Nationalists with Gijón on 21 October`,
      front: { nationalists: [...G.NAT_O37, G.MOROCCO_NORTH], republicans: G.REP_O37 },
      moves: [
        { force: "nationalists", formation: "Aragon offensive to the sea (March–April 1938)", path: [[-0.9, 41.0], [-0.3, 40.8], [0.1, 40.6], [0.45, 40.5]] },
        { force: "nationalists", formation: "Aragon offensive to Lleida", path: [[-0.9, 41.65], [-0.2, 41.6], [0.55, 41.6]] },
      ],
      battles: [
        { name: "Asturias", at: [-5.66, 43.53], date: "1937-09-01", to: "1937-10-21" },
        { name: "Teruel", at: [-1.11, 40.34], date: "1937-12-15", to: "1938-02-22" },
      ],
    },
    {
      date: "1938-04-15",
      source: `${DRAWN}. The Republic cut in two: Catalonia behind the Segre and the Ebro, the centre-south from the coast north of Castellón`,
      front: { nationalists: [...G.NAT_A38, G.MOROCCO_NORTH], republicans: G.REP_A38 },
      moves: [{ force: "nationalists", formation: "Levante offensive on Castellón", path: [[-0.3, 40.4], [-0.15, 40.15], [-0.06, 40.02]] }],
      battles: [
        { name: "Aragon offensive", at: [-0.04, 41.23], date: "1938-03-07", to: "1938-04-19" },
        { name: "Vinaròs", at: [0.47, 40.47], date: "1938-04-15" },
      ],
    },
    {
      date: "1938-07-25",
      source: `${DRAWN}. The Levante front on the XYZ line north of Valencia; the Ebro bridgehead is shown by the crossing arrow, not as ground`,
      front: { nationalists: [...G.NAT_J38, G.MOROCCO_NORTH], republicans: G.REP_J38 },
      moves: [{ force: "republicans", formation: "Army of the Ebro across the river", path: [[0.62, 41.25], [0.52, 41.13], [0.44, 41.06]] }],
      battles: [{ name: "Ebro", at: [0.44, 41.05], date: "1938-07-25", to: "1938-11-16" }],
    },
    {
      date: "1938-12-23",
      source: `${DRAWN}. The front back on the Segre and the Ebro after the battle of the Ebro`,
      front: { nationalists: [...G.NAT_D38, G.MOROCCO_NORTH], republicans: G.REP_D38 },
      moves: [{ force: "nationalists", formation: "Catalonia offensive on Tarragona", path: [[0.7, 41.4], [1.0, 41.25], [1.25, 41.14]] }],
      battles: [{ name: "Catalonia offensive", at: [1.3, 41.55], date: "1938-12-23", to: "1939-02-10" }],
    },
    {
      date: "1939-02-10",
      source: `${DRAWN}. Catalonia and Menorca taken by the Nationalists`,
      front: { nationalists: [...G.NAT_F39, G.MOROCCO_NORTH], republicans: G.REP_F39 },
      moves: [],
      battles: [],
    },
    {
      date: "1939-04-01",
      source: "All of Spain in Nationalist hands (Natural Earth outline)",
      front: { nationalists: [...G.NAT_A39, G.MOROCCO_NORTH] },
      moves: [],
      battles: [],
    },
  ],
  hqs: [
    { force: "nationalists", unit: "Franco's headquarters", kind: "command_post", name: "Franco's headquarters, Palacio de los Golfines, Cáceres", label: "Franco (Cáceres)", at: [-6.371, 39.474], from: "1936-08-26", to: "1936-10-05", source: `${DGFP}, no. 80, pp. 85–86 (a German envoy visits Franco at his headquarters at Cáceres in September 1936) and no. 96, pp. 105–106 (moved to Salamanca on 6 October); the palace and the first day from es.wikipedia, 'Zona sublevada'` },
    { force: "nationalists", unit: "Franco's headquarters", kind: "command_post", name: "Franco's headquarters, the Bishop's Palace, Salamanca", label: "Franco (Salamanca)", at: [-5.665, 40.961], from: "1936-10-06", to: "1937-08-09", source: `${DGFP}, no. 96, pp. 105–106 (headquarters moved to Salamanca on 6 October 1936; Franco living in the bishop's palace); the end, the move to Burgos, from es.wikipedia, 'Palacio de la Isla (Burgos)'` },
    { force: "nationalists", unit: "Franco's headquarters", kind: "command_post", name: "Franco's headquarters, Palacio de la Isla, Burgos", label: "Franco (Burgos)", at: [-3.716, 42.338], from: "1937-08-10", to: "1939-04-01", source: `es.wikipedia, 'Palacio de la Isla (Burgos)' (Franco's headquarters and residence from 10 August 1937); ${DGFP}, no. 455, p. 481 (headquarters in Burgos on 25 October 1937)` },
    { force: "republicans", unit: "Government of the Republic", kind: "command_post", name: "Government of the Republic and Ministry of War, Madrid", label: "Government (Madrid)", at: [-3.69, 40.418], from: "1936-07-17", to: "1936-11-06", source: `Web only: ${WIKI} (the government left Madrid for Valencia on 6 November 1936)` },
    { force: "republicans", unit: "Government of the Republic", kind: "command_post", name: "Government of the Republic, Valencia", label: "Government (Valencia)", at: [-0.376, 39.47], from: "1936-11-07", to: "1937-10-30", source: `Web only: ${WIKI} (in Valencia from November 1936; moved to Barcelona at the end of October 1937: the day is approximate)` },
    { force: "republicans", unit: "Government of the Republic", kind: "command_post", name: "Government of the Republic, Barcelona (marker set west of the city centre)", label: "Government (Barcelona)", at: [2.11, 41.42], from: "1937-10-31", to: "1939-01-25", source: `Web only: ${WIKI} (in Barcelona until the city fell on 26 January 1939); the marker sits some 6 km west of the centre so as not to hide the bombing marker` },
  ],
  bases: [],
  civilians: [
    { kind: "siege", name: "Madrid", at: [-3.7, 40.42], date: "1936-11-07", to: "1939-03-28", text: "Madrid held out on the front line for the rest of the war, shelled by Nationalist artillery and bombed from the air, until it surrendered on 28 March 1939.", source: "Wikipedia, 'Siege of Madrid'" },
    { kind: "refugees", name: "The Málaga–Almería road", at: MALAGA_ROAD, date: "1937-02-08", to: "1937-02-10", text: "When Málaga fell, between 5,000 and 50,000 people (estimates vary) fled along the coast road to Almería; they were shelled by the cruisers Baleares, Canarias and Almirante Cervera and bombed from the air. Some 3,000 deaths were long cited; historians now think the number lower, and the true figure is unknown.", source: "Wikipedia, 'Málaga–Almería road massacre' (citing Preston, The Spanish Holocaust, 2012)" },
    { kind: "bombed", name: "Guernica", at: [-2.68, 43.32], date: "1937-04-26", text: "On market day the Condor Legion and the Italian Aviazione Legionaria bombed the town for three hours. The Basque government counted 1,654 dead; later research gives between about 150 and 300.", source: `Wikipedia, 'Bombing of Guernica' (citing Thomas, Corum and the Gernikazarra Historia Taldea)` },
    { kind: "bombed", name: "Barcelona", at: [2.17, 41.39], date: "1938-03-16", to: "1938-03-18", text: "Italian bombers flying from Mallorca raided the city seventeen times in three days; between 1,000 and 1,300 people were killed and at least 2,000 wounded.", source: `Wikipedia, 'Bombing of Barcelona' (citing Thomas, Beevor and Preston)` },
    { kind: "refugees", name: "The Retirada", at: RETIRADA, date: "1939-01-28", to: "1939-02-15", text: "Nearly half a million soldiers and civilians fled Catalonia into France; the French government counted some 440,000, of them about 170,000 women, children and old people. Most were held in camps on the beaches.", source: "Soo, The Routes to Exile (2016), and Rodrigo and Lorenz (2022), as cited by Wikipedia, 'La Retirada'" },
  ],
};

const scene: Scene = {
  id: "spanish-civil-war",
  kind: "operational",
  forces: recordById("spanish-civil-war")!.forces,
  sources: [
    { title: "Documents on German Foreign Policy 1918–1945, Series D, vol. III: Germany and the Spanish Civil War", author: "US Department of State", year: 1950, kind: "official", page: "no. 80, pp. 85–86 (Cáceres); no. 96, pp. 105–106 (Salamanca, 6 October 1936); no. 455, p. 481 (Burgos, 25 October 1937); read in the full text at archive.org" },
    { title: "Spanish Civil War", kind: "web", url: "https://en.wikipedia.org/wiki/Spanish_Civil_War" },
    { title: "The Spanish Holocaust (Preston, 2012) and The Routes to Exile (Soo, 2016), as cited by Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Spanish_Civil_War" },
  ],
  summary:
    "The military rising of 17–18 July 1936 against the Popular Front government split Spain in two. The Nationalists under Franco, with German and Italian forces, fought the Republic, with Soviet arms and advisers and the International Brigades, for almost three years: first for Madrid, then for the Republican north, then across Aragon to the sea and through Catalonia.",
  outcome:
    "Nationalist victory. Madrid surrendered on 28 March 1939 and Franco declared the war over on 1 April 1939. Estimates of the war's dead run to some 500,000.",
  aftermath:
    "Franco ruled Spain until his death in 1975. Spain stayed out of the Second World War, though it sent the Blue Division to fight the Soviet Union. Hundreds of thousands of Republicans went into exile or into prisons and camps, and the executions went on for years after the war.",
  civilians:
    "Both sides killed civilians behind their lines, the Nationalists on a far larger scale: Preston (The Spanish Holocaust, 2012), as cited by Wikipedia, counts nearly 50,000 killed in the Republican zone and some 130,000 by the Nationalists during the war, with some 20,000 executed after it. Cities were bombed (Madrid, Guernica, Barcelona) and hundreds of thousands fled. The map marks the sieges, the bombed cities and the refugees' roads with their dated, sourced text; it never shows anything done to them.",
  phases: [
    { date: "1936-07-25", title: "The rising", text: "The rising succeeds in Spanish Morocco, Galicia, Old Castile, Navarre and western Aragon, and in Seville, Cádiz, Córdoba and Granada; it fails in Madrid, Barcelona, Valencia, the Basque coast, Asturias and most of the south and east. German and Italian aircraft fly the Army of Africa across the Strait; Mola's columns stop in the Guadarrama, north of Madrid." },
    { date: "1936-11-07", title: "Madrid", text: "The Army of Africa has taken Badajoz on 14 August, joined the two Nationalist zones and relieved the Alcázar of Toledo; Gipuzkoa fell in September. On 6 November the government leaves for Valencia, and from the 8th Madrid holds in the University City and the Casa de Campo, with the first International Brigades. In February 1937 Málaga falls and the Jarama is fought; in March the Italians are beaten at Guadalajara." },
    { date: "1937-03-23", title: "The north", text: "Mola's offensive against Biscay opens on 31 March; Guernica is bombed on 26 April and Bilbao falls on 19 June. The Republic's offensives at Brunete in July and Belchite in August fail to draw the Nationalists away; Santander falls in August." },
    { date: "1937-10-21", title: "The north lost", text: "Gijón falls on 21 October and the Republic's northern zone is gone. In December the Republicans take Teruel; the Nationalists retake it on 22 February 1938, and in March open their offensive across Aragon. Italian bombers raid Barcelona on 16–18 March." },
    { date: "1938-04-15", title: "To the sea", text: "The Nationalists reach the Mediterranean at Vinaròs, cutting the Republic in two; Lleida has fallen on 3 April. The government in Barcelona is cut off from Madrid and Valencia. The Nationalists turn south toward Valencia and take Castellón on 14 June." },
    { date: "1938-07-25", title: "The Ebro", text: "The Republic's Army of the Ebro crosses the river and reaches Gandesa; the longest battle of the war follows, until the Republicans are back across the river on 16 November." },
    { date: "1938-12-23", title: "Catalonia", text: "The Nationalist offensive into Catalonia opens. Tarragona falls on 15 January 1939 and Barcelona on 26 January; from 28 January nearly half a million people flee to France." },
    { date: "1939-02-10", title: "Catalonia lost", text: "Nationalist troops reach the French border; Menorca has surrendered on 9 February. The Republic holds only the centre-south, from Madrid to Valencia, Murcia and Almería. In March Casado's coup in Madrid turns the Republic against itself." },
    { date: "1939-04-01", title: "The end", text: "Madrid surrenders on 28 March and the last Republican ground soon after; on 1 April Franco declares the war over." },
  ],
  data,
};

export default scene;
