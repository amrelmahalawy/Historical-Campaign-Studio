/**
 * The whole war (spec §11): the shared model for the catalogue of records,
 * their forces, and the scene each record animates.
 *
 * - `RecordMeta` is the light catalogue entry (lib/war/catalogue.ts): name,
 *   dates, place, forces. The /battles atlas reads only these.
 * - `Scene` is a record's animation and text, one module per record in
 *   lib/war/scenes/, loaded with import() only where it is shown.
 * - `TacticalData` is the battle engine's campaign (components/theatre.ts);
 *   the two sides are force ids from the record's forces.
 * - `MapFeature` is the installation model shared by every kind of scene
 *   (spec §6, "Installations in detail"); lib/war/layout.ts draws it.
 *
 * Pure types only: safe to import from client and server code.
 */
import type { ArtilleryModel, PlaneModel, TruckModel, UnitKind, VehicleModel, VesselModel } from "@/components/war-art";

export type LonLat = [number, number];

/* ------------------------------------------------------------------ forces */

export type Bloc = "allies" | "axis" | "resistance" | "civilians" | "neutral" | "other";

/** One force in a record. `tone` tells the two sides of a war outside the Allied/Axis split apart; it is set only for bloc "other". */
export type ForceDef = { id: string; name: string; bloc: Bloc; nations: string[]; tone?: "violet" | "ochre" };

/* ----------------------------------------------------------------- records */

export type Kind = "tactical" | "operational" | "naval" | "air" | "command";
export type Section = "prewar" | "war" | "contemporary";
export type Region = { lon0: number; lon1: number; lat0: number; lat1: number };

export type RecordMeta = {
  /** Stable kebab-case id; also the URL (/battles/<id>). Never one of the battle reviews' ids. */
  id: string;
  name: string;
  /** The section the record first appears in on the list page. */
  section: Section;
  /** Every place on the list page the entry appears, e.g. [["war", "European Theatre", "Western Front"], ["war", "Air wars"]]. */
  headings: string[][];
  /** The parent record (a front, theatre or campaign this one belongs to). */
  parent?: string;
  /** The kind of animation the record is meant to have (its scene's kind may differ while it waits for one). */
  kind: Kind;
  /** ISO dates; "YYYY-MM" or "YYYY" where only that much is known. */
  start: string;
  end: string;
  /** Where the dates come from when the list page gives none, or how they differ from other sources. */
  datesNote?: string;
  /** Marker position on the world map. */
  at: LonLat;
  /** The area the record covers. lon1 may exceed 180 for areas across the date line. */
  region: Region;
  forces: ForceDef[];
  /** Pairs of force ids that fought each other. Only listed pairs fight; civilians never appear here. */
  enemies: [string, string][];
  /** Battle reviews (lib/battles.ts) that belong to this record. */
  reviews?: string[];
  /** The Wikipedia article the list page links this entry to. */
  wikipedia: string;
};

export type Source = {
  title: string;
  author?: string;
  year?: number;
  page?: string;
  url?: string;
  kind: "published" | "official" | "archive" | "map" | "web";
};

/* ---------------------------------------------------- installations (§6) */

export type FeatureKind =
  | "army_hq"
  | "corps_hq"
  | "division_hq"
  | "command_post"
  | "airfield"
  | "port"
  | "naval_base"
  | "army_base"
  | "camp"
  | "depot"
  | "rail_yard"
  | "radar"
  | "flak_site"
  | "bunker"
  | "field_hospital"
  | "pow_camp"
  | "town"
  | "strongpoint"
  | "landmark";

export type BuildingKind =
  | "runway"
  | "taxiway"
  | "hangar"
  | "dispersal"
  | "control_tower"
  | "fuel_store"
  | "bomb_store"
  | "barracks"
  | "hut"
  | "tent_lines"
  | "motor_pool"
  | "workshop"
  | "parade_ground"
  | "warehouse"
  | "quay"
  | "dock"
  | "slipway"
  | "fuel_tank"
  | "shed"
  | "stack"
  | "rail_siding"
  | "casemate"
  | "gun_pit"
  | "radar_mast"
  | "searchlight"
  | "hospital_ward"
  | "wire"
  | "house"
  | "church"
  | "station"
  | "other";

