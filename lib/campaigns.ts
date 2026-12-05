/**
 * The campaigns the home page map can show. Each is real geography (longitude
 * and latitude), real objectives, and the formations and equipment that
 * fought there. The first faction on the site plays the Allies, the second
 * the Axis, in every campaign.
 *
 * Map units: every campaign is projected so its battle area is 0.85 units
 * wide, which keeps speeds and ranges in the simulation comparable.
 */
import type { ArtilleryModel, PlaneModel, TruckModel, UnitKind, VehicleModel, VesselModel } from "@/components/war-art";

export type LonLat = [number, number];
export type Side = 0 | 1;
export type CampaignId = "normandy" | "alamein" | "kursk" | "ardennes" | "iwojima";

export type Town = { id: string; name: string; at: LonLat; objective?: boolean; held?: Side };
export type Beach = { name: string; nation: string; shore: LonLat; from: LonLat; to: LonLat };
export type Armour = { model: VehicleModel; unit: string; nation?: string };
export type Infantry = { kind: UnitKind; short: string; unit: string; nation?: string };
export type Battery = { model: ArtilleryModel; unit: string; at: LonLat };
export type Start = { side: Side; at: string | LonLat; armour?: Armour; infantry?: Infantry };
/** A craft that patrols a stretch of sea and attacks the other side's shipping with torpedoes. */
export type Vessel = { side: Side; model: VesselModel; name: string; cls: string; path: LonLat[] };
/** A train shuttling along part of one of the campaign's railway lines (`span` is a fraction of its length). */
export type Train = { side: Side; rail: number; span: [number, number]; name: string; unit: string; nation: "de" | "uk" | "us" | "su" };
/** Where a side's supply trucks come from, and who drives them. */
export type Supply = { model: TruckModel; unit: string; depot: LonLat };
/**
 * A raid behind the lines by special forces: jeeps or a party on foot follow
 * `path`, and at its end do what `done` says ({town} is the nearest town).
 */
export type Raid = { side: Side; kind: "jeeps" | "party"; jeep?: "us" | "sas"; name: string; short: string; path: LonLat[]; start: string; done: string };

export type Campaign = {
  id: CampaignId;
  name: string;
  operation: string;
  date: { day: number; month: string; year: number; hour: number; minute: number };
  terrain: "temperate" | "desert" | "steppe" | "snow" | "volcanic";
  weather?: "snow" | "dust";
  bbox: { lon0: number; lon1: number; lat0: number; lat1: number };
  /** Land polygons drawn over the sea. Without any, the whole map is land. */
  land: LonLat[][];
  rivers: LonLat[][];
  roads: string[][];
  rail?: LonLat[][];
  woods: [LonLat, number, number][];
  marsh: [LonLat, number, number][];
  depressions?: LonLat[][];
  minefields?: LonLat[][];
  ridges?: LonLat[][];
  runways?: [LonLat, LonLat][];
  craters?: [LonLat, number][];
  borders?: LonLat[][];
  labels: { text: string; at: LonLat; kind: "sea" | "region" | "country" }[];
  towns: Town[];
  beaches?: Beach[];
  hq: LonLat[];
  entry: { 0: { beaches: true } | { points: LonLat[] }; 1: { beaches: true } | { points: LonLat[] } };
  fleet?: { from: LonLat; to: LonLat; ships: { name: string; cls: string; model: "battleship" | "cruiser" | "destroyer" }[]; craft: string };
  armour: { 0: Armour[]; 1: Armour[] };
  infantry: { 0: Infantry[]; 1: Infantry[] };
  /** Aircraft each side flies; `units` names the unit flying a model in this campaign. */
  air: { 0: PlaneModel[]; 1: PlaneModel[]; bomber?: PlaneModel; units?: Partial<Record<PlaneModel, string>> };
  artillery: { 0: Battery[]; 1: Battery[] };
  start: Start[];
  navy?: Vessel[];
  trains?: Train[];
  supply?: { 0?: Supply; 1?: Supply };
  raids?: Raid[];
  opening: string;
};

/* --------------------------------------------------------------- projection */

export type Projector = {
  project(ll: LonLat): { x: number; y: number };
  unproject(x: number, y: number): LonLat;
  /** Battle area in map units. */
  box: { x0: number; x1: number; y0: number; y1: number };
};

export function projector(c: Campaign): Projector {
  const { lon0, lon1, lat0, lat1 } = c.bbox;
  const lonC = (lon0 + lon1) / 2;
  const latC = (lat0 + lat1) / 2;
  const cos = Math.cos((latC * Math.PI) / 180);
  const k = 0.85 / ((lon1 - lon0) * cos);
  const project = ([lon, lat]: LonLat) => ({ x: (lon - lonC) * cos * k, y: (latC - lat) * k });
  const h = ((lat1 - lat0) * k) / 2;
  return {
    project,
    unproject: (x, y) => [x / (cos * k) + lonC, latC - y / k],
    box: { x0: -0.425, x1: 0.425, y0: -h, y1: h }
  };
}

export type Fit = { s: number; tx: number; ty: number };

/** Scale and offset so the battle area fills the open part of the hero. */
export function fitTo(p: Projector, W: number, H: number): Fit {
  const wide = W >= 1024;
  const left = wide ? Math.max(0, (W - 1280) / 2) + 32 + 544 + 40 : 12;
  const right = W - (wide ? 28 : 12);
  const top = wide ? 20 : 12;
  const bottom = H - (wide ? 20 : 12);
  const { x0, x1, y0, y1 } = p.box;
  const s = Math.min((right - left) / (x1 - x0), (bottom - top) / (y1 - y0));
  return { s, tx: (left + right) / 2 - ((x0 + x1) / 2) * s, ty: (top + bottom) / 2 - ((y0 + y1) / 2) * s };
}

