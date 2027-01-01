/*
  The Allied invasion of Sicily (Operation Husky), 9 July – 17 August 1943
  (spec §11, "Operational"; plan Task 8i2).

  The anchor is Garland and Smyth's official history, Sicily and the
  Surrender of Italy (CMH 1965), read on HyperWar with its maps; places,
  dates and figures are theirs, with page or map numbers. The fronts are
  traced by hand from the book's maps at about 2–5 km, with the coast left to
  the land layer (the rings run over the sea and the fill is clipped to the
  land), so they are approximate:
  - 10 July: the three American beachheads from the inset "Seventh Army Gains,
    10 July 1943" on map IV, and the British from map 1 and p. 123 ("from north
    of Syracuse on the east coast, west to Floridia, thence southward roughly
    paralleling Highway 115");
  - 12 July: "15th Army Group front, evening, 12 Jul" on map VII, with
    Augusta, entered on the 12th (p. 191);
  - 23 July: "Fifteenth AG front, evening, 23 Jul" on maps 3 and 7;
  - 10 August: "Fifteenth AG front, evening, 10 Aug" on map 7;
  - 15 August: the German withdrawal line 3, "reached 15 Aug", on map IX;
  - 17 August: the whole island.
  The toe of Calabria, across the strait, is not shaded.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import { SICILY_LAND } from "./geo/invasion-of-sicily";
import { ring, rev } from "./geo/i2-helpers";

const GS = "Garland and Smyth, Sicily and the Surrender of Italy (CMH 1965)";
const GS_URL = "https://www.ibiblio.org/hyperwar/USA/USA-MTO-Sicily/";
const WP = "Wikipedia, 'Allied invasion of Sicily'";

/* ------------------------------------------------- the sea round Sicily */

// Points at sea, clockwise from the west; the strait points pass between Sicily and Calabria.
const W: LonLat[] = [[12.21, 37.55], [12.21, 38.3]];
const N1: LonLat = [13.0, 38.32];
const N2: LonLat = [14.0, 38.12];
const N3: LonLat = [14.7, 38.24];
const N4: LonLat = [15.24, 38.33];
const N5: LonLat = [15.55, 38.34];
const STRAIT: LonLat[] = [[15.67, 38.28], [15.635, 38.252], [15.598, 38.232], [15.59, 38.2], [15.57, 38.12], [15.56, 38.0]];
const E1: LonLat = [15.4, 37.75];
const E2: LonLat = [15.25, 37.45];
const E3: LonLat = [15.35, 37.2];
const E4: LonLat = [15.45, 37.0];
const SOUTH: LonLat[] = [[15.25, 36.55], [14.6, 36.6], [14.25, 36.85], [13.9, 36.98], [13.5, 37.2], [12.9, 37.45]];

/* ----------------------------------------------------------- the fronts */

