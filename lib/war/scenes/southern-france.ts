/*
  Southern France (Operation Dragoon), 15 August – 14 September 1944
  (spec §11, "Operational"): the landings between Cavalaire and Agay, Task
  Force Butler's drive to Sisteron and Grenoble, the fall of Toulon and
  Marseille, the German retreat up the Rhône, Lyon, and the junction with
  the armies from Normandy, until SHAEF took command on 15 September.

  The anchor is Clarke and Smith's official history, Riviera to the Rhine
  (CMH 1993), read on HyperWar; places and dates are theirs, with chapter
  and page. The fronts are sketches by hand at about 10–20 km from the
  places and dates in their text (their maps were not consulted), so all
  are approximate. In August 1944 much of the interior was held by the FFI
  rather than by either army; the German ground is drawn as the area the
  Germans still moved in, not as ground they held in force. West of the
  Rhône, after the German First Army's units left the south-west, there was
  no front: on 28 August and 4 September the ground west of the river and
  south of the German corridor is left unshaded; on 12 September, with the
  armies joined, all of the map south of the German line is drawn as
  Allied. Switzerland and Italy are not shaded.
*/
import { recordById } from "../catalogue";
import type { LonLat, MapLabel, OperationalData, Scene } from "../types";
import { WESTERN_LAND } from "./geo/western-europe";
import { FR_CH, FR_IT, WF_RIVERS, cities, labels, rev, ring } from "./geo/g-western-front";

const CS = "Clarke and Smith, Riviera to the Rhine (CMH 1993)";
const CS_URL = "https://www.ibiblio.org/hyperwar/USA/USA-E-Riviera/";
const POGUE = "Pogue, The Supreme Command (CMH 1954)";
const WP = "Wikipedia (web)";

/* ------------------------------------------------------------- pieces */

/** Basel to the map's north-east corner and along its top edge to the west. */
const NORTH: LonLat[] = [[8.0, 47.58], [8.0, 48.0], [2.5, 48.0]];
/** France's Swiss border north to Basel (reversed FR_CH), from Geneva. */
const SWISS_FROM_GENEVA = rev(FR_CH.slice(0, FR_CH.findIndex((p) => p[0] === 5.97) + 1));

// 15 August: the beachhead at nightfall, Cavalaire to Agay, with the airborne drop round Le Muy (approximate).
const BEACHHEAD: LonLat[] = [[6.4, 43.1], [6.45, 43.2], [6.55, 43.3], [6.6, 43.42], [6.55, 43.5], [6.7, 43.52], [6.85, 43.5], [6.95, 43.45], [7.0, 43.35], [6.6, 43.0]];
const BEACH_LAND: LonLat[] = BEACHHEAD.slice(0, 9);
// 19 August: Toulon's outskirts, Brignoles, Barjols, the corridor of Task Force Butler to Sisteron and Digne, the Var to Cannes (approximate).
const F19: LonLat[] = [[5.98, 43.15], [6.0, 43.35], [6.05, 43.5], [5.85, 43.7], [5.9, 44.0], [5.94, 44.2], [6.1, 44.25], [6.23, 44.12], [6.35, 43.95], [6.6, 43.75], [6.8, 43.65], [6.95, 43.55], [7.05, 43.5]];
// 28 August: Toulon and Marseille taken; the Rhône from Arles to just above Montélimar (entered on the 28th), Grenoble, the Alps to the Italian border (approximate).
const F28: LonLat[] = [[4.65, 43.68], [4.7, 44.0], [4.68, 44.4], [4.68, 44.65], [4.95, 44.75], [5.05, 44.9], [5.2, 45.05], [5.72, 45.25], [6.2, 45.15], [6.72, 44.93]];
/** The Rhône's left bank, its mouth to Lyon (the Allies' west edge from 28 August). */
const RHONE_WEST: LonLat[] = [[4.6, 43.3], [4.6, 43.68], [4.65, 43.68]];
// 4 September: Lyon (3 September) and Bourg-en-Bresse (4 September) taken; the Allies on the Swiss border at Geneva (approximate).
const F04: LonLat[] = [[4.6, 45.8], [4.85, 45.9], [5.22, 46.25], [5.6, 46.3], [5.97, 46.2]];
const RHONE_TO_LYON: LonLat[] = [[4.6, 43.3], [4.6, 43.7], [4.75, 44.0], [4.7, 44.5], [4.8, 45.0], [4.75, 45.5], [4.6, 45.8]];
// 12 September: the Germans back to the Vosges foothills and the Belfort gap (Clarke and Smith, p. 192, Vesoul on the 12th; approximate).
// (Drawn a hair inside the map's edge and the Swiss border, so the morph sees it inside the ground of 4 September.)
const F12: LonLat[] = [[6.36, 47.98], [6.2, 47.7], [6.6, 47.3], [6.93, 47.31]];