/** A building as a polygon. Runways and taxiways are polygons too; a stack or a gun pit is a small one. */
export type Building = { kind: BuildingKind; name?: string; outline: LonLat[] };

/** One runway of an airfield: its heading (degrees true, along either direction), length and width in metres, and what the source says. */
export type Runway = {
  heading: number;
  length: number;
  width?: number;
  offset?: [east: number, north: number];
  /** The runway as the sources give it, for the inset ("NE-SW, 5,025 ft"). */
  note: string;
};

export type DepotStock = "fuel" | "ammunition" | "rations" | "engineer" | "medical" | "vehicles";

/**
 * A historical place on a map: an HQ, an installation, a town or a landmark.
 * `force` is a force id of the record (null for towns and landmarks).
 * `from`/`to` are inclusive ISO dates; absent, the feature exists for the whole record.
 * `schematic: true` means no period layout exists and the renderer draws one for the kind; `source` still has to place it.
 */
export type MapFeature = {
  id: string;
  kind: FeatureKind;
  force: string | null;
  name: string;
  unit?: string;
  at: LonLat;
  from?: string;
  to?: string;
  buildings?: Building[];
  schematic?: boolean;
  /**
   * A schematic layout's main axis, in degrees clockwise from north: an
   * airfield's main runway, a quay's line, a battery's line of guns. Absent,
   * the layout runs east–west. Only set from a source.
   */
  bearing?: number;
  /** A schematic layout's main dimension in metres (an airfield's main runway, a camp's or depot's length). Absent, the kind's usual size. */
  size?: number;
  /** An airfield the battle engine's aircraft do not fly from in this scene (the side's aircraft came from elsewhere). */
  noSorties?: boolean;
  /**
   * An airfield's runways as its sources give them, drawn in place of the
   * standard layout's two runways. Each crosses the field's position unless
   * `offset` moves it (metres east and north). `width` only from a source;
   * absent, the runway is drawn at the usual 45 m and the inset says so.
   */
  runways?: Runway[];
  /** A short name for the map label ("Rommel's HQ"); the tooltip always gives `name`. */
  label?: string;
  stocks?: DepotStock[];
  source: string;
};

/* ------------------------------------------------------- tactical scenes */

/** A force id of the record the scene belongs to. */
export type ForceId = string;

export type Town = { id: string; name: string; at: LonLat; objective?: boolean; held?: ForceId };
export type Beach = { name: string; nation: string; shore: LonLat; from: LonLat; to: LonLat };
export type Armour = { model: VehicleModel; unit: string; nation?: string };
export type Infantry = { kind: UnitKind; short: string; unit: string; nation?: string };
export type Battery = { model: ArtilleryModel; unit: string; at: LonLat };
export type Start = { force: ForceId; at: string | LonLat; armour?: Armour; infantry?: Infantry };
/** A craft that patrols a stretch of sea and attacks the other side's shipping with torpedoes. */
export type Vessel = { force: ForceId; model: VesselModel; name: string; cls: string; path: LonLat[] };
/** A train shuttling along part of one of the campaign's railway lines (`span` is a fraction of its length). */
export type Train = { force: ForceId; rail: number; span: [number, number]; name: string; unit: string; nation: "de" | "uk" | "us" | "su" };
/** Where a side's supply trucks come from (`depot`: the id of one of the scene's `depot` features), and who drives them. */
export type Supply = { model: TruckModel; unit: string; depot: string };
/**
 * A raid behind the lines by special forces: jeeps or a party on foot follow
 * `path`, and at its end do what `done` says ({town} is the nearest town).
 */
export type Raid = { force: ForceId; kind: "jeeps" | "party"; jeep?: "us" | "sas"; name: string; short: string; path: LonLat[]; start: string; done: string };
export type Entry = { beaches: true } | { points: LonLat[] };

/**
 * A battlefield a few dozen km across, played by the battle engine
 * (components/theatre.ts). `sides` are the two forces that contest the
 * objectives: the first is the one the fleet (if any) supports and the one
 * the engine reports first. Everything keyed by side uses those force ids.
 */