// 10 July, evening (map IV inset; map 1; p. 123): each line runs from the sea round the beachhead to the sea.
const LICATA: LonLat[] = [[13.74, 37.12], [13.76, 37.18], [13.84, 37.21], [13.94, 37.2], [14.03, 37.16], [14.06, 37.07]];
const GELA: LonLat[] = [[14.17, 37.03], [14.19, 37.1], [14.27, 37.12], [14.35, 37.07], [14.43, 37.03], [14.5, 36.98], [14.56, 36.93], [14.57, 36.86], [14.55, 36.74]];
const EIGHTH: LonLat[] = [[14.88, 36.68], [14.9, 36.76], [14.97, 36.8], [15.05, 36.88], [15.1, 36.97], [15.13, 37.06], [15.19, 37.12], [15.21, 37.14], [15.27, 37.135]];
// 12 July, evening (map VII): Palma di Montechiaro, north of Canicattì, Riesi, Butera, Niscemi, Biscari, Chiaramonte, Palazzolo Acreide, Melilli, Augusta.
const F12: LonLat[] = [[13.7, 37.14], [13.8, 37.35], [13.96, 37.375], [14.05, 37.34], [14.1, 37.26], [14.21, 37.19], [14.3, 37.12], [14.48, 37.02], [14.71, 37.03], [14.85, 37.06], [15.01, 37.12], [15.18, 37.19], [15.2, 37.27], [15.3, 37.28]];
// 23 July, evening (maps 3 and 7): the north coast east of Campofelice, Petralia, west of Gangi, Enna, Leonforte, the Dittaino, the Simeto south of Catania.
const F23: LonLat[] = [[13.96, 38.07], [13.95, 37.95], [13.98, 37.88], [14.06, 37.84], [14.12, 37.8], [14.18, 37.79], [14.2, 37.7], [14.27, 37.62], [14.33, 37.6], [14.42, 37.62], [14.5, 37.57], [14.6, 37.55], [14.75, 37.47], [14.9, 37.42], [15.0, 37.4], [15.13, 37.4]];
// 10 August, evening (map 7): west of Cape Orlando and Tortorici, east of Cesarò and Bronte, round the south of Etna to the coast north of Acireale.
const F10: LonLat[] = [[14.72, 38.2], [14.73, 38.1], [14.74, 38.0], [14.73, 37.95], [14.76, 37.86], [14.8, 37.82], [14.86, 37.82], [14.87, 37.75], [14.92, 37.69], [15.0, 37.66], [15.08, 37.68], [15.13, 37.66], [15.25, 37.66]];
// 15 August (map IX, line 3): Spadafora to Scaletta.
const F15: LonLat[] = [[15.39, 38.28], [15.4, 38.21], [15.42, 38.16], [15.44, 38.1], [15.46, 38.05], [15.53, 38.04]];

const NORTH_ROUND: LonLat[] = [...W, N1, N2, N3, N4, N5, ...STRAIT];

const ALLIES_10: LonLat[][] = [
  ring(LICATA, [[13.9, 37.04]]),
  ring(GELA, [[14.35, 36.85]]),
  ring(EIGHTH, [[15.4, 37.0], [15.2, 36.6], [14.88, 36.64]]),
];
const AXIS_10 = ring(NORTH_ROUND, [E1, E2, E3], rev(EIGHTH), [[14.7, 36.67]], rev(GELA), rev(LICATA), SOUTH.slice(4));
const ALLIES_12 = ring(F12, [E3, E4], SOUTH.slice(0, 3));
const AXIS_12 = ring(NORTH_ROUND, [E1, E2], rev(F12), SOUTH.slice(4));
const ALLIES_23 = ring(F23, [E3, E4], SOUTH, W, [N1]);
const AXIS_23 = ring(F23.slice(0, 1), [[14.1, 38.12], N3, N4, N5], STRAIT, [E1, E2], rev(F23));
const ALLIES_10A = ring(F10, [E2, E3, E4], SOUTH, W, [N1, N2, [14.5, 38.12]]);
const AXIS_10A = ring(F10.slice(0, 1), [[14.9, 38.24], N4, N5], STRAIT, [E1], rev(F10));
const ALLIES_15 = ring(F15.slice(-1), [STRAIT[5], E1, E2, E3, E4], SOUTH, W, [N1, N2, N3, N4], F15.slice(0, -1));
// Set a hair (about 200 m) inside the 10 August ground, so the morph sees the small ring inside the big one rather than on its edge.
const AXIS_15 = ring(F15.slice(0, 1), [[15.55, 38.337]], STRAIT.slice(0, 5).map(([x, y]): LonLat => [x - 0.002, y]), rev(F15));
const ALLIES_17 = ring(NORTH_ROUND, [E1, E2, E3, E4], SOUTH);