/* --------------------------------------------------------------- rings */

const ALLIES_15 = BEACHHEAD;
const GERMANY_15 = ring([[2.5, 42.8], [3.2, 42.8], [4.5, 43.25], [5.0, 43.1], [6.0, 42.95]], BEACH_LAND, [[7.25, 43.55]], rev(FR_IT), rev(FR_CH), NORTH);
const ALLIES_19 = ring(F19, [[7.1, 43.4], [7.0, 43.0], [6.3, 42.9], [5.95, 43.05]]);
const GERMANY_19 = ring([[2.5, 42.8], [3.2, 42.8], [4.5, 43.25], [5.0, 43.1], [5.95, 43.05]], F19, [[7.25, 43.55]], rev(FR_IT), rev(FR_CH), NORTH);
const ALLIES_28 = ring(RHONE_WEST, F28, FR_IT.slice(4), [[7.6, 43.6], [7.5, 42.85], [5.0, 42.85]]);
const GERMANY_28 = ring([[4.6, 44.65]], F28.slice(3), rev(FR_IT.slice(0, 4)), rev(FR_CH), NORTH, [[2.5, 46.5], [3.8, 46.3], [4.6, 44.9]]);
const ALLIES_04 = ring(RHONE_TO_LYON, F04, FR_CH.slice(FR_CH.findIndex((p) => p[0] === 6.15)), FR_IT.slice(1), [[7.6, 43.6], [7.5, 42.85], [5.0, 42.85]]);
const GERMANY_04 = ring([[2.5, 46.5], [4.0, 46.2]], F04, SWISS_FROM_GENEVA.slice(1), NORTH);
const ALLIES_12 = ring([[2.5, 48.0], [6.36, 48.0]], F12, FR_CH.slice(FR_CH.findIndex((p) => p[0] === 6.95)), FR_IT.slice(1), [[7.6, 43.6], [7.5, 43.1], [3.2, 42.8], [2.5, 42.8]]);
const GERMANY_12 = ring(F12, [[6.98, 47.45], [7.57, 47.56], [7.98, 47.56], [7.98, 47.98]]);

const EXTRA_LABELS: MapLabel[] = [
  { text: "France", at: [3.6, 46.6], kind: "country" },
  { text: "Switzerland", at: [7.6, 46.7], kind: "country" },
  { text: "Italy", at: [7.6, 45.0], kind: "country" },
];

