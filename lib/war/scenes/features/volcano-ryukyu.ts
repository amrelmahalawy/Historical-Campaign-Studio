/*
  Historical features for the Iwo Jima scene (spec §6): Kuribayashi's and Senda's HQs, the Marine corps and division CPs ashore,
  the three airfields (Japanese and American use), the Meat Grinder, the Gorge, the beach dumps and the pre-war villages.
  Every position carries its source. Features left out for lack of a source are listed in the Task 8 report.
  Positions marked "offset" are a published point moved by the distance and direction the cited history gives.
*/
import type { MapFeature } from "../../types";

export const FEATURES: MapFeature[] = [
  /* ------------------------------------------------------------ Japanese HQs */
  {
    id: "109-div-hq-kita",
    kind: "division_hq",
    force: "japan",
    name: "109th Division and island command post (Kuribayashi), north-east of Kita",
    label: "Kuribayashi's HQ",
    unit: "109th Division",
    at: [141.32456, 24.80481],
    from: "1945-02-19",
    to: "1945-03-16",
    source:
      "Bartley, Iwo Jima: Amphibious Epic (USMC 1954), p. 15; Garand & Strobridge, Western Pacific Ops (USMC 1971), pp. 455, 701; offset 500 yd NE of Kita (Wikidata Q102389960)",
  },
  {
    id: "109-div-final-cave-gorge",
    kind: "command_post",
    force: "japan",
    name: "Kuribayashi's last command cave (with Ikeda and Ichimaru), south-east end of the Gorge",
    label: "Last cave",
    unit: "109th Division",
    at: [141.32294, 24.80825],
    from: "1945-03-17",
    to: "1945-03-26",
    source:
      "Garand & Strobridge, Western Pacific Ops (USMC 1971), pp. 701-702; Bartley (USMC 1954), p. 178: gorge 500 yd S of Kitano Point; offset from Kitano Point (Wikidata Q102391553)",
  },
  {
    id: "2-mixed-bde-hq",
    kind: "command_post",
    force: "japan",
    name: "2nd Mixed Brigade HQ (Senda), tunnels east of Airfield No. 2",
    label: "2nd Mxd Bde HQ",
    unit: "2nd Mixed Brigade",
    at: [141.32974, 24.78417],
    from: "1945-02-19",
    to: "1945-03-10",
    source:
      "Bartley (USMC 1954), p. 15 ('800 yards east of Airfield Number 2'), chronology p. 217 (salient gone 10 Mar); offset from Central Field (Wikipedia coordinates)",
  },
  {
    id: "communications-centre-kita",
    kind: "bunker",
    force: "japan",
    name: "Main communications centre, concrete blockhouse just south of Kita",
    label: "Signal blockhouse",
    unit: "109th Division",
    at: [141.32136, 24.80008],
    schematic: true,
    source:
      "Bartley (USMC 1954), pp. 14-15; Garand & Strobridge (USMC 1971), p. 456; position: 200 m south of Kita (Wikidata Q102389960) for 'just south of Kita'",
  },
  {
    id: "hill-382-radar",
    kind: "radar",
    force: "japan",
    name: "Japanese radar and radio-weather station on Hill 382 (wrecked before the landing)",
    label: "Radar, Hill 382",
    at: [141.32847, 24.78375],
    from: "1945-02-19",
    to: "1945-03-02",
    schematic: true,
    source:
      "Bartley (USMC 1954), p. 149 (radar station atop Nidan Iwa), p. 164; Garand & Strobridge (USMC 1971), p. 455; position as Hill 382 (see that feature)",
  },

  /* ------------------------------------------------------- Japanese strongpoints */
  {
    id: "suribachi-defences",
    kind: "strongpoint",
    force: "japan",
    name: "Mount Suribachi defences (312th Independent Infantry Battalion and naval guns)",
    label: "Suribachi",
    at: [141.29111, 24.75306],
    from: "1945-02-19",
    to: "1945-02-23",
    schematic: true,
    source:
      "Bartley (USMC 1954), pp. 9, 11, 77; position: Point Hotrocks, 24°45'11\"N 141°17'28\"E, Suribachi's highest peak per Bartley ch. IV n. 1 (TF 51 OpPlan)",
  },
  {
    id: "hill-382",
    kind: "strongpoint",
    force: "japan",
    name: "Hill 382 (Nidan Iwa), the Meat Grinder, with Nishi's dug-in tanks",
    label: "Hill 382",
    unit: "2nd Mixed Brigade",
    at: [141.32847, 24.78375],
    from: "1945-02-19",
    to: "1945-03-02",
    schematic: true,
    source:
      "Garand & Strobridge (USMC 1971), p. 447 ('halfway between Motoyama and Minami'), p. 646; Bartley p. 164; midpoint of Wikidata Q102389553 and Q102387683",
  },
  {
    id: "turkey-knob-amphitheater",
    kind: "strongpoint",
    force: "japan",
    name: "Turkey Knob blockhouse and the Amphitheater (2nd Mixed Brigade)",
    label: "Turkey Knob",
    at: [141.32847, 24.77879],
    from: "1945-02-19",
    to: "1945-03-10",
    schematic: true,
    source:
      "Bartley (USMC 1954), p. 149 ('Six hundred yards south of 382'), chronology p. 217 (salient pinched out 10 Mar); offset from the Hill 382 feature",
  },
  {
    id: "the-gorge",
    kind: "strongpoint",
    force: "japan",
    name: "The Gorge ('Death Valley'), the last Japanese pocket",
    label: "The Gorge",
    unit: "145th Infantry Regiment",
    at: [141.32294, 24.80825],
    from: "1945-03-16",
    to: "1945-03-26",
    schematic: true,
    source:
      "Bartley (USMC 1954), p. 178 (gorge near the coast 500 yd S of Kitano Point, held to 26 Mar); Garand & Strobridge p. 702; offset from Kitano Point (Wikidata Q102391553)",
  },

  /* ---------------------------------------------------------- Japanese airfields */
  {
    id: "chidori-airfield",
    // Engine choice: Japanese aircraft in this scene come in from off the map, not from the island's fields.
    noSorties: true,
    kind: "airfield",
    force: "japan",
    name: "Airfield No. 1 (Chidori, Motoyama No. 1)",
    label: "Airfield No. 1",
    at: [141.30442, 24.76611],
    from: "1945-02-19",
    to: "1945-02-20",
    schematic: true,
    bearing: 45,
    size: 1532,
    runways: [
      { heading: 45, length: 1532, note: "NE-SW, 5,025 ft (Bldg the Navy's Bases II p. 370; direction: Garand & Strobridge p. 595)" },
      { heading: 0, length: 1209, note: "N-S (Garand & Strobridge p. 595); its length is not given, drawn at the field's second strip, 3,965 ft (Bldg the Navy's Bases II p. 370)" },
      { heading: 135, length: 1209, note: "NW-SE (Garand & Strobridge p. 595); its length is not given, drawn at 3,965 ft like the N-S strip" }
    ],
    source:
      "Bldg the Navy's Bases vol. II (1947), p. 370 (5,025 ft strip; NE-SW runway); Bartley p. 83 (taken 20 Feb); Pacific Wrecks Motoyama No. 1; position: Wikidata Q102385225; runways: Craven & Cate, The AAF in WWII vol. V (1953), pp. 593-594; Garand & Strobridge (USMC 1971), pp. 595-597",
  },
  {
    id: "motoyama-airfield-2",
    // Engine choice: Japanese aircraft in this scene come in from off the map, not from the island's fields.
    noSorties: true,
    kind: "airfield",
    force: "japan",
    name: "Airfield No. 2 (Motoyama No. 2), X of two runways",
    label: "Airfield No. 2",
    at: [141.3225, 24.78417],
    from: "1945-02-19",
    to: "1945-02-27",
    schematic: true,
    bearing: 45,
    size: 1593,
    runways: [
      { heading: 45, length: 1593, note: "NE-SW, 5,225 ft, the main runway (Bldg the Navy's Bases II pp. 370-371; Craven & Cate V p. 594)" },
      { heading: 90, length: 1349, note: "E-W, 4,425 ft, crossing the main runway in an X (Bldg the Navy's Bases II p. 370; Craven & Cate V pp. 593-594)" }
    ],
    source:
      "Bldg the Navy's Bases vol. II (1947), p. 370 (5,225 ft); Bartley pp. 149, 216 (main NE-SW runway; overrun 27 Feb); position: Central Field 24°47'03\"N 141°19'21\"E (Wikipedia); runways: Craven & Cate, The AAF in WWII vol. V (1953), pp. 593-594; Garand & Strobridge (USMC 1971), pp. 595-597",
  },
  {
    id: "motoyama-airfield-3",
    // Engine choice: Japanese aircraft in this scene come in from off the map, not from the island's fields.
    noSorties: true,
    kind: "airfield",
    force: "japan",
    name: "Airfield No. 3 (Motoyama No. 3), unfinished",
    label: "Airfield No. 3",
    at: [141.32519, 24.79791],
    from: "1945-02-19",
    to: "1945-03-03",
    schematic: true,
    size: 1158,
    runways: [{ heading: 90, length: 1158, note: "a 3,800 ft strip begun (Bldg the Navy's Bases II p. 370; Craven & Cate V p. 593); its heading is in no source, drawn east-west" }],
    source:
      "Bldg the Navy's Bases vol. II (1947), p. 370 (3,800 ft strip begun); Bartley chronology p. 216 (cleared 3 Mar); position: North Field (Wikidata Q102386477); runways: Craven & Cate, The AAF in WWII vol. V (1953), pp. 593-594; Garand & Strobridge (USMC 1971), pp. 595-597",
  },

  /* ------------------------------------------------------- US corps and divisions */
  {
    id: "vac-cp-west-beach",
    kind: "corps_hq",
    force: "allies",
    name: "V Amphibious Corps command post (Schmidt), near the western beaches",
    label: "VAC CP",
    unit: "V Amphibious Corps",
    at: [141.29361, 24.77],
    from: "1945-02-24",
    to: "1945-03-26",
    source:
      "Garand & Strobridge (USMC 1971), pp. 564, 603 ('VAC headquarters on the west beach'); Bartley p. 193 (closed 26 Mar); position: Chidorigahama beach (Wikidata Q49320366)",
  },
  {
    id: "5-mardiv-cp-airfield-1",
    kind: "command_post",
    force: "allies",
    name: "US 5th Marine Division CP, south end of Airfield No. 1",
    label: "5th MarDiv CP",
    unit: "US 5th Marine Division",
    at: [141.30442, 24.76066],
    from: "1945-02-19",
    to: "1945-03-26",
    source:
      "Bartley (USMC 1954), p. 67 (ADC advance CP 19 Feb), p. 79 (division CP 20 Feb), p. 193; offset 600 m S of Airfield No. 1 (Wikidata Q102385225), half its N-S strip",
  },
  {
    id: "4-mardiv-cp-quarry",
    kind: "command_post",
    force: "allies",
    name: "US 4th Marine Division CP (Cates), knocked-out pillbox near the quarry",
    label: "4th MarDiv CP",
    unit: "US 4th Marine Division",
    at: [141.32318, 24.77157],
    from: "1945-02-23",
    to: "1945-03-18",
    source:
      "Bartley (USMC 1954), p. 93 (ashore 23 Feb); Garand & Strobridge pp. 610 ('near the fortified quarry'), 708 (closed 18 Mar); position: the quarry (Wikidata Q102387247)",
  },
  {
    id: "3-mardiv-cp-airfield-1",
    kind: "command_post",
    force: "allies",
    name: "US 3rd Marine Division CP (Erskine), northern tip of Airfield No. 1",
    label: "3rd MarDiv CP",
    unit: "US 3rd Marine Division",
    at: [141.30442, 24.77157],
    from: "1945-02-24",
    to: "1945-03-26",
    source:
      "Garand & Strobridge (USMC 1971), p. 565, p. 710 (embarked 27 Mar); Bartley p. 97; offset 600 m N of Airfield No. 1 (Wikidata Q102385225), half its N-S strip",
  },

  /* ----------------------------------------------------- US installations ashore */
  {
    id: "beach-dumps-landing-beaches",
    kind: "depot",
    force: "allies",
    name: "Beach dumps behind the south-east landing beaches",
    label: "Beach dumps",
    unit: "VAC Shore Party",
    at: [141.30889, 24.76139],
    from: "1945-02-19",
    to: "1945-03-26",
    schematic: true,
    stocks: ["ammunition", "fuel", "rations"],
    source:
      "Bartley (USMC 1954), pp. 67, 87; Garand & Strobridge p. 526 (25th Marines ammunition and fuel dump); stocks: general beach dumps; position: Okinahama beach (Wikidata Q49322342)",
  },
  {
    id: "38-field-hospital",
    kind: "field_hospital",
    force: "allies",
    name: "38th Field Hospital (US Army), bivouac near the western beaches",
    label: "38th Field Hosp",
    unit: "38th Field Hospital",
    at: [141.29361, 24.77],
    from: "1945-03-03",
    to: "1945-03-26",
    schematic: true,
    source:
      "Bartley (USMC 1954), p. 113 (ashore by D+12); Garand & Strobridge pp. 708-710 (overrun 26 Mar, units near western beaches); position: Chidorigahama (Wikidata Q49320366)",
  },
  {
    id: "south-field",
    kind: "airfield",
    force: "allies",
    name: "South Field (ex-Airfield No. 1), first US aircraft 26 Feb, first B-29 4 Mar",
    label: "South Field",
    unit: "VAC and 9th Naval Construction Brigade",
    at: [141.30442, 24.76611],
    from: "1945-02-26",
    to: "1945-03-26",
    schematic: true,
    bearing: 45,
    size: 1219,
    runways: [
      { heading: 45, length: 1219, width: 61, note: "NE-SW, graded to 4,000 ft by 2 Mar (Craven & Cate V p. 594; Garand & Strobridge p. 597 gives 4,700 ft), all runways to be 200 ft wide (Craven & Cate V p. 594)" },
      { heading: 0, length: 1209, width: 61, note: "N-S, finished 4 Mar (Garand & Strobridge p. 597); its length is not given, drawn at the Japanese second strip's 3,965 ft" },
      { heading: 135, length: 1209, width: 61, note: "NW-SE, finished 4 Mar (Garand & Strobridge p. 597); its length is not given, drawn at 3,965 ft" }
    ],
    source:
      "Bldg the Navy's Bases vol. II (1947), pp. 370-371 (NE-SW runway in use 26 Feb); Pacific Wrecks, Motoyama No. 1 (graded to 4,000 ft by 2 Mar); position: Wikidata Q102385225; runways: Craven & Cate, The AAF in WWII vol. V (1953), pp. 593-594; Garand & Strobridge (USMC 1971), pp. 595-597",
  },
  {
    id: "central-field",
    kind: "airfield",
    force: "allies",
    name: "Central Field (ex-Airfield No. 2), operational 16 March",
    label: "Central Field",
    at: [141.3225, 24.78417],
    from: "1945-03-16",
    to: "1945-03-26",
    schematic: true,
    bearing: 45,
    size: 1585,
    runways: [
      { heading: 45, length: 1585, width: 61, note: "NE-SW, graded to 5,200 ft by 16 Mar (Craven & Cate V p. 594; Garand & Strobridge p. 600), 200 ft wide (Craven & Cate V p. 594)" },
      { heading: 90, length: 1463, width: 61, note: "E-W, graded to 4,800 ft by 16 Mar (Craven & Cate V p. 594; Garand & Strobridge p. 600), 200 ft wide" }
    ],
    source:
      "Bldg the Navy's Bases vol. II (1947), pp. 371-372 (the NE-SW strip, later the B-29 runway); Craven & Cate, The AAF in WWII vol. V (1953), p. 594, and Garand & Strobridge (USMC 1971), p. 600 (operational 16 Mar, one strip graded to 5,200 ft, the other to 4,800); position: Wikipedia 'Central Field (Iwo Jima)' coordinates",
  },

  /* ------------------------------------------------------------ pre-war villages */
  {
    id: "town-motoyama",
    kind: "town",
    force: null,
    name: "Motoyama, largest village, by the sulphur mine and refinery",
    at: [141.33333, 24.78806],
    source:
      "Wikidata Q102389553 / GeoNames 'Motoyama' coordinates; Garand & Strobridge (USMC 1971), p. 445; Bartley p. 104 (ruins taken by the 3rd Marine Division)",
  },
  {
    id: "town-kita",
    kind: "town",
    force: null,
    name: "Kita, northernmost village",
    at: [141.32136, 24.80189],
    source: "Wikidata Q102389960 coordinates; Garand & Strobridge (USMC 1971), pp. 445, 455 (Kuribayashi's CP 500 yd to the north-east)",
  },
  {
    id: "town-nishi",
    kind: "town",
    force: null,
    name: "Nishi, village in the north-west",
    at: [141.31028, 24.7975],
    source: "Wikidata Q102390000 / GeoNames 'Nishi' coordinates; Garand & Strobridge (USMC 1971), p. 445",
  },
  {
    id: "town-minami",
    kind: "town",
    force: null,
    name: "Minami, village on the Japanese main line east of Airfield No. 2",
    at: [141.32361, 24.77944],
    source: "Wikidata Q102387683 / GeoNames 'Minami' coordinates; Garand & Strobridge (USMC 1971), pp. 445, 459",
  },
  {
    id: "town-higashi",
    kind: "town",
    force: null,
    name: "Higashi, village in the east where Senda's last pocket held out",
    at: [141.33917, 24.7825],
    source: "Wikidata Q102389304 / GeoNames 'Higashi' coordinates; Garand & Strobridge (USMC 1971), pp. 445, 680",
  },
  {
    id: "town-chidori",
    kind: "town",
    force: null,
    name: "Chidori (Chidorigahara), the plain below Airfield No. 1",
    at: [141.29465, 24.76064],
    source:
      "GSI map place name 千鳥ヶ原 (OpenStreetMap node 5996386821, source GSImaps/std); Garand & Strobridge (USMC 1971), p. 453 (Chidori airfield and high ground)",
  },

  /* -------------------------------------------------------------------- landmarks */
  {
    id: "flag-raising-site",
    kind: "landmark",
    force: null,
    name: "Flag-raising site on the summit of Mount Suribachi",
    label: "Flag raising",
    at: [141.28916, 24.75034],
    from: "1945-02-23",
    source:
      "Bartley (USMC 1954), p. 77 (colours raised 23 Feb); position: US Marine Corps memorial on the summit (OpenStreetMap node 9468233293)",
  },
  {
    id: "kitano-point",
    kind: "landmark",
    force: null,
    name: "Kitano Point, northern tip of the island",
    at: [141.32294, 24.81238],
    source: "Wikidata Q102391553 coordinates; Garand & Strobridge (USMC 1971), p. 455; Bartley p. 178",
  },
  {
    id: "the-quarry",
    kind: "landmark",
    force: null,
    name: "The quarry above the East Boat Basin, right flank of the landing",
    label: "Quarry",
    at: [141.32318, 24.77157],
    source: "Wikidata Q102387247 'Quarry (Iwo Jima)' coordinates; Bartley (USMC 1954), p. 62 (L/3/25 on top of the quarry, D-Day)",
  },
  {
    id: "east-boat-basin",
    kind: "landmark",
    force: null,
    name: "East Boat Basin",
    at: [141.32518, 24.77073],
    source: "Wikidata Q102392085 'East Boat Bay' coordinates; Garand & Strobridge (USMC 1971), pp. 459, 650",
  },
];