export type TacticalData = {
  /** The engine's own name for the battlefield ("normandy"); a few effects key on it. */
  id: string;
  name: string;
  operation: string;
  sides: [ForceId, ForceId];
  date: { day: number; month: string; year: number; hour: number; minute: number };
  terrain: "temperate" | "desert" | "steppe" | "snow" | "volcanic";
  weather?: "snow" | "dust";
  bbox: Region;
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
  /**
   * Where the site's own factions are pinned (not historical: the real HQs
   * are `features`). The engine names and colours the two sides after the
   * first two pins.
   */
  factionPins: LonLat[];
  entry: Record<ForceId, Entry>;
  fleet?: { from: LonLat; to: LonLat; ships: { name: string; cls: string; model: "battleship" | "cruiser" | "destroyer" }[]; craft: string };
  armour: Record<ForceId, Armour[]>;
  infantry: Record<ForceId, Infantry[]>;
  /** Aircraft each side flies (`by` force); the bomber flies for the first side; `units` names the unit flying a model in this campaign. */
  air: { by: Record<ForceId, PlaneModel[]>; bomber?: PlaneModel; units?: Partial<Record<PlaneModel, string>> };
  artillery: Record<ForceId, Battery[]>;
  start: Start[];
  navy?: Vessel[];
  trains?: Train[];
  supply?: Record<ForceId, Supply>;
  raids?: Raid[];
  opening: string;
  /** Historical HQs, installations, towns and strongpoints, each with its source (spec §6). */
  features?: MapFeature[];
  /**
   * A side with no sourced HQ in place on the map on the scene's opening day
   * (tests/war.test.ts asks for one per side): `note` names the sources
   * searched without finding a position.
   */
  hqWaiver?: { side: ForceId; note: string };
};

/* ---------------------------------------- operational and command scenes */

/** A label on a wide map: a sea, a region or a country. */
export type MapLabel = { text: string; at: LonLat; kind: "sea" | "region" | "country" };

/**
 * One dated step of an operational scene (components/scene-operational.ts).
 * Its `date` is the same as the scene phase's at the same index.
 */
export type FrontPhase = {
  date: string;
  /**
   * Per force id, the ground it controls on `date`: polygons in lon/lat,
   * simplified to at most 400 points per force. Drawn clipped to the land;
   * a ring inside another ring of the same force is a hole.
   */
  front: Record<ForceId, LonLat[][]>;
  /** The period or official map the front is traced from ("Ziemke & Bauer, Moscow to Stalingrad (CMH 1987), map 1"). */
  source: string;
  /** The operations the phase opens with: each grows as an arrow along `path` while the phase is shown. */
  moves: { force: ForceId; formation: string; path: LonLat[] }[];
  /**
   * Battles of the phase: a pulsing marker linking to the battle's record or
   * review (`ref`, a catalogue or review id), dated with the battle's own
   * dates (`date` to `to`), which fall in the phase's span or just before it.
   * `kind` says what happened where it was not a battle (an occupation, a raid,
   * a surrender); `text` and `source` describe and source it (spec §6: every
   * placed thing carries a source). A marker with `text` must have a `source`.
   */
  battles: { name: string; at: LonLat; date: string; to?: string; ref?: string; kind?: BattleKind; text?: string; source?: string }[];
};

/** What a phase's battle marker shows: a battle (the default), or an event that was not one. */
export type BattleKind = "battle" | "raid" | "air" | "occupation" | "sabotage" | "surrender";

/** A headquarters on a wide map, in place from `from` to `to` (inclusive). Entries sharing a `unit` (else a name) are one HQ that moved. */
export type SceneHq = {
  force: ForceId;
  name: string;
  /** The HQ that moved (several entries); absent, the name is the key. */
  unit?: string;
  /** A short map label ("HG Mitte"). */
  label?: string;
  /** How the map draws it: an army group's or front's HQ (the default), or a supreme command's post (the Stavka, Hitler's HQ). */
  kind?: "army_hq" | "command_post";
  at: LonLat;
  from: string;
  to: string;
  source: string;
};