const data: OperationalData = {
  bbox: { lon0: 2.5, lon1: 8, lat0: 42.8, lat1: 48 },
  land: WESTERN_LAND,
  rivers: WF_RIVERS,
  labels: [...EXTRA_LABELS, ...labels("med", "provence", "alps", "burgundy")],
  cities: cities("Lyon", "Grenoble", "Marseille", "Toulon", "Nice", "Avignon", "Montélimar", "Dijon", "Besançon", "Vichy", "Bern"),
  phases: [
    {
      date: "1944-08-15",
      source: `a sketch of the beachhead from the beaches and drop zones named in ${WP}, 'Operation Dragoon'; approximate`,
      front: { allies: [ALLIES_15], germany: [GERMANY_15] },
      moves: [
        { force: "allies", formation: "US VI Corps inland from the beaches", path: [[6.62, 43.3], [6.4, 43.45], [6.2, 43.55]] },
        { force: "allies", formation: "French Army B ashore from the 16th, west towards Toulon", path: [[6.42, 43.18], [6.15, 43.15]] },
      ],
      battles: [
        { name: "The Dragoon landings", at: [6.65, 43.3], date: "1944-08-15" },
        { name: "The airborne landings round Le Muy", at: [6.57, 43.47], date: "1944-08-15" },
      ],
    },
    {
      date: "1944-08-19",
      source: `a sketch from the places and dates in ${CS}, ch. VIII (Task Force Butler at Sisteron and Digne on 19 August; the German withdrawal ordered on 17–18 August); approximate throughout`,
      front: { allies: [ALLIES_19], germany: [GERMANY_19] },
      moves: [
        { force: "allies", formation: "Task Force Butler north from Digne to Gap and Grenoble", path: [[6.23, 44.12], [6.08, 44.56], [5.9, 44.9], [5.72, 45.15]] },
        { force: "allies", formation: "French Army B against Toulon and Marseille", path: [[6.0, 43.3], [5.7, 43.35], [5.5, 43.33]] },
        { force: "germany", formation: "German Nineteenth Army up the Rhône valley", path: [[4.8, 43.95], [4.75, 44.55], [4.85, 45.2]] },
      ],
      battles: [
        { name: "Digne", kind: "surrender", at: [6.23, 44.09], date: "1944-08-19", text: "The German garrison of Digne, some 500–600 men, surrendered to the FFI battalion moving with Task Force Butler.", source: `${CS}, ch. VIII` },
        { name: "Toulon", at: [5.93, 43.12], date: "1944-08-20", to: "1944-08-28" },
        { name: "Marseille", at: [5.37, 43.3], date: "1944-08-21", to: "1944-08-28" },
        { name: "Montélimar", at: [4.75, 44.56], date: "1944-08-21", to: "1944-08-28" },
        { name: "Grenoble", kind: "occupation", at: [5.72, 45.19], date: "1944-08-22" },
      ],
    },
    {
      date: "1944-08-28",
      source: `a sketch from the places and dates in ${CS}, ch. X (the 45th Division at the outskirts of Lyon on 29 August, p. 175); the Rhône corridor above Montélimar and the Alpine line approximate; the ground west of the Rhône unshaded`,
      front: { allies: [ALLIES_28], germany: [GERMANY_28] },
      moves: [
        { force: "germany", formation: "German Nineteenth Army back through Lyon", path: [[4.85, 45.2], [4.85, 45.7], [5.0, 46.3]] },
        { force: "allies", formation: "US 45th Division towards Lyon", path: [[5.45, 45.4], [5.1, 45.65]] },
      ],
      battles: [
        { name: "The rising in Lyon", at: [4.84, 45.76], date: "1944-08-26", to: "1944-09-03", text: "The FFI rose in Lyon about 26 August as the Germans began to leave the city.", source: `${CS}, p. 174` },
      ],
    },
    {
      date: "1944-09-04",
      source: `a sketch from the places and dates in ${CS}, ch. X (Lyon entered on 3 September and Bourg on the 4th, p. 181; the LXIV Corps' command post at Dijon, p. 184); approximate throughout`,
      front: { allies: [ALLIES_04], germany: [GERMANY_04] },
      moves: [
        { force: "allies", formation: "US VI Corps north to Besançon", path: [[5.3, 46.3], [5.7, 46.8], [5.95, 47.15]] },
        { force: "allies", formation: "French II Corps up the Saône towards Dijon", path: [[4.8, 46.3], [4.85, 46.8], [4.95, 47.15]] },
        { force: "germany", formation: "German Nineteenth Army back to the Belfort gap", path: [[5.1, 47.35], [5.9, 47.5], [6.6, 47.6]] },
      ],
      battles: [
        { name: "Lyon entered", kind: "occupation", at: [4.84, 45.76], date: "1944-09-03", text: "The French 1st Infantry Division entered Lyon on 3 September.", source: `${CS}, p. 181` },
        { name: "Besançon", at: [6.02, 47.24], date: "1944-09-05", to: "1944-09-08", text: "Besançon fell to the US 3rd Division on 8 September.", source: `${CS}, p. 189` },
        { name: "Dijon", kind: "occupation", at: [5.04, 47.32], date: "1944-09-08", text: "The Germans abandoned Dijon about 8 September.", source: `${CS}, p. 191` },
      ],
    },
    {
      date: "1944-09-12",
      source: `${CS}, p. 192 (Vesoul on 12 September) and p. 193 (the Seventh Army and VI Corps under SHAEF's authority by 14 September); ${POGUE}, p. 229 (the forces from the Mediterranean pass to SHAEF control, 15 September); the first contact with Patton's Third Army on 10 September after ${WP}, 'Operation Dragoon'; the German line before the Vosges and Belfort a sketch, approximate`,
      front: { allies: [ALLIES_12], germany: [GERMANY_12] },
      moves: [],
      battles: [{ name: "Vesoul", kind: "occupation", at: [6.15, 47.62], date: "1944-09-12", text: "American troops took Vesoul on 12 September.", source: `${CS}, p. 192` }],
    },
  ],
  hqs: [
    { force: "allies", kind: "command_post", name: "US Seventh Army command post, St-Tropez", label: "Seventh Army", at: [6.64, 43.27], from: "1944-08-19", to: "1944-08-19", source: `${CS}, ch. VIII (the army's command post at St-Tropez on 19 August; the days before and after are not given)` },
    { force: "germany", kind: "command_post", name: "German LXIV Corps command post, Dijon", label: "LXIV Corps", at: [5.04, 47.32], from: "1944-09-04", to: "1944-09-08", source: `${CS}, p. 184 (at Dijon on 4 September) and p. 191 (Dijon abandoned about 8 September)` },
  ],
  bases: [],
  partisans: [
    {
      force: "french-resistance",
      name: "FFI in the south-east",
      from: "1944-08-15",
      to: "1944-09-14",
      source: `${CS}, ch. VIII and X`,
      actions: [
        { date: "1944-08-18", at: [6.1, 43.75], kind: "road", name: "The Verdon crossings", text: "FFI guides helped Task Force Butler find and cross the Verdon on 18 August.", source: `${CS}, ch. VIII` },
        { date: "1944-09-01", to: "1944-09-08", at: [4.95, 46.7], kind: "road", name: "Harassing the roads north of Lyon", text: "FFI bands harassed the Germans on the roads between Lyon and Dijon as they withdrew.", source: `${CS}, p. 184` },
      ],
    },
  ],
};

