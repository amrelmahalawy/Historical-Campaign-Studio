/*
  Central Europe, 22 March – 25 April 1945 (spec §11, "Operational"): the
  Rhine crossings, the encirclement and reduction of the Ruhr, the drive to
  the Elbe and the Mulde, and the meeting with the Red Army on 25 April.

  The record's dates on the list page run from 1 October 1944; the US Army
  campaign of this name begins on 22 March 1945, and the map covers the
  campaign from then to the record's end (25 April). The winter's fighting
  on the German border is in the Siegfried Line record.

  The anchor is MacDonald's official history, The Last Offensive (CMH
  1973), read on HyperWar; places and dates are his, with the page. The
  fronts are sketches by hand at about 15–25 km from the places and dates
  in his text (his maps were not consulted) and are approximate. The
  ground the Red Army held is not shaded (it is not a force of this
  record); its line is a sketch from Wikipedia (web) and is
  approximate too. Switzerland and Italy are not shaded; Denmark, occupied,
  is drawn as German ground.
*/
import { recordById } from "../catalogue";
import type { LonLat, MapLabel, OperationalData, Scene } from "../types";
import { WESTERN_LAND } from "./geo/western-europe";
import { AT_SOUTH, DE_CH, FR_CH, WF_RIVERS, cities, labels, rev, ring } from "./geo/g-western-front";

const MAC = "MacDonald, The Last Offensive (CMH 1973)";
const MAC_URL = "https://www.ibiblio.org/hyperwar/USA/USA-E-Last/";
const WP = "Wikipedia (web)";

/* ------------------------------------------------------------- pieces */

/** The Allies' rear: France's Swiss border from Basel, the map's south and west edges. */
const ALLIED_REAR: LonLat[] = [...FR_CH.slice(0, FR_CH.findIndex((p) => p[0] === 6.8) + 1), [6.85, 46.0], [4.0, 46.0]];
/** The German North Sea and Baltic coasts at sea, from the Dutch coast to the Oder mouth (Denmark south of 55°N included). */
const NORTH_COAST: LonLat[] = [[8.0, 54.2], [8.0, 55.0], [12.8, 55.0]];
/** Germany's border with Switzerland from Basel to the Reschen pass, then Austria's southern border to the map's edge. */
const SOUTH: LonLat[] = [...DE_CH, ...AT_SOUTH.slice(1)];

// The Red Army's front, west edge (a sketch from Wikipedia, 'Vistula–Oder offensive' and 'Battle of Berlin'; approximate). From the Baltic south to the map's east edge.
const EAST_MARCH: LonLat[] = [[14.6, 54.3], [14.45, 53.7], [14.4, 53.35], [14.15, 52.95], [14.45, 52.6], [14.6, 52.3], [14.7, 51.95], [14.75, 51.6], [15.0, 51.15], [15.3, 51.05], [16.0, 50.75], [16.0, 46.7]];
const EAST_APRIL: LonLat[] = [[14.6, 54.3], [14.3, 53.5], [14.15, 52.95], [14.2, 52.55], [14.3, 52.3], [14.45, 52.1], [14.3, 51.75], [14.4, 51.45], [15.0, 51.15], [15.3, 51.05], [16.0, 50.75], [16.0, 48.7], [15.55, 48.3], [15.6, 47.75], [16.0, 47.4], [16.0, 46.7]];