export type SceneBase = {
  force: ForceId;
  kind: "airfield" | "port" | "depot";
  name: string;
  label?: string;
  at: LonLat;
  from?: string;
  to?: string;
  source: string;
};

/** A resistance action on the rail and road layer: a dated marker, never an attack on civilians. */
export type PartisanAction = { date: string; to?: string; at: LonLat; kind: "rail" | "road" | "ambush"; name: string; text: string; source: string };

/**
 * Civilians in an operational scene: refugees, evacuations, besieged or
 * bombed cities. Drawn as markers with their dated, sourced text; they are
 * never a target and nothing is shown happening to them (spec §11).
 */
export type CivilianMarker = {
  kind: "refugees" | "evacuation" | "siege" | "bombed";
  name: string;
  /** A place, or a route (an evacuation's way east). */
  at: LonLat | LonLat[];
  date: string;
  /** The last day (a siege's end); absent, the event is one date. */
  to?: string;
  text: string;
  source: string;
};

/**
 * A front or theatre hundreds to thousands of km across (spec §11,
 * "Operational"): the ground each force holds at each dated phase, the
 * operations, the battles, HQs and bases, the resistance and the civilians.
 * Drawn on the battle engine's projection (lib/campaigns.ts `projector`)
 * of `bbox`, so the features layer and the zoom work as on the battle maps.
 */
export type OperationalData = {
  /** The map's extent: every placed point lies in it. */
  bbox: Region;
  /** The part of `bbox` the map opens on (absent: all of it). */
  view?: Region;
  /** Land rings, filled even-odd (a lake inside land is a hole). */
  land: LonLat[][];
  rivers: LonLat[][];
  labels: MapLabel[];
  cities: { name: string; at: LonLat; capital?: boolean }[];
  phases: FrontPhase[];
  hqs: SceneHq[];
  bases: SceneBase[];
  /**
   * Resistance zones, active `from` to `to`, and their dated actions; each
   * action lies in its zone's outline and dates. A group without a `region`
   * holds actions in no mapped zone (a campaign across a whole country).
   */
  partisans?: { force: ForceId; name: string; region?: LonLat[]; from: string; to: string; source: string; actions: PartisanAction[] }[];
  civilians?: CivilianMarker[];
};

/**
 * A headquarters' area of command over time and its moves (spec §11,
 * "Command"). The timeline steps through the scene's phases; the area
 * shown at a phase is the last one dated on or before it.
 */
export type CommandData = {
  bbox: Region;
  view?: Region;
  land: LonLat[][];
  labels: MapLabel[];
  cities?: { name: string; at: LonLat; capital?: boolean }[];
  /** The ground under the command on each date, with the map it is traced from. */
  areas: { date: string; area: LonLat[][]; source: string }[];
  hqs: (Omit<SceneHq, "force"> & { force?: ForceId })[];
  /** The records (catalogue ids) of the commands and campaigns under it. */
  subordinate: string[];
};

/* ------------------------------------------------- naval and air scenes */

/**
 * A port or naval base on a naval scene's map, in use from `from` to `to`
 * (inclusive; absent, the whole record). Drawn by the features layer.
 */
export type NavalPort = { force: ForceId; name: string; label?: string; kind?: "port" | "naval_base"; at: LonLat; from?: string; to?: string; source: string };

/**
 * The sea a force's aircraft could cover from `from` to `to` (inclusive):
 * rings in lon/lat, drawn over the sea. The rings of one force in place on
 * any one date never cross each other (a gap in the cover is a hole).
 */
export type AirCover = { force: ForceId; from: string; to: string; area: LonLat[][]; source: string };

/** A convoy: its route, the days it sailed (`date` to `to`), its ships and the merchant ships it lost. */
export type Convoy = {
  name: string;
  force: ForceId;
  route: LonLat[];
  /** Sailed; `to`, arrived. */
  date: string;
  to: string;
  /** Where the convoy's marker sits: where it was attacked (absent, the middle of its route). */
  at?: LonLat;
  escorts: string[];
  ships: number;
  lost: number;
  /** What happened, plainly (crews' deaths are stated, never shown). */
  text?: string;
  source: string;
};