const data: OperationalData = {
  bbox: { lon0: 12.2, lon1: 16.0, lat0: 36.5, lat1: 38.4 },
  land: SICILY_LAND,
  rivers: [
    // Traced by hand from maps VII and IX, approximate.
    [[14.83, 37.86], [14.84, 37.72], [14.86, 37.6], [14.9, 37.5], [14.98, 37.44], [15.09, 37.4]],
    [[14.15, 37.75], [14.17, 37.55], [14.12, 37.38], [14.05, 37.22], [13.95, 37.1]],
  ],
  labels: [
    { text: "Tyrrhenian Sea", at: [13.4, 38.33], kind: "sea" },
    { text: "Ionian Sea", at: [15.62, 37.45], kind: "sea" },
    { text: "Strait of Sicily", at: [12.9, 36.8], kind: "sea" },
    { text: "Mount Etna", at: [14.99, 37.75], kind: "region" },
    { text: "Calabria", at: [15.88, 38.15], kind: "region" },
  ],
  cities: [
    { name: "Palermo", at: [13.36, 38.12] },
    { name: "Messina", at: [15.55, 38.19] },
    { name: "Catania", at: [15.09, 37.5] },
    { name: "Syracuse", at: [15.29, 37.07] },
    { name: "Augusta", at: [15.22, 37.23] },
    { name: "Gela", at: [14.25, 37.07] },
    { name: "Licata", at: [13.94, 37.1] },
    { name: "Agrigento", at: [13.58, 37.31] },
    { name: "Enna", at: [14.28, 37.57] },
    { name: "Troina", at: [14.6, 37.78] },
    { name: "Randazzo", at: [14.95, 37.88] },
    { name: "Trapani", at: [12.51, 38.02] },
    { name: "Reggio di Calabria", at: [15.65, 38.11] },
  ],
  phases: [
    {
      date: "1943-07-10",
      source: `${GS}, map IV (inset "Seventh Army Gains, 10 July 1943"), map 1 and p. 123; traced by hand, approximate`,
      front: { allies: ALLIES_10, axis: [AXIS_10] },
      moves: [
        { force: "allies", formation: "US 3d Division inland from Licata", path: [[13.94, 37.0], [13.94, 37.1], [13.92, 37.18]] },
        { force: "allies", formation: "US 1st Division ashore at Gela", path: [[14.25, 36.98], [14.26, 37.07], [14.32, 37.09]] },
        { force: "allies", formation: "US 45th Division towards Vittoria and Comiso", path: [[14.4, 36.86], [14.5, 36.93], [14.56, 36.94]] },
        { force: "allies", formation: "British 5th Division north to Syracuse", path: [[15.22, 36.94], [15.22, 37.02], [15.27, 37.07]] },
        { force: "axis", formation: "Hermann Göring Division against the Gela beachhead", path: [[14.51, 37.24], [14.42, 37.14], [14.33, 37.09]] },
      ],
      battles: [
        { name: "The Seventh Army's landings", at: [14.25, 37.05], date: "1943-07-10", ref: "sicily", text: "The US 3d, 1st and 45th Divisions landed at Licata, Gela and Scoglitti before dawn, after the night's paratroop drops inland.", source: `${GS}, map IV` },
        { name: "The Eighth Army's landings", at: [15.05, 36.76], date: "1943-07-10", text: "The British 5th, 50th and 51st Divisions and the 1st Canadian Division landed between Cassibile and the Pachino peninsula; the 5th held Cassibile by 0800.", source: `${GS}, map 1 and p. 121` },
        { name: "Ponte Grande and Syracuse", kind: "occupation", at: [15.27, 37.05], date: "1943-07-09", to: "1943-07-10", text: "Eight officers and sixty-five men of the British air-landing force seized Ponte Grande; overrun at 1530, the bridge was retaken intact by the 5th Division, which went on unopposed into Syracuse.", source: `${GS}, pp. 121–123` },
        { name: "Counterattack at Gela", at: [14.31, 37.08], date: "1943-07-11", text: "The Hermann Göring Division's tanks and the Livorno Division attacked the Gela beachhead; the attack failed short of the beaches, and that afternoon Guzzoni called it off.", source: `${GS}, pp. 163–172 and map V` },
      ],
    },
    {
      date: "1943-07-12",
      source: `${GS}, map VII ("15th Army Group front, evening, 12 Jul") and p. 191 (Augusta); traced by hand, approximate`,
      front: { allies: [ALLIES_12], axis: [AXIS_12] },
      moves: [
        { force: "allies", formation: "US 3d Division west on Agrigento", path: [[13.8, 37.25], [13.68, 37.3], [13.6, 37.33]] },
        { force: "allies", formation: "British XIII Corps north to Lentini and the Simeto", path: [[15.18, 37.24], [15.02, 37.3], [15.06, 37.38]] },
        { force: "allies", formation: "US Provisional Corps across western Sicily to Palermo", path: [[13.6, 37.45], [13.4, 37.7], [13.36, 38.06]] },
        { force: "allies", formation: "US II Corps north through Caltanissetta and Enna", path: [[14.1, 37.3], [14.1, 37.5], [14.12, 37.72]] },
      ],
      battles: [
        { name: "Augusta", kind: "occupation", at: [15.22, 37.23], date: "1943-07-12", text: "Group Schmalz fell back to a line centred on Lentini in the night of 11 July, uncovering the port; British troops entered Augusta on the 12th.", source: `${GS}, p. 191` },
        { name: "Primosole bridge", at: [15.06, 37.4], date: "1943-07-13", to: "1943-07-17", text: "British paratroopers dropped on the bridge over the Simeto seven miles south of Catania on the night of 13 July; the 50th Division joined them, but its attacks across the river up to the night of the 17th failed to break the Catania defences.", source: `${GS}, pp. 218–219` },
        { name: "Agrigento", kind: "surrender", at: [13.58, 37.31], date: "1943-07-16", text: "After a day of naval and ground bombardment, Colonel de Laurentiis surrendered Agrigento to the US 7th Infantry; Porto Empedocle fell to the Rangers.", source: `${GS}, pp. 229–230` },
        { name: "Palermo", kind: "surrender", at: [13.36, 38.12], date: "1943-07-22", text: "On the evening of 22 July General Molinero, commander of Port Defence 'N', surrendered the city, and General Keyes formally accepted its surrender at the royal palace.", source: `${GS}, pp. 253–254` },
      ],
    },
    {
      date: "1943-07-23",
      source: `${GS}, maps 3 and 7 ("Fifteenth AG front, evening, 23 Jul"); traced by hand, approximate`,
      front: { allies: [ALLIES_23], axis: [AXIS_23] },
      moves: [
        { force: "allies", formation: "US 45th, later 3d Division east along the north coast", path: [[14.0, 38.0], [14.3, 38.0], [14.58, 38.04]] },
        { force: "allies", formation: "US 1st Division east along Highway 120 towards Randazzo", path: [[14.22, 37.78], [14.4, 37.76], [14.71, 37.84], [14.95, 37.88]] },
        { force: "allies", formation: "1st Canadian Division east through Agira towards Regalbuto", path: [[14.42, 37.62], [14.52, 37.62], [14.63, 37.58]] },
        { force: "allies", formation: "British 78th Division on Centuripe and Adrano", path: [[14.7, 37.55], [14.75, 37.62], [14.83, 37.67]] },
      ],
      battles: [
        { name: "Troina", at: [14.6, 37.78], date: "1943-08-01", to: "1943-08-06", text: "The US 1st Division, with a Tabor of Moroccan Goums under its command from 1 August, fought six days for Troina; the 15th Panzer Grenadier Division left it in the night of 5–6 August.", source: `${GS}, pp. 333, 345–347` },
        { name: "Catania", kind: "occupation", at: [15.09, 37.5], date: "1943-08-05", text: "The British 50th Division entered Catania as Hube's front pulled back.", source: `${GS}, p. 357` },
      ],
    },
    {
      date: "1943-08-10",
      source: `${GS}, map 7 ("Fifteenth AG front, evening, 10 Aug"); traced by hand, approximate`,
      front: { allies: [ALLIES_10A], axis: [AXIS_10A] },
      moves: [
        { force: "allies", formation: "US 3d Division east along the north coast", path: [[14.7, 38.15], [14.85, 38.14], [15.0, 38.12]] },
        { force: "allies", formation: "US 9th Division and British 78th Division on Randazzo", path: [[14.78, 37.84], [14.88, 37.87], [14.95, 37.88]] },
        { force: "allies", formation: "British 50th Division up the east coast", path: [[15.18, 37.65], [15.22, 37.75], [15.28, 37.84]] },
        { force: "axis", formation: "German and Italian troops ferried across the strait (Operation Lehrgang)", path: [[15.5, 38.15], [15.6, 38.17], [15.7, 38.2]] },
      ],
      battles: [
        { name: "Brolo", at: [14.83, 38.15], date: "1943-08-11", to: "1943-08-12", text: "Colonel Bernard's reinforced battalion of the US 30th Infantry put to sea at Caronia and landed behind the German line at Brolo about 0100 on 11 August; it fought for Monte Cipolla through 11–12 August until the 3d Division reached it.", source: `${GS}, ch. XX, pp. 388–405` },
        { name: "Randazzo", kind: "occupation", at: [14.95, 37.88], date: "1943-08-13", text: "General Rodt pulled his troops out of Randazzo in the evening of 12 August. American patrols and an infantry battalion entered the shattered town early on the 13th, and the British 78th Division arrived soon after.", source: `${GS}, p. 386` },
      ],
    },
    {
      date: "1943-08-15",
      source: `${GS}, map IX (German withdrawal line 3, "reached 15 Aug", Spadafora to Scaletta); approximate`,
      front: { allies: [ALLIES_15], axis: [AXIS_15] },
      moves: [
        { force: "allies", formation: "US 3d Division and the 157th Infantry towards Messina", path: [[15.25, 38.18], [15.38, 38.22], [15.5, 38.2]] },
        { force: "allies", formation: "British commandos landed near Scaletta, north up the coast", path: [[15.43, 38.0], [15.46, 38.06], [15.52, 38.14]] },
        { force: "axis", formation: "The last German rear guards across the strait", path: [[15.52, 38.17], [15.6, 38.17], [15.69, 38.15]] },
      ],
      battles: [],
    },
    {
      date: "1943-08-17",
      source: `${GS}, p. 416 (Messina entered early on 17 August, the Germans gone); the whole island`,
      front: { allies: [ALLIES_17] },
      moves: [],
      battles: [
        { name: "Messina", kind: "occupation", at: [15.55, 38.19], date: "1943-08-17", text: "Patrols of the 7th Infantry and the 157th Infantry entered Messina early on 17 August against occasional rifle fire; Hube had reported Operation Lehrgang completed at 0635. A British column arrived just after Patton had accepted the city's surrender.", source: `${GS}, pp. 416–417` },
      ],
    },
  ],
  hqs: [
    { force: "axis", name: "Italian Sixth Army headquarters (Guzzoni), near Enna", label: "Sixth Army", at: [14.28, 37.57], from: "1943-07-09", to: "1943-07-11", source: `${GS}, p. 84 (Guzzoni's headquarters near Enna) and p. 164 (Guzzoni at his headquarters in Enna on 11 July); its later moves are not given` },
    { force: "allies", name: "US Seventh Army command post, Gela", label: "Seventh Army", at: [14.26, 37.07], from: "1943-07-12", to: "1943-07-12", source: `${GS}, p. 205 (Patton opened the first Seventh Army command post on Sicily at the eastern edge of Gela late on 12 July; the days after are not given)` },
  ],
  bases: [],
  civilians: [
    { kind: "bombed", name: "Troina", at: [14.6, 37.78], date: "1943-08-01", to: "1943-08-06", text: "Troina was in ruins when the Americans entered it. Only several hundred inhabitants remained, most having fled to the hills; 150 dead, civilians as well as German and Italian soldiers, lay in its streets and houses.", source: `${GS}, p. 347` },
  ],
};