/** Graticule step (degrees) that gives a handful of lines across the view. */
export function graticuleStep(c: Campaign) {
  const span = (c.bbox.lon1 - c.bbox.lon0) * 3;
  for (const step of [1, 0.5, 0.25, 1 / 6, 0.1, 1 / 12, 0.05, 1 / 30, 0.02, 1 / 60, 0.01, 1 / 120])
    if (span / step >= 6) return step;
  return 1 / 240;
}

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** The campaign clock, `minutes` after it opens: "6 June 1944, 06:30". */
export function formatClock(c: Campaign, minutes = 0) {
  const d = new Date(Date.UTC(c.date.year, MONTHS.indexOf(c.date.month), c.date.day, c.date.hour, c.date.minute) + Math.floor(minutes) * 60_000);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${hh}:${mm}`;
}

/** A position the way a period map margin gives it. Small maps get tenths of a minute. */
export function formatLonLat([lon, lat]: LonLat, fine = false) {
  return `${formatDeg(lat, "lat", fine)} ${formatDeg(lon, "lon", fine)}`;
}

export function formatDeg(v: number, axis: "lat" | "lon", fine = false) {
  const a = Math.abs(v);
  let d = Math.floor(a);
  const unit = fine ? 10 : 1;
  let m = Math.round((a - d) * 60 * unit) / unit;
  if (m >= 60) {
    d += 1;
    m = 0;
  }
  const mm = fine ? m.toFixed(1).padStart(4, "0") : String(m).padStart(2, "0");
  const h = axis === "lat" ? (v >= 0 ? "N" : "S") : v >= 0 ? "E" : "W";
  return `${d}°${mm}′${h}`;
}

/* ================================================================ campaigns */

const NORMANDY: Campaign = {
  id: "normandy",
  name: "Normandy",
  operation: "Operation Overlord",
  date: { day: 6, month: "June", year: 1944, hour: 6, minute: 30 },
  terrain: "temperate",
  bbox: { lon0: -1.38, lon1: -0.1, lat0: 48.99, lat1: 49.56 },
  // Paris–Cherbourg main line, and the branch from Lison to Saint-Lô.
  rail: [
    [[-1.62, 49.64], [-1.47, 49.51], [-1.33, 49.36], [-1.245, 49.303], [-1.1, 49.27], [-0.97, 49.25], [-0.703, 49.277], [-0.5, 49.23], [-0.37, 49.183], [-0.1, 49.16], [0.226, 49.146]],
    [[-0.97, 49.25], [-1.09, 49.116], [-1.2, 49.0]]
  ],
  land: [
    [
      [-1.57, 48.5], [-1.57, 48.7], [-1.6, 48.84], [-1.58, 48.95], [-1.6, 49.05], [-1.62, 49.15], [-1.64, 49.22],
      [-1.72, 49.3], [-1.8, 49.37], [-1.84, 49.45], [-1.88, 49.53], [-1.86, 49.6], [-1.94, 49.66], [-1.95, 49.72],
      [-1.88, 49.72], [-1.78, 49.68], [-1.7, 49.68], [-1.62, 49.65], [-1.52, 49.67], [-1.47, 49.69], [-1.36, 49.7],
      [-1.27, 49.69], [-1.23, 49.62], [-1.26, 49.58], [-1.27, 49.53], [-1.25, 49.48], [-1.2, 49.44], [-1.17, 49.41],
      [-1.14, 49.37], [-1.17, 49.35], [-1.13, 49.34], [-1.08, 49.36], [-1.04, 49.39], [-0.99, 49.4], [-0.93, 49.385],
      [-0.87, 49.372], [-0.82, 49.36], [-0.75, 49.352], [-0.68, 49.346], [-0.62, 49.342], [-0.55, 49.344], [-0.47, 49.338],
      [-0.4, 49.328], [-0.33, 49.302], [-0.27, 49.29], [-0.24, 49.284], [-0.2, 49.29], [-0.12, 49.3], [-0.05, 49.32],
      [0.05, 49.36], [0.15, 49.415], [0.23, 49.42], [0.3, 49.43], [0.45, 49.44], [0.45, 49.46], [0.2, 49.48],
      [0.1, 49.49], [0.07, 49.55], [0.15, 49.68], [0.2, 49.78], [0.3, 49.9], [1.6, 49.9], [1.6, 48.5]
    ],
    [[-2.24, 49.2], [-2.18, 49.17], [-2.02, 49.17], [-2.0, 49.2], [-2.05, 49.25], [-2.2, 49.25]],
    [[-2.67, 49.42], [-2.52, 49.42], [-2.5, 49.5], [-2.6, 49.5]],
    [[-2.24, 49.71], [-2.15, 49.71], [-2.16, 49.73], [-2.22, 49.73]]
  ],
  rivers: [
    [[-0.4, 48.92], [-0.45, 49.05], [-0.42, 49.12], [-0.37, 49.18], [-0.33, 49.21], [-0.28, 49.24], [-0.25, 49.27], [-0.24, 49.284]],
    [[-1.09, 48.95], [-1.09, 49.116], [-1.12, 49.2], [-1.1, 49.27], [-1.12, 49.335]],
    [[-1.42, 49.39], [-1.32, 49.34], [-1.245, 49.303], [-1.18, 49.33], [-1.15, 49.35]],
    [[-1.3, 49.2], [-1.27, 49.26], [-1.245, 49.303]],
    [[-0.7, 49.277], [-0.82, 49.3], [-0.95, 49.31], [-1.1, 49.325]],
    [[-0.68, 49.08], [-0.62, 49.176], [-0.55, 49.26], [-0.46, 49.333]],
    [[-0.12, 48.95], [-0.12, 49.2], [-0.1, 49.29]]
  ],
  roads: [
    ["cherbourg", "valognes", "sme", "carentan", "isigny", "bayeux", "caen", "lisieux"],
    ["carentan", "stlo", "villers", "caen", "ouistreham"],
    ["bayeux", "tilly", "villers"],
    ["bayeux", "stlo", "coutances"],
    ["caen", "pegasus", "ouistreham"],
    ["caen", "falaise"],
    ["bayeux", "arromanches"]
  ],
  woods: [[[-0.89, 49.19], 0.07, 0.03], [[-0.82, 49.03], 0.05, 0.02], [[-0.45, 49.07], 0.04, 0.018]],
  marsh: [[[-1.27, 49.33], 0.08, 0.03], [[-1.14, 49.29], 0.05, 0.02]],
  labels: [
    { text: "English Channel", at: [-0.82, 49.63], kind: "sea" },
    { text: "Baie de Seine", at: [-0.2, 49.43], kind: "sea" }
  ],
  towns: [
    { id: "cherbourg", name: "Cherbourg", at: [-1.62, 49.64] },
    { id: "valognes", name: "Valognes", at: [-1.47, 49.51] },
    { id: "sme", name: "Sainte-Mère-Église", at: [-1.316, 49.408], objective: true, held: 0 },
    { id: "carentan", name: "Carentan", at: [-1.245, 49.303], objective: true, held: 1 },
    { id: "isigny", name: "Isigny", at: [-1.1, 49.318] },
    { id: "stlo", name: "Saint-Lô", at: [-1.09, 49.116], objective: true, held: 1 },
    { id: "bayeux", name: "Bayeux", at: [-0.703, 49.277], objective: true, held: 1 },
    { id: "tilly", name: "Tilly-sur-Seulles", at: [-0.62, 49.176], objective: true, held: 1 },
    { id: "villers", name: "Villers-Bocage", at: [-0.655, 49.08], objective: true, held: 1 },
    { id: "caen", name: "Caen", at: [-0.37, 49.183], objective: true, held: 1 },
    { id: "pegasus", name: "Pegasus Bridge", at: [-0.274, 49.242], objective: true, held: 0 },
    { id: "ouistreham", name: "Ouistreham", at: [-0.25, 49.28] },
    { id: "arromanches", name: "Arromanches", at: [-0.62, 49.34] },
    { id: "lisieux", name: "Lisieux", at: [0.226, 49.146] },
    { id: "falaise", name: "Falaise", at: [-0.197, 48.895] },
    { id: "coutances", name: "Coutances", at: [-1.445, 49.048] }
  ],
  beaches: [
    { name: "Utah", nation: "US", shore: [-1.18, 49.415], from: [-1.215, 49.45], to: [-1.165, 49.395] },
    { name: "Omaha", nation: "US", shore: [-0.86, 49.369], from: [-0.93, 49.385], to: [-0.8, 49.358] },
    { name: "Gold", nation: "UK", shore: [-0.58, 49.343], from: [-0.66, 49.344], to: [-0.5, 49.341] },
    { name: "Juno", nation: "UK", shore: [-0.43, 49.336], from: [-0.49, 49.338], to: [-0.37, 49.322] },
    { name: "Sword", nation: "UK", shore: [-0.31, 49.297], from: [-0.35, 49.308], to: [-0.26, 49.288] }
  ],
  hq: [[-1.06, 49.585], [-0.88, 49.0], [-1.37, 49.16], [-1.28, 49.05], [-0.55, 49.62], [-1.5, 49.3]],
  entry: { 0: { beaches: true }, 1: { points: [[-1.05, 48.97], [-0.66, 48.97], [-0.3, 48.97]] } },
  fleet: {
    from: [-1.12, 49.5],
    to: [-0.4, 49.485],
    ships: [
      { name: "USS Texas", cls: "Battleship, US Navy", model: "battleship" },
      { name: "HMS Belfast", cls: "Light cruiser, Royal Navy", model: "cruiser" },
      { name: "HMS Warspite", cls: "Battleship, Royal Navy", model: "battleship" }
    ],
    craft: "LCVP (Higgins boat)"
  },
  armour: {
    0: [
      { model: "sherman", unit: "US 2nd Armored Division", nation: "US" },
      { model: "sherman", unit: "US 743rd Tank Battalion", nation: "US" },
      { model: "sherman", unit: "US 70th Tank Battalion", nation: "US" },
      { model: "firefly", unit: "UK 7th Armoured Division", nation: "UK" },
      { model: "firefly", unit: "4th/7th Royal Dragoon Guards", nation: "UK" },
      { model: "sherman", unit: "1st Hussars, 2nd Canadian Armoured Brigade", nation: "UK" }
    ],
    1: [
      { model: "panzer4", unit: "21. Panzer-Division" },
      { model: "panzer4", unit: "Panzer-Lehr-Division" },
      { model: "tiger", unit: "schwere Panzer-Abteilung 503" },
      { model: "panther", unit: "2. Panzer-Division" },
      { model: "stug3", unit: "Sturmgeschütz-Abteilung 1348" }
    ]
  },
  infantry: {
    0: [
      { kind: "abn", short: "101 Abn", unit: "US 101st Airborne Division", nation: "US" },
      { kind: "abn", short: "82 Abn", unit: "US 82nd Airborne Division", nation: "US" },
      { kind: "inf", short: "1 Inf", unit: "US 1st Infantry Division", nation: "US" },
      { kind: "inf", short: "29 Inf", unit: "US 29th Infantry Division", nation: "US" },
      { kind: "inf", short: "4 Inf", unit: "US 4th Infantry Division", nation: "US" },
      { kind: "inf", short: "50 Div", unit: "UK 50th (Northumbrian) Division", nation: "UK" },
      { kind: "inf", short: "3 Cdn", unit: "3rd Canadian Infantry Division", nation: "UK" },
      { kind: "inf", short: "3 Div", unit: "UK 3rd Infantry Division", nation: "UK" },
      { kind: "abn", short: "6 Abn", unit: "UK 6th Airborne Division", nation: "UK" }
    ],
    1: [
      { kind: "inf", short: "352 ID", unit: "352. Infanterie-Division" },
      { kind: "inf", short: "716 ID", unit: "716. Infanterie-Division" },
      { kind: "inf", short: "709 ID", unit: "709. Infanterie-Division" },
      { kind: "abn", short: "91 LLD", unit: "91. Luftlande-Division" },
      { kind: "abn", short: "FJR 6", unit: "Fallschirmjäger-Regiment 6" },
      { kind: "inf", short: "GR 916", unit: "Grenadier-Regiment 916" }
    ]
  },
  air: { 0: ["p51", "spitfire", "p47"], 1: ["bf109", "fw190"], bomber: "b17" },
  artillery: {
    0: [
      { model: "howitzer105", unit: "US 29th Division Artillery", at: [-0.93, 49.345] },
      { model: "pdr25", unit: "UK 90th Field Regiment, Royal Artillery", at: [-0.5, 49.318] }
    ],
    1: [
      { model: "flak88", unit: "Flak-Regiment 32", at: [-0.53, 49.12] },
      { model: "lefh18", unit: "352. Artillerie-Regiment", at: [-0.98, 49.2] }
    ]
  },
  start: [
    { side: 0, at: "Omaha", infantry: { kind: "inf", short: "1 Inf", unit: "US 1st Infantry Division" } },
    { side: 0, at: "Gold", infantry: { kind: "inf", short: "50 Div", unit: "UK 50th (Northumbrian) Division" } },
    { side: 0, at: "sme", infantry: { kind: "abn", short: "82 Abn", unit: "US 82nd Airborne Division" } },
    { side: 0, at: "pegasus", infantry: { kind: "abn", short: "6 Abn", unit: "UK 6th Airborne Division" } },
    { side: 0, at: "Utah", armour: { model: "sherman", unit: "US 70th Tank Battalion" } },
    { side: 0, at: "Juno", armour: { model: "sherman", unit: "1st Hussars, 2nd Canadian Armoured Brigade" } },
    { side: 1, at: "carentan", infantry: { kind: "abn", short: "FJR 6", unit: "Fallschirmjäger-Regiment 6" } },
    { side: 1, at: "bayeux", infantry: { kind: "inf", short: "352 ID", unit: "352. Infanterie-Division" } },
    { side: 1, at: "caen", infantry: { kind: "inf", short: "716 ID", unit: "716. Infanterie-Division" } },
    { side: 1, at: "stlo", infantry: { kind: "inf", short: "GR 916", unit: "Grenadier-Regiment 916" } },
    { side: 1, at: "caen", armour: { model: "panzer4", unit: "21. Panzer-Division" } },
    { side: 1, at: "villers", armour: { model: "tiger", unit: "schwere Panzer-Abteilung 503" } },
    { side: 1, at: "tilly", armour: { model: "panzer4", unit: "Panzer-Lehr-Division" } }
  ],
  navy: [
    { side: 1, model: "torpedoboat", name: "Jaguar", cls: "Raubtier-class torpedo boat, 5th Torpedo Boat Flotilla", path: [[-0.08, 49.47], [-0.3, 49.44], [-0.52, 49.45]] },
    { side: 1, model: "sboat", name: "S-boats of the 9th Flotilla", cls: "Schnellboot S-100 class, out of Cherbourg", path: [[-1.22, 49.56], [-1.08, 49.52], [-0.95, 49.47]] },
    { side: 1, model: "uboat", name: "U-984", cls: "Type VIIC U-boat with snorkel, Gruppe Landwirt", path: [[-0.55, 49.56], [-0.75, 49.54], [-0.92, 49.56]] }
  ],
  trains: [
    { side: 1, rail: 0, span: [0.45, 0.85], name: "Supply train", unit: "Deutsche Reichsbahn, for the 7th Army", nation: "de" },
    { side: 1, rail: 1, span: [0, 1], name: "Ammunition train", unit: "Deutsche Reichsbahn, for the 352nd Infantry Division", nation: "de" }
  ],
  supply: {
    0: { model: "cckw", unit: "Quartermaster truck company, First US Army", depot: [-0.86, 49.372] },
    1: { model: "opelblitz", unit: "Supply column, 352nd Infantry Division", depot: [-0.95, 48.99] }
  },
  raids: [
    {
      side: 0,
      kind: "party",
      name: "2nd Ranger Battalion",
      short: "2 RGR",
      path: [[-0.99, 49.46], [-0.989, 49.402], [-0.989, 49.396], [-0.982, 49.386]],
      start: "Rangers of the 2nd Ranger Battalion climb the cliffs at Pointe du Hoc",
      done: "Rangers find the 155 mm guns moved inland near {town} and wreck them with thermite"
    }
  ],
  opening: "Landings under way on Utah, Omaha, Gold, Juno and Sword"
};

const ALAMEIN: Campaign = {
  id: "alamein",
  name: "El Alamein",
  operation: "Operation Lightfoot",
  date: { day: 23, month: "October", year: 1942, hour: 21, minute: 40 },
  terrain: "desert",
  weather: "dust",
  bbox: { lon0: 28.45, lon1: 29.28, lat0: 30.33, lat1: 31.0 },
  land: [
    [
      [26.5, 29.0], [26.5, 31.3], [27.25, 31.36], [27.93, 31.08], [28.45, 31.03], [28.63, 30.97], [28.8, 30.915],
      [28.955, 30.845], [29.1, 30.83], [29.3, 30.86], [29.55, 30.95], [29.9, 31.12], [30.1, 31.25], [31.5, 31.4], [31.5, 29.0]
    ]
  ],
  rivers: [],
  roads: [["daba", "sidi", "eisa", "alamein", "east"], ["alamein", "ruweisat", "munassib", "himeimat"], ["alamein", "halfa"]],
  rail: [[[28.3, 31.02], [28.63, 30.955], [28.8, 30.9], [28.955, 30.83], [29.1, 30.815], [29.4, 30.84], [29.6, 30.9]]],
  woods: [],
  marsh: [],
  depressions: [[[27.9, 30.4], [28.3, 30.42], [28.55, 30.36], [28.75, 30.3], [29.0, 30.24], [29.2, 30.1], [29.3, 29.9], [27.9, 29.9]]],
  minefields: [
    [[28.83, 30.9], [28.82, 30.8], [28.85, 30.7], [28.86, 30.58], [28.8, 30.47], [28.74, 30.4]],
    [[28.76, 30.9], [28.75, 30.8], [28.78, 30.7], [28.79, 30.58], [28.73, 30.47], [28.66, 30.41]]
  ],
  ridges: [
    [[28.86, 30.73], [28.95, 30.725], [29.06, 30.72]],
    [[28.78, 30.8], [28.84, 30.79], [28.9, 30.785]],
    [[29.05, 30.665], [29.15, 30.67], [29.22, 30.66]]
  ],
  labels: [
    { text: "Mediterranean Sea", at: [28.62, 31.02], kind: "sea" },
    { text: "Qattara Depression", at: [28.42, 30.36], kind: "region" },
    { text: "Devil's Gardens", at: [28.71, 30.62], kind: "region" }
  ],
  towns: [
    { id: "daba", name: "El Daba", at: [28.45, 31.02] },
    { id: "sidi", name: "Sidi Abd el Rahman", at: [28.63, 30.955], objective: true, held: 1 },
    { id: "eisa", name: "Tel el Eisa", at: [28.8, 30.89], objective: true, held: 1 },
    { id: "kidney", name: "Kidney Ridge", at: [28.83, 30.835], objective: true, held: 1 },
    { id: "miteiriya", name: "Miteiriya Ridge", at: [28.86, 30.78], objective: true, held: 1 },
    { id: "alamein", name: "El Alamein", at: [28.955, 30.83], objective: true, held: 0 },
    { id: "ruweisat", name: "Ruweisat Ridge", at: [28.98, 30.72], objective: true, held: 0 },
    { id: "halfa", name: "Alam el Halfa", at: [29.14, 30.665], objective: true, held: 0 },
    { id: "munassib", name: "Deir el Munassib", at: [28.88, 30.56], objective: true, held: 1 },
    { id: "himeimat", name: "Qaret el Himeimat", at: [28.66, 30.43], objective: true, held: 1 },
    { id: "east", name: "Alexandria road", at: [29.35, 30.85] }
  ],
  hq: [[29.2, 30.6], [28.52, 30.7], [28.6, 30.5], [28.55, 30.88], [29.1, 30.5], [28.95, 30.42]],
  entry: { 0: { points: [[29.3, 30.8], [29.3, 30.64], [29.3, 30.48]] }, 1: { points: [[28.42, 30.93], [28.42, 30.74], [28.42, 30.52]] } },
  armour: {
    0: [
      { model: "crusader", unit: "UK 7th Armoured Division" },
      { model: "crusader", unit: "UK 1st Armoured Division" },
      { model: "grant", unit: "UK 10th Armoured Division" },
      { model: "sherman", unit: "9th Armoured Brigade" },
      { model: "valentine", unit: "23rd Armoured Brigade" }
    ],
    1: [
      { model: "panzer3", unit: "15. Panzer-Division" },
      { model: "panzer3", unit: "21. Panzer-Division" },
      { model: "panzer4f2", unit: "21. Panzer-Division" },
      { model: "m13", unit: "132ª Divisione corazzata \"Ariete\"" },
      { model: "m13", unit: "133ª Divisione corazzata \"Littorio\"" }
    ]
  },
  infantry: {
    0: [
      { kind: "inf", short: "9 Aus", unit: "9th Australian Division" },
      { kind: "inf", short: "2 NZ", unit: "2nd New Zealand Division" },
      { kind: "inf", short: "51 HD", unit: "51st (Highland) Division" },
      { kind: "inf", short: "4 Ind", unit: "4th Indian Division" },
      { kind: "inf", short: "1 SA", unit: "1st South African Division" },
      { kind: "inf", short: "50 Div", unit: "50th (Northumbrian) Division" }
    ],
    1: [
      { kind: "inf", short: "164 lAD", unit: "164. leichte Afrika-Division" },
      { kind: "inf", short: "90 lAD", unit: "90. leichte Afrika-Division" },
      { kind: "abn", short: "Ramcke", unit: "Fallschirmjäger-Brigade Ramcke" },
      { kind: "abn", short: "Folgore", unit: "185ª Divisione paracadutisti \"Folgore\"" },
      { kind: "inf", short: "Trento", unit: "102ª Divisione motorizzata \"Trento\"" },
      { kind: "inf", short: "Bologna", unit: "25ª Divisione fanteria \"Bologna\"" }
    ]
  },
  air: { 0: ["hurricane", "p40"], 1: ["bf109", "ju87"], units: { ju87: "Sturzkampfgeschwader 3, Luftwaffe" } },
  artillery: {
    0: [
      { model: "pdr25", unit: "4th Field Regiment, Royal Artillery", at: [29.06, 30.86] },
      { model: "pdr25", unit: "2nd New Zealand Divisional Artillery", at: [29.08, 30.74] }
    ],
    1: [
      { model: "flak88", unit: "Flak-Regiment 135", at: [28.62, 30.84] },
      { model: "lefh18", unit: "Artillerie-Regiment 33", at: [28.6, 30.7] }
    ]
  },
  start: [
    { side: 0, at: "alamein", infantry: { kind: "inf", short: "9 Aus", unit: "9th Australian Division" } },
    { side: 0, at: "ruweisat", infantry: { kind: "inf", short: "2 NZ", unit: "2nd New Zealand Division" } },
    { side: 0, at: "halfa", infantry: { kind: "inf", short: "51 HD", unit: "51st (Highland) Division" } },
    { side: 0, at: "alamein", armour: { model: "sherman", unit: "9th Armoured Brigade" } },
    { side: 0, at: "ruweisat", armour: { model: "grant", unit: "UK 10th Armoured Division" } },
    { side: 0, at: "halfa", armour: { model: "crusader", unit: "UK 7th Armoured Division" } },
    { side: 1, at: "eisa", infantry: { kind: "inf", short: "164 lAD", unit: "164. leichte Afrika-Division" } },
    { side: 1, at: "miteiriya", infantry: { kind: "inf", short: "Trento", unit: "102ª Divisione motorizzata \"Trento\"" } },
    { side: 1, at: "munassib", infantry: { kind: "abn", short: "Folgore", unit: "185ª Divisione paracadutisti \"Folgore\"" } },
    { side: 1, at: "kidney", armour: { model: "panzer3", unit: "15. Panzer-Division" } },
    { side: 1, at: "sidi", armour: { model: "panzer4f2", unit: "21. Panzer-Division" } },
    { side: 1, at: "himeimat", armour: { model: "m13", unit: "132ª Divisione corazzata \"Ariete\"" } }
  ],
  navy: [
    { side: 1, model: "uboat", name: "U-559", cls: "Type VIIC U-boat, 29th U-boat Flotilla", path: [[28.7, 30.995], [28.98, 30.92], [29.26, 30.93]] },
    { side: 0, model: "mtb", name: "Motor torpedo boats", cls: "Vosper MTBs, Royal Navy (the Operation Bertram feint)", path: [[29.26, 30.965], [29.0, 30.95], [28.8, 30.985]] }
  ],
  trains: [
    { side: 0, rail: 0, span: [0.52, 0.74], name: "Supply train", unit: "Western Desert Railway, Royal Engineers", nation: "uk" },
    { side: 1, rail: 0, span: [0.1, 0.3], name: "Supply train", unit: "Panzerarmee Afrika, from Mersa Matruh", nation: "de" }
  ],
  supply: {
    0: { model: "bedford", unit: "Royal Army Service Corps, Eighth Army", depot: [29.3, 30.74] },
    1: { model: "opelblitz", unit: "Supply column, Panzerarmee Afrika", depot: [28.46, 30.96] }
  },
  raids: [
    {
      side: 0,
      kind: "jeeps",
      jeep: "sas",
      name: "1st SAS Regiment",
      short: "1 SAS",
      path: [[29.05, 30.38], [28.75, 30.42], [28.52, 30.62], [28.5, 30.8], [28.52, 30.975]],
      start: "SAS jeeps slip round the southern flank into the Axis rear",
      done: "SAS jeeps blow the railway and shoot up a supply column near {town}"
    }
  ],
  opening: "The Eighth Army's barrage opens along the Alamein line"
};

const KURSK: Campaign = {
  id: "kursk",
  name: "Kursk",
  operation: "Battle of Prokhorovka",
  date: { day: 12, month: "July", year: 1943, hour: 5, minute: 45 },
  terrain: "steppe",
  bbox: { lon0: 35.95, lon1: 37.1, lat0: 50.56, lat1: 51.28 },
  land: [],
  rivers: [
    [[37.05, 51.14], [36.85, 51.11], [36.7, 51.085], [36.6, 51.1], [36.48, 51.16], [36.32, 51.21], [36.15, 51.19], [35.9, 51.1]],
    [[36.74, 51.02], [36.7, 50.88], [36.64, 50.74], [36.59, 50.6], [36.66, 50.45]],
    [[36.53, 50.98], [36.56, 50.86], [36.6, 50.74], [36.62, 50.66]],
    [[36.22, 51.0], [36.12, 50.85], [36.02, 50.7]]
  ],
  roads: [["belgorod", "bykovka", "yakovlevo", "pokrovka", "kochetovka", "oboyan"], ["yakovlevo", "teterevino", "hill252", "prokhorovka"], ["belgorod", "teterevino"]],
  rail: [[[36.59, 50.6], [36.62, 50.75], [36.66, 50.9], [36.733, 51.035], [36.8, 51.25]]],
  woods: [
    [[36.5, 51.06], 0.05, 0.02], [[36.82, 50.96], 0.04, 0.02], [[36.3, 50.92], 0.06, 0.025], [[36.65, 50.7], 0.04, 0.018], [[36.9, 51.2], 0.05, 0.02]
  ],
  marsh: [[[36.66, 51.09], 0.05, 0.012]],
  labels: [
    { text: "Psel", at: [36.42, 51.2], kind: "region" },
    { text: "Northern Donets", at: [36.75, 50.76], kind: "region" },
    { text: "Prokhorovka field", at: [36.7, 50.98], kind: "region" }
  ],
  towns: [
    { id: "belgorod", name: "Belgorod", at: [36.587, 50.595], objective: true, held: 1 },
    { id: "bykovka", name: "Bykovka", at: [36.43, 50.75], objective: true, held: 1 },
    { id: "yakovlevo", name: "Yakovlevo", at: [36.44, 50.86], objective: true, held: 0 },
    { id: "pokrovka", name: "Pokrovka", at: [36.45, 50.97], objective: true, held: 0 },
    { id: "teterevino", name: "Teterevino", at: [36.6, 50.95], objective: true, held: 0 },
    { id: "hill252", name: "Hill 252.2", at: [36.68, 51.01], objective: true, held: 0 },
    { id: "prokhorovka", name: "Prokhorovka", at: [36.733, 51.035], objective: true, held: 0 },
    { id: "kochetovka", name: "Kochetovka", at: [36.37, 51.1], objective: true, held: 0 },
    { id: "oboyan", name: "Oboyan", at: [36.317, 51.212] },
    { id: "korocha", name: "Korocha", at: [37.0, 50.82] }
  ],
  hq: [[36.93, 50.97], [36.2, 50.66], [36.12, 51.24], [36.95, 50.72], [36.1, 50.9], [36.85, 51.2]],
  entry: { 0: { points: [[36.35, 51.3], [36.7, 51.29], [36.95, 51.25]] }, 1: { points: [[36.45, 50.54], [36.62, 50.54], [36.85, 50.58]] } },
  armour: {
    0: [
      { model: "t34", unit: "5th Guards Tank Army" },
      { model: "t34", unit: "29th Tank Corps" },
      { model: "t34", unit: "18th Tank Corps" },
      { model: "kv1", unit: "1st Tank Army" },
      { model: "su152", unit: "1529th Heavy Self-Propelled Artillery Regiment" },
      { model: "t70", unit: "2nd Guards Tank Corps" }
    ],
    1: [
      { model: "tiger", unit: "schwere Panzer-Abteilung 503" },
      { model: "panther", unit: "Panzer-Brigade 10" },
      { model: "panzer4", unit: "Panzergrenadier-Division Großdeutschland" },
      { model: "panzer4", unit: "11. Panzer-Division" },
      { model: "stug3", unit: "Sturmgeschütz-Abteilung 911" }
    ]
  },
  infantry: {
    0: [
      { kind: "inf", short: "6 Gds", unit: "6th Guards Army" },
      { kind: "inf", short: "7 Gds", unit: "7th Guards Army" },
      { kind: "inf", short: "5 Gds", unit: "5th Guards Army" },
      { kind: "inf", short: "95 GRD", unit: "95th Guards Rifle Division" },
      { kind: "inf", short: "52 GRD", unit: "52nd Guards Rifle Division" },
      { kind: "abn", short: "9 GAD", unit: "9th Guards Airborne Division" }
    ],
    1: [
      { kind: "inf", short: "167 ID", unit: "167. Infanterie-Division" },
      { kind: "inf", short: "168 ID", unit: "168. Infanterie-Division" },
      { kind: "inf", short: "106 ID", unit: "106. Infanterie-Division" },
      { kind: "inf", short: "320 ID", unit: "320. Infanterie-Division" },
      { kind: "inf", short: "GD", unit: "Grenadier-Regiment Großdeutschland" }
    ]
  },
  air: { 0: ["il2", "yak9"], 1: ["ju87", "fw190"], units: { fw190: "Schlachtgeschwader 1, Luftwaffe" } },
  artillery: {
    0: [
      { model: "katyusha", unit: "Guards Mortar Regiment (BM-13 Katyusha)", at: [36.82, 51.15] },
      { model: "ml20", unit: "ML-20 152 mm gun-howitzers, 5th Guards Army", at: [36.42, 51.16] }
    ],
    1: [
      { model: "nebelwerfer", unit: "Werfer-Regiment 55", at: [36.52, 50.66] },
      { model: "sfh18", unit: "Artillerie-Regiment 119", at: [36.73, 50.68] }
    ]
  },
  start: [
    { side: 0, at: "prokhorovka", armour: { model: "t34", unit: "5th Guards Tank Army" } },
    { side: 0, at: "hill252", armour: { model: "t34", unit: "29th Tank Corps" } },
    { side: 0, at: "kochetovka", armour: { model: "kv1", unit: "1st Tank Army" } },
    { side: 0, at: "yakovlevo", infantry: { kind: "inf", short: "52 GRD", unit: "52nd Guards Rifle Division" } },
    { side: 0, at: "pokrovka", infantry: { kind: "inf", short: "6 Gds", unit: "6th Guards Army" } },
    { side: 0, at: "teterevino", infantry: { kind: "abn", short: "9 GAD", unit: "9th Guards Airborne Division" } },
    { side: 1, at: "belgorod", armour: { model: "tiger", unit: "schwere Panzer-Abteilung 503" } },
    { side: 1, at: "bykovka", armour: { model: "panther", unit: "Panzer-Brigade 10" } },
    { side: 1, at: "bykovka", armour: { model: "panzer4", unit: "Panzergrenadier-Division Großdeutschland" } },
    { side: 1, at: "belgorod", infantry: { kind: "inf", short: "167 ID", unit: "167. Infanterie-Division" } },
    { side: 1, at: "bykovka", infantry: { kind: "inf", short: "GD", unit: "Grenadier-Regiment Großdeutschland" } }
  ],
  trains: [
    { side: 0, rail: 0, span: [0.62, 1], name: "Supply train", unit: "Voronezh Front railway troops", nation: "su" },
    { side: 1, rail: 0, span: [0, 0.28], name: "Supply train", unit: "Deutsche Reichsbahn, for the 4th Panzer Army", nation: "de" }
  ],
  supply: {
    0: { model: "studebaker", unit: "Lend-Lease Studebakers, Voronezh Front", depot: [36.9, 51.26] },
    1: { model: "opelblitz", unit: "Supply column, II SS Panzer Corps", depot: [36.5, 50.57] }
  },
  raids: [
    {
      side: 0,
      kind: "party",
      name: "Partisan detachment",
      short: "PART",
      path: [[36.05, 50.62], [36.3, 50.63], [36.5, 50.65], [36.6, 50.66]],
      start: "Partisans slip out of the woods west of Belgorod",
      done: "Partisans blow the railway line near {town}"
    }
  ],
  opening: "German armour rolls north from Belgorod toward Prokhorovka"
};

const ARDENNES: Campaign = {
  id: "ardennes",
  name: "Ardennes",
  operation: "Battle of the Bulge",
  date: { day: 16, month: "December", year: 1944, hour: 5, minute: 30 },
  terrain: "snow",
  weather: "snow",
  bbox: { lon0: 5.3, lon1: 6.42, lat0: 49.9, lat1: 50.5 },
  // Liège–Luxembourg line through Trois-Ponts, Vielsalm, Gouvy and Clervaux, and line 163 to Bastogne.
  rail: [
    [[5.85, 50.52], [5.87, 50.37], [5.91, 50.28], [5.94, 50.19], [6.0, 50.1], [6.03, 50.055], [6.06, 49.94]],
    [[5.94, 50.19], [5.82, 50.1], [5.716, 50.0], [5.65, 49.9]]
  ],
  land: [],
  rivers: [
    [[5.33, 50.3], [5.45, 50.22], [5.57, 50.18], [5.65, 50.12], [5.79, 50.13], [5.83, 50.2]],
    [[5.6, 50.45], [5.75, 50.42], [5.87, 50.37], [5.93, 50.39], [6.03, 50.43]],
    [[5.91, 50.28], [5.88, 50.34], [5.87, 50.37]],
    [[6.13, 50.18], [6.1, 50.1], [6.13, 50.0], [6.2, 49.93]],
    [[5.75, 49.87], [5.95, 49.9], [6.13, 49.92]]
  ],
  roads: [
    ["marche", "laroche", "houffalize", "stvith", "losheim"],
    ["bastogne", "houffalize"],
    ["bastogne", "wiltz", "clervaux"],
    ["bastogne", "marche"],
    ["malmedy", "stavelot", "trois", "vielsalm", "stvith"],
    ["clervaux", "stvith", "malmedy"],
    ["losheim", "malmedy"]
  ],
  woods: [
    [[5.45, 50.33], 0.07, 0.03], [[5.6, 50.05], 0.06, 0.025], [[5.95, 50.2], 0.06, 0.03], [[6.2, 50.4], 0.07, 0.025],
    [[5.75, 50.3], 0.05, 0.02], [[6.25, 50.12], 0.06, 0.03], [[5.4, 49.97], 0.05, 0.02], [[6.0, 50.47], 0.05, 0.015], [[5.85, 49.98], 0.04, 0.02]
  ],
  marsh: [[[6.07, 50.49], 0.08, 0.015]],
  borders: [
    [[5.8, 49.8], [5.75, 49.95], [5.8, 50.05], [5.95, 50.13], [6.03, 50.17], [6.13, 50.18]],
    [[6.13, 50.18], [6.1, 50.1], [6.13, 50.0], [6.2, 49.93], [6.33, 49.83]],
    [[6.13, 50.18], [6.2, 50.28], [6.3, 50.33], [6.33, 50.4], [6.28, 50.5], [6.3, 50.6]]
  ],
  labels: [
    { text: "Belgium", at: [5.55, 50.42], kind: "country" },
    { text: "Luxembourg", at: [5.98, 49.94], kind: "country" },
    { text: "Germany", at: [6.38, 50.2], kind: "country" },
    { text: "Hautes Fagnes", at: [6.08, 50.5], kind: "region" }
  ],
  towns: [
    { id: "bastogne", name: "Bastogne", at: [5.716, 50.0], objective: true, held: 0 },
    { id: "houffalize", name: "Houffalize", at: [5.79, 50.13], objective: true, held: 0 },
    { id: "stvith", name: "St. Vith", at: [6.12, 50.28], objective: true, held: 0 },
    { id: "malmedy", name: "Malmedy", at: [6.03, 50.425], objective: true, held: 0 },
    { id: "stavelot", name: "Stavelot", at: [5.93, 50.39], objective: true, held: 0 },
    { id: "vielsalm", name: "Vielsalm", at: [5.91, 50.28], objective: true, held: 0 },
    { id: "clervaux", name: "Clervaux", at: [6.03, 50.055], objective: true, held: 1 },
    { id: "losheim", name: "Losheim Gap", at: [6.26, 50.36], objective: true, held: 1 },
    { id: "wiltz", name: "Wiltz", at: [5.93, 49.97], objective: true, held: 0 },
    { id: "laroche", name: "La Roche", at: [5.57, 50.18] },
    { id: "marche", name: "Marche", at: [5.34, 50.23] },
    { id: "trois", name: "Trois-Ponts", at: [5.87, 50.37] }
  ],
  hq: [[5.4, 50.08], [6.38, 50.28], [5.38, 50.45], [6.35, 50.05], [5.6, 50.47], [6.2, 49.95]],
  entry: { 0: { points: [[5.3, 50.4], [5.3, 50.15], [5.45, 49.9], [5.75, 49.88]] }, 1: { points: [[6.44, 50.45], [6.44, 50.25], [6.4, 50.05]] } },
  armour: {
    0: [
      { model: "sherman76", unit: "US 4th Armored Division" },
      { model: "sherman", unit: "US 10th Armored Division" },
      { model: "sherman76", unit: "US 7th Armored Division" },
      { model: "m36", unit: "US 703rd Tank Destroyer Battalion" },
      { model: "m18", unit: "US 705th Tank Destroyer Battalion" }
    ],
    1: [
      { model: "kingtiger", unit: "schwere Panzer-Abteilung 506" },
      { model: "panther", unit: "Panzer-Lehr-Division" },
      { model: "panther", unit: "116. Panzer-Division" },
      { model: "panzer4", unit: "2. Panzer-Division" },
      { model: "stug3", unit: "Sturmgeschütz-Brigade 244" }
    ]
  },
  infantry: {
    0: [
      { kind: "abn", short: "101 Abn", unit: "US 101st Airborne Division" },
      { kind: "abn", short: "82 Abn", unit: "US 82nd Airborne Division" },
      { kind: "inf", short: "106 Inf", unit: "US 106th Infantry Division" },
      { kind: "inf", short: "28 Inf", unit: "US 28th Infantry Division" },
      { kind: "inf", short: "2 Inf", unit: "US 2nd Infantry Division" },
      { kind: "inf", short: "99 Inf", unit: "US 99th Infantry Division" }
    ],
    1: [
      { kind: "inf", short: "26 VGD", unit: "26. Volksgrenadier-Division" },
      { kind: "inf", short: "560 VGD", unit: "560. Volksgrenadier-Division" },
      { kind: "inf", short: "18 VGD", unit: "18. Volksgrenadier-Division" },
      { kind: "abn", short: "5 FJD", unit: "5. Fallschirmjäger-Division" },
      { kind: "inf", short: "62 VGD", unit: "62. Volksgrenadier-Division" }
    ]
  },
  air: { 0: ["p47", "p51"], 1: ["bf109", "fw190"], units: { bf109: "Jagdgeschwader 3, Luftwaffe" } },
  artillery: {
    0: [
      { model: "howitzer105", unit: "463rd Parachute Field Artillery Battalion", at: [5.66, 50.03] },
      { model: "longtom", unit: "US 955th Field Artillery Battalion (155 mm)", at: [5.62, 50.36] }
    ],
    1: [
      { model: "nebelwerfer", unit: "Volks-Werfer-Brigade 7", at: [6.33, 50.3] },
      { model: "lefh18", unit: "Volks-Artillerie-Korps 401", at: [6.3, 50.1] }
    ]
  },
  start: [
    { side: 0, at: "bastogne", infantry: { kind: "abn", short: "101 Abn", unit: "US 101st Airborne Division" } },
    { side: 0, at: "stvith", infantry: { kind: "inf", short: "106 Inf", unit: "US 106th Infantry Division" } },
    { side: 0, at: "wiltz", infantry: { kind: "inf", short: "28 Inf", unit: "US 28th Infantry Division" } },
    { side: 0, at: "malmedy", infantry: { kind: "inf", short: "99 Inf", unit: "US 99th Infantry Division" } },
    { side: 0, at: "stvith", armour: { model: "sherman76", unit: "US 7th Armored Division" } },
    { side: 0, at: "bastogne", armour: { model: "m18", unit: "US 705th Tank Destroyer Battalion" } },
    { side: 1, at: "losheim", armour: { model: "kingtiger", unit: "schwere Panzer-Abteilung 506" } },
    { side: 1, at: "losheim", armour: { model: "panther", unit: "116. Panzer-Division" } },
    { side: 1, at: "clervaux", armour: { model: "panther", unit: "Panzer-Lehr-Division" } },
    { side: 1, at: "clervaux", infantry: { kind: "inf", short: "26 VGD", unit: "26. Volksgrenadier-Division" } },
    { side: 1, at: "losheim", infantry: { kind: "inf", short: "18 VGD", unit: "18. Volksgrenadier-Division" } }
  ],
  trains: [{ side: 0, rail: 0, span: [0, 0.5], name: "Supply train", unit: "US Army Transportation Corps", nation: "us" }],
  supply: {
    0: { model: "cckw", unit: "Quartermaster truck company, First US Army", depot: [5.38, 50.3] },
    1: { model: "opelblitz", unit: "Fuel column, 6th Panzer Army", depot: [6.4, 50.36] }
  },
  raids: [
    {
      side: 1,
      kind: "jeeps",
      jeep: "us",
      name: "Panzer Brigade 150 (Operation Greif)",
      short: "PZB 150",
      path: [[6.42, 50.4], [6.26, 50.36], [6.03, 50.425], [5.93, 50.39], [5.6, 50.45], [5.32, 50.42]],
      start: "Skorzeny's commandos in captured US jeeps slip through the lines",
      done: "Greif commandos switch signposts and cut telephone lines near {town}"
    }
  ],
  opening: "German artillery opens up along the Ardennes front at dawn"
};

const IWOJIMA: Campaign = {
  id: "iwojima",
  name: "Iwo Jima",
  operation: "Operation Detachment",
  date: { day: 19, month: "February", year: 1945, hour: 9, minute: 0 },
  terrain: "volcanic",
  bbox: { lon0: 141.272, lon1: 141.358, lat0: 24.738, lat1: 24.818 },
  land: [
    [
      [141.284, 24.749], [141.289, 24.744], [141.296, 24.746], [141.3, 24.752], [141.307, 24.757], [141.314, 24.762],
      [141.322, 24.768], [141.33, 24.774], [141.34, 24.78], [141.348, 24.789], [141.35, 24.797], [141.345, 24.805],
      [141.335, 24.812], [141.322, 24.813], [141.312, 24.808], [141.303, 24.8], [141.296, 24.79], [141.292, 24.78],
      [141.291, 24.77], [141.29, 24.762], [141.287, 24.756], [141.283, 24.753]
    ]
  ],
  rivers: [],
  roads: [["airfield1", "airfield2", "motoyama", "airfield3", "kitano"], ["airfield2", "hill382"], ["suribachi", "airfield1"]],
  woods: [[[141.338, 24.798], 0.004, 0.002], [[141.31, 24.795], 0.004, 0.002]],
  marsh: [],
  runways: [
    [[141.294, 24.761], [141.311, 24.771]],
    [[141.297, 24.773], [141.306, 24.759]],
    [[141.312, 24.777], [141.329, 24.789]],
    [[141.317, 24.79], [141.324, 24.774]],
    [[141.324, 24.798], [141.338, 24.803]]
  ],
  craters: [[[141.2885, 24.7495], 0.0045], [[141.2885, 24.7495], 0.003], [[141.2885, 24.7495], 0.0015]],
  labels: [
    { text: "Pacific Ocean", at: [141.335, 24.748], kind: "sea" }
  ],
  towns: [
    { id: "suribachi", name: "Mount Suribachi", at: [141.2885, 24.7505], objective: true, held: 1 },
    { id: "airfield1", name: "Airfield No. 1", at: [141.302, 24.766], objective: true, held: 1 },
    { id: "airfield2", name: "Airfield No. 2", at: [141.32, 24.782], objective: true, held: 1 },
    { id: "hill382", name: "Hill 382", at: [141.338, 24.79], objective: true, held: 1 },
    { id: "motoyama", name: "Motoyama", at: [141.322, 24.795], objective: true, held: 1 },
    { id: "airfield3", name: "Airfield No. 3", at: [141.331, 24.801], objective: true, held: 1 },
    { id: "kitano", name: "Kitano Point", at: [141.322, 24.809], objective: true, held: 1 }
  ],
  beaches: [
    { name: "Green", nation: "US", shore: [141.299, 24.7515], from: [141.296, 24.7475], to: [141.302, 24.7545] },
    { name: "Red", nation: "US", shore: [141.306, 24.7565], from: [141.303, 24.7545], to: [141.31, 24.7595] },
    { name: "Yellow", nation: "US", shore: [141.313, 24.7615], from: [141.311, 24.7605], to: [141.317, 24.7645] },
    { name: "Blue", nation: "US", shore: [141.321, 24.7675], from: [141.318, 24.7655], to: [141.326, 24.771] }
  ],
  hq: [[141.345, 24.756], [141.3, 24.812], [141.355, 24.775], [141.278, 24.785], [141.355, 24.81], [141.28, 24.765]],
  entry: { 0: { beaches: true }, 1: { points: [[141.322, 24.812], [141.338, 24.808], [141.31, 24.805]] } },
  fleet: {
    from: [141.31, 24.741],
    to: [141.356, 24.766],
    ships: [
      { name: "USS Tennessee", cls: "Battleship, US Navy", model: "battleship" },
      { name: "USS Idaho", cls: "Battleship, US Navy", model: "battleship" },
      { name: "USS Nevada", cls: "Battleship, US Navy", model: "battleship" }
    ],
    craft: "LVT-4 amphibious tractor"
  },
  armour: {
    0: [
      { model: "sherman", unit: "4th Marine Tank Battalion", nation: "US" },
      { model: "shermanusmc", unit: "5th Marine Tank Battalion", nation: "US" },
      { model: "shermanusmc", unit: "3rd Marine Tank Battalion", nation: "US" }
    ],
    1: [
      { model: "chiha", unit: "26th Tank Regiment" },
      { model: "hago", unit: "26th Tank Regiment" }
    ]
  },
  infantry: {
    0: [
      { kind: "inf", short: "4 MarDiv", unit: "4th Marine Division", nation: "US" },
      { kind: "inf", short: "5 MarDiv", unit: "5th Marine Division", nation: "US" },
      { kind: "inf", short: "3 MarDiv", unit: "3rd Marine Division", nation: "US" },
      { kind: "inf", short: "28 Mar", unit: "28th Marine Regiment", nation: "US" }
    ],
    1: [
      { kind: "inf", short: "109 Div", unit: "109th Division" },
      { kind: "inf", short: "145 IR", unit: "145th Infantry Regiment" },
      { kind: "inf", short: "2 Mxd Bde", unit: "2nd Mixed Brigade" },
      { kind: "inf", short: "NGF", unit: "Naval Guard Force" }
    ]
  },
  air: { 0: ["f4u", "f6f"], 1: ["a6m"] },
  artillery: {
    0: [
      { model: "howitzer105", unit: "13th Marine Regiment (artillery)", at: [141.312, 24.766] },
      { model: "howitzer105", unit: "14th Marine Regiment (artillery)", at: [141.32, 24.772] }
    ],
    1: [
      { model: "type96", unit: "Type 96 15 cm howitzers, 109th Division", at: [141.335, 24.807] },
      { model: "spigot", unit: "Type 98 320 mm spigot mortar battery", at: [141.29, 24.752] }
    ]
  },
  start: [
    { side: 0, at: "Red", infantry: { kind: "inf", short: "5 MarDiv", unit: "5th Marine Division" } },
    { side: 0, at: "Green", infantry: { kind: "inf", short: "28 Mar", unit: "28th Marine Regiment" } },
    { side: 0, at: "Yellow", infantry: { kind: "inf", short: "4 MarDiv", unit: "4th Marine Division" } },
    { side: 0, at: "Blue", armour: { model: "shermanusmc", unit: "4th Marine Tank Battalion" } },
    { side: 1, at: "suribachi", infantry: { kind: "inf", short: "NGF", unit: "Naval Guard Force" } },
    { side: 1, at: "airfield2", infantry: { kind: "inf", short: "145 IR", unit: "145th Infantry Regiment" } },
    { side: 1, at: "hill382", infantry: { kind: "inf", short: "2 Mxd Bde", unit: "2nd Mixed Brigade" } },
    { side: 1, at: "motoyama", armour: { model: "chiha", unit: "26th Tank Regiment" } },
    { side: 1, at: "airfield1", armour: { model: "hago", unit: "26th Tank Regiment" } }
  ],
  navy: [{ side: 1, model: "isub", name: "I-370", cls: "Type D1 submarine carrying Kaiten, Imperial Japanese Navy", path: [[141.358, 24.752], [141.34, 24.741], [141.318, 24.738]] }],
  supply: { 0: { model: "dukw", unit: "Amphibian truck company, V Amphibious Corps", depot: [141.33, 24.752] } },
  opening: "Marines of the 4th and 5th Divisions hit the beaches below Suribachi"
};

export const CAMPAIGNS: Campaign[] = [NORMANDY, ALAMEIN, KURSK, ARDENNES, IWOJIMA];
export const campaignById = (id: string) => CAMPAIGNS.find((c) => c.id === id) ?? NORMANDY;