/** A U-boat pack, a raider, a carrier or a battle group at sea from `date` to `to`, along `path`. */
export type NavalGroup = {
  force: ForceId;
  name: string;
  kind: "uboats" | "raider" | "carrier" | "battle";
  path: LonLat[];
  date: string;
  to?: string;
  /** Where the group's marker sits (absent, the middle point of its path). */
  at?: LonLat;
  text?: string;
  source: string;
};

/** A ship sunk: a quiet, dated marker with its sourced text (lives lost where sourced). `force`: the side the ship sailed for. */
export type Sinking = { date: string; at: LonLat; name: string; force: ForceId; text: string; source: string };

/**
 * The war at sea (spec §11, "Naval"): convoys and their escorts, U-boat
 * packs, raiders and battle groups, ports and the air cover over the sea
 * (the mid-Atlantic gap), sinkings as dated markers. Drawn on the battle
 * engine's projection of `bbox` like an operational scene.
 */
export type NavalData = {
  bbox: Region;
  view?: Region;
  land: LonLat[][];
  labels: MapLabel[];
  cities?: { name: string; at: LonLat; capital?: boolean }[];
  /** The scene's phases (date and title), the same as the scene's. */
  phases: { date: string; title: string }[];
  ports: NavalPort[];
  /** Headquarters ashore (Western Approaches, the U-boat command), dated; entries sharing a unit are one HQ that moved. */
  hqs?: SceneHq[];
  airCover: AirCover[];
  convoys: Convoy[];
  groups: NavalGroup[];
  sinkings: Sinking[];
};

/** A base on an air scene's map: an airfield (fighter or bomber), a radar station or a flak site, in place from `from` to `to`. */
export type AirBase = {
  force: ForceId;
  name: string;
  label?: string;
  /** The units based there, as the source gives them. */
  unit?: string;
  at: LonLat;
  kind: "fighter" | "bomber" | "radar" | "flak";
  from?: string;
  to?: string;
  source: string;
};

/** A raid on one day: the stream from `from` (a base or area, in words) to `target` (one of the scene's targets or bases, by name) along `route`. */
export type AirRaid = {
  date: string;
  force: ForceId;
  from: string;
  target: string;
  aircraft: number;
  lost: number;
  route: LonLat[];
  /** The time of day, to tell apart two raids on one place on one day (London at midday and in the afternoon of 15 September). */
  time?: "morning" | "midday" | "afternoon" | "night";
  /** What the source says of it (who flew, what was hit), plainly. */
  text?: string;
  source: string;
};

/**
 * A place bombed. Never a force: a city's damage and its civilian dead are
 * sourced text in `civilians`, shown in its tooltip and the page's text,
 * never animated (spec §11).
 */
export type AirTarget = { name: string; at: LonLat; kind: "city" | "industry" | "airfield" | "port"; civilians?: string; source: string };

/**
 * The war in the air (spec §11, "Air"): bases, radar chains and flak,
 * dated raids as bomber streams from bases to targets, the targets with
 * their sourced text. Drawn on the battle engine's projection of `bbox`.
 */
export type AirData = {
  bbox: Region;
  view?: Region;
  land: LonLat[][];
  labels: MapLabel[];
  cities?: { name: string; at: LonLat; capital?: boolean }[];
  /** The scene's phases (date and title), the same as the scene's. */
  phases: { date: string; title: string }[];
  bases: AirBase[];
  /** The commands' headquarters (Fighter Command, its groups, the Luftflotten), dated. */
  hqs?: SceneHq[];
  raids: AirRaid[];
  targets: AirTarget[];
};

export type Phase = { date: string; title: string; text: string };

export type Scene = {
  /** The record id; the module's file name. */
  id: string;
  kind: Kind;
  /** The record's forces, exactly as in the catalogue. */
  forces: ForceDef[];
  sources: Source[];
  summary: string;
  outcome: string;
  aftermath: string;
  /** Civilians in this record: figures and sources stated plainly; never animated as targets. */
  civilians?: string;
  phases: Phase[];
  data: TacticalData | OperationalData | NavalData | AirData | CommandData;
};