const scene: Scene = {
  id: "invasion-of-sicily",
  kind: "operational",
  forces: recordById("invasion-of-sicily")!.forces,
  sources: [
    {
      title: "Sicily and the Surrender of Italy (United States Army in World War II: The Mediterranean Theater of Operations)",
      author: "Albert N. Garland and Howard McGaw Smyth",
      year: 1965,
      kind: "official",
      page: "maps 1, 3, 7, IV, VII and IX; pp. 84, 121–123, 163–172, 191, 205, 218–219, 229–230, 253–254, 281, 333–357, 388–417; read in the HyperWar edition with the book's page numbers",
      url: GS_URL,
    },
    { title: "Allied invasion of Sicily", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Allied_invasion_of_Sicily" },
    { title: "Biscari massacre", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Biscari_massacre" },
  ],
  summary:
    "On 10 July 1943 the Allied 15th Army Group landed on Sicily's south-east corner: Patton's US Seventh Army between Licata and Scoglitti, Montgomery's British Eighth Army, with the 1st Canadian Division, between Cassibile and the Pachino peninsula. In 38 days the Americans swept western Sicily and took Palermo, the British and Canadians fought up the east coast and round Etna, and both armies closed on Messina as the Germans and Italians ferried their troops to the mainland.",
  outcome:
    "Allied victory. The campaign cost the Allies fewer than 20,000 men: 7,402 in the Seventh Army and 11,843 in the Eighth. The Axis lost 12,000 Germans dead and captured and 147,000 Italians dead, wounded and captured (Garland and Smyth, p. 417). But the Italians took 70,000–75,000 men across the strait (p. 410) and the Germans 39,569, with 9,605 vehicles (p. 416, n. 21). On 14 July, near Biscari airfield, men of the US 180th Infantry killed 73 Italian and German prisoners in two incidents; a sergeant was convicted of murder and a captain acquitted (Wikipedia, 'Biscari massacre').",
  aftermath:
    "The landings and the bombing of Italian cities led directly to Mussolini's overthrow on 25 July (Garland and Smyth, pp. 281, 417). Italy signed an armistice at Cassibile on 3 September; the Eighth Army crossed the strait the same day, and the Fifth Army landed at Salerno on the 9th.",
  civilians:
    "Sicily's towns were bombed and shelled throughout the campaign. At Troina, taken on 6 August, 150 dead, civilians and soldiers, lay in the streets, and most of the people had fled to the hills (Garland and Smyth, p. 347).",
  phases: [
    { date: "1943-07-10", title: "The landings", text: "After the night's airborne drops, seven divisions land along 100 miles of coast. Syracuse falls to the British in the evening. On the 11th the Hermann Göring Division's tanks counterattack at Gela and are stopped short of the beaches." },
    { date: "1943-07-12", title: "Augusta and the Catania plain", text: "Patton moves his command post ashore to Gela. The British take Augusta and try to break into the Catania plain at the Primosole bridge (13–17 July) but are held. The Americans take Agrigento on the 16th, turn west across Sicily, and Palermo surrenders on the 22nd." },
    { date: "1943-07-23", title: "The Etna line", text: "Western Sicily is cleared. The Axis holds the north-east behind the Etna line. Mussolini is deposed on 25 July. The Americans fight east along the north coast and Highway 120, and take Troina after six days on 6 August; the British enter Catania on the 5th." },
    { date: "1943-08-10", title: "Lehrgang", text: "From 11 August the Germans and Italians ferry their troops across the Strait of Messina each night. A battalion lands behind the German line at Brolo; Randazzo falls on the 13th." },
    { date: "1943-08-15", title: "The race to Messina", text: "The rear guards fall back line by line. American troops push along the north coast and British commandos land near Scaletta on the east coast." },
    { date: "1943-08-17", title: "Messina", text: "American patrols enter Messina early on the 17th, about two hours after the last Germans have left. The campaign is over." },
  ],
  data,
};

export default scene;