// 22 March: the Rhine from the Waal to Basel, the Remagen bridgehead, the Germans' last ground west of the Rhine near Speyer (a sketch; SHAEF's line for 25 March, less the crossings of the 22nd–24th).
const F0322: LonLat[] = [[4.0, 51.68], [4.6, 51.7], [5.3, 51.69], [5.85, 51.85], [6.25, 51.83], [6.62, 51.66], [6.75, 51.43], [6.77, 51.23], [6.99, 50.94], [7.1, 50.73], [7.25, 50.72], [7.4, 50.7], [7.55, 50.5], [7.4, 50.35], [7.6, 50.1], [7.9, 49.97], [8.27, 50.0], [8.36, 49.63], [8.43, 49.45], [8.2, 49.3], [8.0, 49.1], [8.2, 48.97], [8.0, 48.6], [7.6, 48.0], [7.58, 47.58]];
// 1 April: the Ruhr encircled at Lippstadt; the British towards Osnabrück, the Americans at Paderborn, Fulda, Würzburg and Heidelberg (a sketch; approximate).
const F0401: LonLat[] = [[4.0, 51.68], [4.6, 51.7], [5.3, 51.69], [5.85, 51.85], [6.25, 51.83], [6.6, 52.0], [7.0, 52.15], [7.6, 52.3], [8.0, 52.2], [8.4, 51.95], [8.75, 51.72], [8.9, 51.4], [8.95, 51.1], [9.4, 50.95], [9.7, 50.55], [10.0, 50.25], [9.95, 49.85], [9.5, 49.5], [9.1, 49.3], [8.65, 49.2], [8.35, 49.05], [8.2, 48.97], [8.0, 48.6], [7.6, 48.0], [7.58, 47.58]];
const RUHR_0401: LonLat[] = [[6.62, 51.65], [7.2, 51.66], [7.82, 51.68], [8.3, 51.62], [8.5, 51.4], [8.45, 51.15], [8.15, 50.9], [7.6, 50.8], [7.15, 50.8], [6.99, 50.94], [6.77, 51.23], [6.75, 51.43]];
// 11 April: Deventer, the Ems, Celle, the Elbe at Magdeburg; the Harz still open to the east; Erfurt, Coburg, Schweinfurt, Heilbronn (a sketch; approximate).
const F0411: LonLat[] = [[4.0, 51.68], [4.6, 51.7], [5.3, 51.69], [5.85, 51.85], [6.1, 51.95], [6.2, 52.25], [6.6, 52.6], [7.0, 52.9], [7.3, 53.0], [8.0, 52.95], [8.6, 52.85], [9.2, 52.85], [9.9, 52.7], [10.3, 52.65], [11.0, 52.45], [11.64, 52.13], [11.75, 52.05], [11.0, 51.98], [10.5, 51.95], [10.25, 51.8], [10.3, 51.55], [10.8, 51.45], [11.3, 51.4], [11.0, 51.2], [11.2, 50.98], [11.6, 50.9], [11.3, 50.5], [11.0, 50.2], [10.9, 49.9], [10.25, 50.05], [9.8, 49.6], [9.4, 49.2], [8.7, 48.9], [8.1, 48.7], [7.8, 48.58], [7.6, 48.0], [7.58, 47.58]];
const RUHR_0411: LonLat[] = [[6.75, 51.35], [7.3, 51.4], [7.8, 51.45], [8.2, 51.3], [8.2, 51.05], [7.8, 50.9], [7.3, 50.85], [7.15, 50.82], [6.99, 50.94], [6.77, 51.23]];
// 18 April: western Holland still German behind the Grebbe line; the Ems, Bremen's outskirts, Lüneburg, the Elbe from Lauenburg to Magdeburg, the Mulde, the Czech border, Bayreuth, Nuremberg, Stuttgart, the Black Forest (a sketch; approximate).
const HOLLAND_LINE: LonLat[] = [[4.0, 51.68], [4.6, 51.7], [5.3, 51.72], [5.6, 51.95], [5.55, 52.1], [5.4, 52.3], [5.2, 53.15]];
const HOLLAND_SEA: LonLat[] = [[4.6, 53.3], [4.0, 52.3]];
const F0418: LonLat[] = [[7.2, 53.25], [7.4, 53.05], [7.6, 52.9], [8.2, 52.95], [8.6, 52.95], [9.0, 52.95], [9.3, 53.1], [10.0, 53.15], [10.4, 53.3], [10.56, 53.37], [11.25, 53.14], [11.75, 53.0], [11.97, 52.54], [11.7, 52.15], [11.9, 51.95], [12.25, 51.86], [12.32, 51.62], [12.63, 51.46], [12.74, 51.37], [12.72, 51.24], [12.8, 50.98], [12.85, 50.83], [12.6, 50.55], [12.15, 50.3], [11.9, 49.95], [11.3, 49.6], [10.6, 49.3], [10.0, 48.9], [9.2, 48.9], [8.7, 48.6], [8.3, 48.3], [7.8, 48.1], [7.6, 48.0], [7.58, 47.58]];
const HARZ: LonLat[] = [[10.35, 51.9], [10.9, 51.95], [11.2, 51.8], [11.2, 51.6], [10.8, 51.55], [10.4, 51.6]];
// 25 April: Bremen's outskirts, the Elbe at Lauenburg, the Mulde, the Czech border, the Danube from Regensburg to Ulm, Lake Constance (a sketch; approximate).
const F0425: LonLat[] = [[7.2, 53.25], [7.5, 53.1], [8.0, 53.05], [8.5, 53.0], [8.8, 52.98], [9.2, 53.2], [9.8, 53.3], [10.4, 53.35], [10.56, 53.37], [11.25, 53.14], [11.75, 53.0], [11.97, 52.54], [11.7, 52.15], [11.9, 51.95], [12.25, 51.86], [12.32, 51.62], [12.63, 51.46], [12.74, 51.37], [12.72, 51.24], [12.8, 50.98], [12.85, 50.83], [12.5, 50.4], [12.2, 50.15], [12.6, 49.8], [12.9, 49.4], [12.1, 49.0], [11.4, 48.76], [10.78, 48.72], [10.5, 48.55], [9.99, 48.4], [9.6, 48.1], [9.2, 47.8], [9.2, 47.65]];
const SOVIET_NORTH_0425: LonLat[] = [[14.0, 54.05], [13.9, 53.4], [13.6, 53.0], [13.2, 52.9], [12.8, 52.72], [12.7, 52.48], [12.75, 52.2], [12.9, 51.95], [13.0, 51.58]];
const SOVIET_SOUTH_0425: LonLat[] = [[13.0, 51.54], [13.3, 51.3], [13.7, 51.15], [14.5, 51.0], [15.3, 51.05], [16.0, 50.75], [16.0, 48.7], [15.55, 48.3], [15.6, 47.75], [16.0, 47.4], [16.0, 46.7]];
const BERLIN: LonLat[] = [[12.95, 52.7], [13.5, 52.75], [13.8, 52.55], [13.6, 52.3], [13.2, 52.3], [12.95, 52.45]];