const scene: Scene = {
  id: "southern-france",
  kind: "operational",
  forces: recordById("southern-france")!.forces,
  sources: [
    { title: "Riviera to the Rhine", author: "Jeffrey J. Clarke and Robert Ross Smith", year: 1993, kind: "official", page: "ch. VIII (17–19 August: the withdrawal orders, Sisteron, Digne, the Verdon, the Seventh Army at St-Tropez, the Marseille rising), ch. X (Lyon, pp. 174–181; Dijon, pp. 184, 191; Besançon, p. 189; Vesoul, p. 192; under SHAEF's authority, p. 193)", url: CS_URL },
    { title: "The Supreme Command", author: "Forrest C. Pogue", year: 1954, kind: "official", page: "p. 229 (the forces from the Mediterranean pass to SHAEF control)", url: "https://www.ibiblio.org/hyperwar/USA/USA-E-Supreme/USA-E-Supreme-12.html" },
    { title: "Operation Dragoon", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Operation_Dragoon" },
  ],
  summary:
    "The Allied invasion of southern France on 15 August 1944 between Cavalaire and Agay. The US Seventh Army and French Army B took Toulon and Marseille by 28 August, and pursued the German Nineteenth Army up the Rhône valley to Lyon, Dijon and the Belfort gap, joining the armies from Normandy in mid-September.",
  outcome:
    "Allied victory. Southern France was freed in a month; the ports of Marseille and Toulon opened a second supply line, and the Riviera armies (the 6th Army Group) passed to SHAEF's command on 15 September.",
  aftermath: "The 6th Army Group fought on in the Vosges and Alsace through the winter of 1944–45.",
  phases: [
    { date: "1944-08-15", title: "The landings", text: "American and French troops land between Cavalaire and Agay, with airborne troops round Le Muy; resistance on the beaches is light." },
    { date: "1944-08-19", title: "Task Force Butler", text: "Hitler has ordered Army Group G out of southern France on the 17th–18th, except the garrisons of Toulon and Marseille. An American armoured task force races north through the Alps to Sisteron and Digne, where the German garrison gives itself up to the FFI. French troops close on Toulon and Marseille." },
    { date: "1944-08-28", title: "Toulon and Marseille", text: "Both ports surrender to the French on the 28th. The Germans fight their way north past Montélimar; Grenoble has been free since the 22nd, and the FFI rise in Lyon as the Germans leave it." },
    { date: "1944-09-04", title: "Lyon", text: "French troops enter Lyon on 3 September and Americans Bourg-en-Bresse on the 4th. The Germans fall back through Burgundy and the Doubs towards Belfort; Besançon falls on the 8th, and Dijon is abandoned." },
    { date: "1944-09-12", title: "The armies meet", text: "Forward units from the Riviera make contact with Patton's Third Army on 10 September; Vesoul falls on the 12th. The southern armies pass to SHAEF's command on the 15th." },
  ],
  data,
};

export default scene;