/* --------------------------------------------------------------- rings */

const DUTCH_NORTH: LonLat[] = [[4.0, 52.3], [4.4, 53.3], [6.5, 53.8]];
const alliesTo = (front: LonLat[]) => ring(front, ALLIED_REAR);
/** The German main ground west of the Red Army, from a front that runs from the Dutch coast to Basel. */
const germanyMain = (front: LonLat[], east: LonLat[]) => ring([front[0]], DUTCH_NORTH, NORTH_COAST, east, rev(SOUTH), rev(front));

const ALLIES_0322 = alliesTo(F0322);
const GERMANY_0322 = germanyMain(F0322, EAST_MARCH);
const ALLIES_0401 = alliesTo(F0401);
const GERMANY_0401 = germanyMain(F0401, EAST_MARCH);
const ALLIES_0411 = alliesTo(F0411);
const GERMANY_0411 = germanyMain(F0411, EAST_APRIL);
const ALLIED_FRISIAN: LonLat[] = [[6.0, 53.55]];
const ALLIES_0418 = ring(HOLLAND_LINE, ALLIED_FRISIAN, F0418, ALLIED_REAR);
const HOLLAND = ring(HOLLAND_LINE, HOLLAND_SEA);
const GERMANY_0418 = ring([[7.2, 53.25], [7.0, 53.6]], NORTH_COAST, EAST_APRIL, rev(SOUTH), rev(F0418));
const ALLIES_0425 = ring(HOLLAND_LINE, ALLIED_FRISIAN, F0425, rev(DE_CH.slice(0, DE_CH.findIndex((p) => p[0] === 9.2) + 1)), ALLIED_REAR.slice(1));
const NORTH_0425 = ring([[7.2, 53.25], [7.0, 53.6]], NORTH_COAST, SOVIET_NORTH_0425, [[12.6, 51.52]], rev(F0425.slice(0, F0425.findIndex((p) => p[0] === 12.32) + 1)));
const SOUTH_0425 = ring(F0425.slice(F0425.findIndex((p) => p[0] === 12.63)), DE_CH.slice(DE_CH.findIndex((p) => p[0] === 9.2) + 1), AT_SOUTH.slice(1), rev(SOVIET_SOUTH_0425));

const EXTRA_LABELS: MapLabel[] = [
  { text: "North Sea", at: [6.0, 54.3], kind: "sea" },
  { text: "France", at: [5.5, 48.3], kind: "country" },
];

const data: OperationalData = {
  bbox: { lon0: 4, lon1: 16, lat0: 46, lat1: 55 },
  view: { lon0: 4.5, lon1: 15.5, lat0: 46.5, lat1: 54.5 },
  land: WESTERN_LAND,
  rivers: WF_RIVERS,
  labels: [...EXTRA_LABELS, ...labels("baltic", "belgium", "netherlands", "germany", "switzerland", "austria", "czech", "denmark", "ruhr", "bavaria")],
  cities: cities("Amsterdam", "Brussels", "Luxembourg", "Berlin", "Prague", "Bern", "Rotterdam", "Antwerp", "Liège", "Metz", "Strasbourg", "Reims", "Cologne", "Aachen", "Frankfurt", "Stuttgart", "Munich", "Nuremberg", "Leipzig", "Magdeburg", "Hamburg", "Bremen", "Hanover", "Dresden", "Essen", "Kassel", "Torgau", "Arnhem", "Remagen"),
  phases: [
    {
      date: "1945-03-22",
      source: `SHAEF's line for 25 March (shaef.ts, RHINE) without the crossings of 22–24 March (${MAC}, pp. 267–270, 302–303); the German ground west of the Rhine near Speyer a sketch, approximate; the Red Army's line a sketch from ${WP}, 'Vistula–Oder offensive', approximate`,
      front: { allies: [ALLIES_0322], germany: [GERMANY_0322] },
      moves: [
        { force: "allies", formation: "US Third Army across the Rhine at Oppenheim and Nierstein (night of 22 March)", path: [[8.2, 49.83], [8.5, 49.88]] },
        { force: "allies", formation: "21 Army Group across the Rhine at Rees and Wesel (Operation Plunder)", path: [[6.4, 51.68], [6.85, 51.75]] },
        { force: "allies", formation: "US First Army out of the Remagen bridgehead", path: [[7.4, 50.62], [8.0, 50.72], [8.6, 50.8]] },
      ],
      battles: [
        { name: "The Remagen bridgehead", at: [7.23, 50.58], date: "1945-03-07", to: "1945-03-24" },
        { name: "The Rhine at Oppenheim", at: [8.36, 49.86], date: "1945-03-22", to: "1945-03-23", text: "The 5th Division's 11th Infantry crossed the Rhine at Nierstein and Oppenheim in assault boats from about 10 p.m. on 22 March.", source: `${MAC}, pp. 267, 270` },
        { name: "Operation Plunder", at: [6.62, 51.66], date: "1945-03-23", to: "1945-03-24", text: "British 30 Corps crossed the Rhine south-east of Rees at 9 p.m. on 23 March; the US Ninth Army crossed near Rheinberg early on the 24th.", source: `${MAC}, pp. 302–305` },
        { name: "Operation Varsity", kind: "air", at: [6.7, 51.7], date: "1945-03-24", text: "Two airborne divisions dropped east of the Rhine from about 10 a.m. on 24 March.", source: `${MAC}, pp. 309–310` },
        { name: "The Rhine at Worms", at: [8.36, 49.63], date: "1945-03-26", text: "The Seventh Army's XV Corps attacked across the Rhine at Worms at 2.30 a.m. on 26 March.", source: `${MAC}, p. 285` },
      ],
    },
    {
      date: "1945-04-01",
      source: `a sketch from the places and dates in ${MAC}, ch. XV–XVI (the Ruhr closed at Lippstadt on 1 April, p. 359); approximate throughout`,
      front: { allies: [ALLIES_0401, RUHR_0401], germany: [GERMANY_0401, RUHR_0401] },
      moves: [
        { force: "allies", formation: "US Ninth Army east towards the Elbe", path: [[8.6, 51.9], [9.7, 52.2], [11.2, 52.2]] },
        { force: "allies", formation: "US First Army east through Thuringia", path: [[8.95, 51.3], [10.0, 51.4], [10.7, 51.5]] },
        { force: "allies", formation: "US Third Army towards Erfurt", path: [[9.8, 50.6], [10.6, 50.9], [10.95, 51.0]] },
      ],
      battles: [{ name: "The Ruhr encircled", at: [8.35, 51.67], date: "1945-04-01", text: "Columns of the US First and Ninth Armies met on the eastern edge of Lippstadt about 1 p.m. on 1 April, closing the ring round the Ruhr.", source: `${MAC}, p. 359` }],
    },
    {
      date: "1945-04-11",
      source: `a sketch from the places and dates in ${MAC}, ch. XVI–XVII (the Elbe reached near Magdeburg on 11 April, p. 387; the Harz on the same day, p. 402); approximate throughout`,
      front: { allies: [ALLIES_0411, RUHR_0411], germany: [GERMANY_0411, RUHR_0411] },
      moves: [
        { force: "allies", formation: "US First Army towards Leipzig", path: [[11.3, 51.25], [11.95, 51.3]] },
        { force: "allies", formation: "US Seventh Army towards Nuremberg", path: [[10.4, 49.8], [10.95, 49.5]] },
        { force: "allies", formation: "British Second Army towards the Elbe", path: [[10.0, 52.7], [10.4, 53.15]] },
      ],
      battles: [
        { name: "On the Elbe", kind: "occupation", at: [11.7, 52.05], date: "1945-04-11", text: "Combat Command B of the US 2d Armored Division reached the Elbe near Magdeburg on 11 April; the bridge at Schönebeck was blown that night.", source: `${MAC}, p. 387` },
        { name: "The Barby bridgehead", at: [11.88, 51.97], date: "1945-04-13", text: "The US 83d Division crossed the Elbe at Barby in the early afternoon of 13 April.", source: `${MAC}, p. 387` },
        { name: "The Harz", at: [10.7, 51.75], date: "1945-04-11", to: "1945-04-23", text: "As many as 70,000 Germans gathered in the Harz mountains; American divisions attacked from 11 April, and the last command post was taken on the 23rd.", source: `${MAC}, pp. 402–405` },
      ],
    },
    {
      date: "1945-04-18",
      source: `a sketch from the places and dates in ${MAC}, ch. XVI–XVII (the Ruhr's end on 18 April, p. 372; Leipzig, p. 395; the halt on the Mulde, p. 384); western Holland after ${WP}, 'Western Allied invasion of Germany'; approximate throughout`,
      front: { allies: [ALLIES_0418, HARZ], germany: [GERMANY_0418, HOLLAND, HARZ] },
      moves: [
        { force: "allies", formation: "US Third Army south-east towards the Danube", path: [[11.6, 50.0], [12.2, 49.4], [12.6, 49.0]] },
        { force: "allies", formation: "US Seventh Army and French First Army towards the Danube", path: [[9.6, 48.8], [9.95, 48.5]] },
      ],
      battles: [
        { name: "The Ruhr pocket surrenders", kind: "surrender", at: [7.4, 51.3], date: "1945-04-18", text: "Organized resistance in the Ruhr ended on 18 April; some 317,000 Germans were captured. Field Marshal Model shot himself on the 21st.", source: `${MAC}, p. 372` },
        { name: "Leipzig", at: [12.37, 51.34], date: "1945-04-18", to: "1945-04-19", text: "The US 2d and 69th Divisions broke into Leipzig on 18 April; its last defenders gave up after midnight.", source: `${MAC}, p. 395` },
        { name: "The Harz", at: [10.7, 51.75], date: "1945-04-11", to: "1945-04-23" },
        { name: "Berlin", at: [13.4, 52.52], date: "1945-04-16", to: "1945-05-02", ref: "berlin" },
      ],
    },
    {
      date: "1945-04-25",
      source: `a sketch from the places and dates in ${MAC}, ch. XVII–XIX (the meeting near Leckwitz at 11.30 a.m. on 25 April, p. 451); the Red Army's line and the ring round Berlin sketches from ${WP}, 'Battle of Berlin'; approximate throughout`,
      front: { allies: [ALLIES_0425], germany: [NORTH_0425, SOUTH_0425, HOLLAND, BERLIN] },
      moves: [],
      battles: [{ name: "Berlin", at: [13.4, 52.52], date: "1945-04-16", to: "1945-05-02", ref: "berlin" }],
    },
  ],
  hqs: [
    { force: "allies", unit: "SHAEF Forward", name: "SHAEF Forward, Collège moderne et technique, Reims", label: "Reims", at: [4.027, 49.263], from: "1945-02-20", to: "1945-04-25", source: `${MAC}, p. 475 (Eisenhower's headquarters in a red brick boys' school at Reims, where the surrender was signed on 7 May); from 20 February as in the SHAEF scene (Pogue, The Supreme Command)` },
    { force: "germany", kind: "command_post", name: "Hitler's headquarters, the Reich Chancellery and its bunker, Berlin", label: "Führerbunker", at: [13.381, 52.512], from: "1945-01-16", to: "1945-04-25", source: `${WP}, 'Führerbunker' (Hitler in Berlin from 16 January 1945); he stayed there to his death on 30 April` },
  ],
  bases: [],
  civilians: [
    {
      kind: "refugees",
      name: "Refugees along the Baltic coast",
      at: [[16.0, 54.35], [15.0, 54.1], [14.2, 53.95], [13.4, 54.05], [12.1, 54.1], [10.9, 53.95]],
      date: "1945-03-22",
      to: "1945-04-25",
      text: "Millions of Germans fled west from East Prussia and Pomerania ahead of the Red Army from January 1945, many along the Baltic coast and across the lagoons and the sea; by spring the roads of Mecklenburg and Schleswig-Holstein were full of them. Their numbers and their losses are known only roughly. The route is schematic.",
      source: `${WP}, 'Flight and expulsion of Germans (1944–1950)'`,
    },
  ],
};

const scene: Scene = {
  id: "central-europe",
  kind: "operational",
  forces: recordById("central-europe")!.forces,
  sources: [
    { title: "The Last Offensive", author: "Charles B. MacDonald", year: 1973, kind: "official", page: "pp. 267–270 (Oppenheim), 285 (Worms), 302–310 (Plunder and Varsity), 359 (Lippstadt), 372 (the Ruhr), 384 (the Mulde), 387 (the Elbe), 395 (Leipzig), 402–405 (the Harz), 451 (the meeting with the Red Army), 475 (Reims)", url: MAC_URL },
    { title: "Western Allied invasion of Germany; Flight and expulsion of Germans (1944–1950); Vistula–Oder offensive; Battle of Berlin; Führerbunker; Ohrdruf concentration camp; Buchenwald concentration camp; Bergen-Belsen concentration camp", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Western_Allied_invasion_of_Germany" },
  ],
  summary:
    "The Western Allies' invasion of Germany from the Rhine. Across the river at Oppenheim, Rees, Wesel and Worms between 22 and 26 March and out of the Remagen bridgehead, they encircled the Ruhr on 1 April, reached the Elbe on 11 April and met the Red Army near Torgau on 25 April, cutting what was left of Germany in two.",
  outcome:
    "Allied victory. About 317,000 Germans surrendered in the Ruhr alone; the German armies in the west broke up into pockets. Germany surrendered at Reims on 7 May 1945, in force at 11.01 p.m. on 8 May.",
  aftermath:
    "Germany was occupied and divided into four zones. The Western Allies withdrew from the ground they held east of the agreed zone boundaries, in Saxony, Thuringia and Mecklenburg, in July 1945.",
  civilians:
    "German civilians lived through the last weeks of the war under bombing and fighting, with millions of refugees from the east on the roads. As the armies advanced they found the concentration camps, where thousands lay dead or dying: Ohrdruf, the first, on 4 April, found by the US 4th Armored and 89th Infantry Divisions; Buchenwald on 11 April, reached by the US 6th Armored Division; and Bergen-Belsen on 15 April, where British troops found more than 13,000 unburied dead and some 60,000 prisoners, most of them sick and starving (Wikipedia: 'Ohrdruf concentration camp', 'Buchenwald concentration camp', 'Bergen-Belsen concentration camp'). The map marks the refugees' road along the Baltic, schematically; the camps are not drawn.",
  phases: [
    { date: "1945-03-22", title: "Across the Rhine", text: "The Allies stand on the Rhine from the Waal to Switzerland, with a bridgehead at Remagen since 7 March. Patton's Third Army crosses at Oppenheim on the night of the 22nd; Montgomery's 21 Army Group crosses at Rees and Wesel on the 23rd–24th, with an airborne drop beyond the river; the Seventh Army crosses at Worms on the 26th." },
    { date: "1945-04-01", title: "The Ruhr encircled", text: "The US First and Ninth Armies meet at Lippstadt on 1 April, encircling Army Group B in the Ruhr. The other armies drive east into central Germany." },
    { date: "1945-04-11", title: "The Elbe", text: "American armour reaches the Elbe near Magdeburg on 11 April and crosses at Barby on the 13th; Eisenhower halts the drive on the Elbe and the Mulde. The Ruhr pocket is split on the 14th, and the Harz is being cleared." },
    { date: "1945-04-18", title: "The Ruhr surrenders", text: "Resistance in the Ruhr ends on 18 April with some 317,000 prisoners; Leipzig falls the same day. The Red Army has opened its offensive on Berlin on the 16th. In western Holland the Germans hold out behind the Grebbe line." },
    { date: "1945-04-25", title: "The meeting on the Elbe", text: "A patrol of the US 69th Division meets Soviet troops near Leckwitz, close to Strehla on the Elbe, at 11.30 a.m. on 25 April. Germany is cut in two, and Berlin is surrounded." },
  ],
  data,
};

export default scene;
