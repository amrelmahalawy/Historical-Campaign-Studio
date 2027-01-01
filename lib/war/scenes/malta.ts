/*
  The Siege of Malta, 11 June 1940 – 20 November 1942 (spec §11, "Air"):
  the island's airfields and the raids from Sicily, from the first Italian
  raid to the arrival of the 'Stoneage' convoy that raised the siege.

  Only raids for which a source we read gives both the number of attackers
  and the number lost are drawn as streams: five in January–March 1941 and
  one in October 1942, all from the official account, The Air Battle of
  Malta (HMSO 1944). Its losses are the defenders' claims, and the text of
  each raid says so. The spring 1942 assault, the heaviest of all, is told
  in its phases' text with the monthly figures of the official histories:
  no source we read gives one of its raids with both figures. Convoys,
  carriers flying in Spitfires and the George Cross have no place on an air
  map; their dates and sources are in the phases.

  The streams come from Sicily, off the map to the north: each starts at the
  map's edge. Airfield positions are those of Playfair's map 5 (vol. II,
  facing p. 43), placed on today's coordinates of the same airfields.
*/
import { recordById } from "../catalogue";
import type { AirData, Scene } from "../types";
import { MALTA_LAND } from "./geo/malta";

const ABM = "The Air Battle of Malta: The Official Account of the R.A.F. in Malta, June 1940 to November 1942 (HMSO 1944)";
const PLAYFAIR_I = "Playfair, The Mediterranean and Middle East, vol. I (HMSO 1954)";
const PLAYFAIR_II = "Playfair, The Mediterranean and Middle East, vol. II (HMSO 1956)";
const RICHARDS = "Richards and Saunders, Royal Air Force 1939–1945, vol. II: The Fight Avails (HMSO 1954)";
const ROSKILL = "Roskill, The War at Sea, vol. II (HMSO 1956)";
const MAP5 = `${PLAYFAIR_II}, map 5 ('Malta, showing airfields in spring 1941', facing p. 43)`;

const phases = [
  { date: "1940-06-11", title: "The first raids" },
  { date: "1941-01-16", title: "The Illustrious blitz" },
  { date: "1941-02-26", title: "Fliegerkorps X against the airfields" },
  { date: "1942-03-20", title: "The spring assault" },
  { date: "1942-05-09", title: "Spitfires and the Welshman" },
  { date: "1942-08-13", title: "Pedestal" },
  { date: "1942-10-11", title: "The last blitz" },
  { date: "1942-11-20", title: "The siege is raised" },
];

const data: AirData = {
  bbox: { lon0: 13.8, lon1: 15.0, lat0: 35.6, lat1: 36.2 },
  land: MALTA_LAND,
  labels: [
    { text: "Malta Channel (Sicily lies 90 km north)", at: [14.45, 36.15], kind: "sea" },
    { text: "Mediterranean Sea", at: [14.75, 35.68], kind: "sea" },
    { text: "GOZO", at: [14.25, 36.07], kind: "region" },
  ],
  cities: [
    { name: "Valletta", at: [14.514, 35.899], capital: true },
    { name: "Rabat and Mdina", at: [14.402, 35.884] },
    { name: "Victoria (Rabat), Gozo", at: [14.24, 36.045] },
  ],
  phases,
  bases: [
    { force: "uk", kind: "fighter", name: "Hal Far airfield", label: "Hal Far", unit: "The station's Sea Gladiators, later Hurricanes; No. 830 Squadron FAA (Swordfish)", at: [14.522, 35.818], source: `${MAP5}; bombed in the first raid of 11 June 1940 (${PLAYFAIR_I}, p. 119); the Swordfish squadron, ${PLAYFAIR_II}, p. 45` },
    { force: "uk", kind: "bomber", name: "Luqa airfield", label: "Luqa", unit: "No. 148 Squadron (Wellingtons) and No. 69 Squadron (Glenn Martins) in early 1941", at: [14.477, 35.857], from: "1941-01", source: `${MAP5}; ${PLAYFAIR_II}, p. 45 (the squadrons) and p. 46 (Luqa attacked on 18 January 1941). In use by January 1941; the day it opened in 1940 is not in the sources read, so it is shown from January 1941` },
    { force: "uk", kind: "fighter", name: "Takali airfield", label: "Takali", at: [14.418, 35.894], from: "1941-01", source: `${MAP5}; ${PLAYFAIR_II}, p. 45 (the three airfields of early 1941). Shown from January 1941: when it came into RAF use in 1940 is not in the sources read` },
  ],
  raids: [
    {
      date: "1941-01-16",
      force: "axis",
      from: "Sicily (Fliegerkorps X)",
      target: "Grand Harbour and the Three Cities",
      aircraft: 70,
      lost: 10,
      route: [[14.95, 36.2], [14.75, 36.02], [14.55, 35.91], [14.517, 35.887]],
      text: "Over seventy aircraft, Ju 88s escorted by Italian CR.42s, then Ju 87 dive-bombers, attack from the north-east between one o'clock and a quarter to three. Their target is the carrier Illustrious under repair in French Creek; she is hit once. The defenders claimed ten (five by fighters, five by guns); German records show sixteen of their aircraft lost over Malta in the whole week the carrier lay in harbour (Playfair I, p. 322).",
      source: `${ABM}, ch. III, 'The Luck of the Illustrious' (pp. 21–25); ${PLAYFAIR_I}, p. 322; approach from the north-east as the account gives it, the route itself schematic`,
    },
    {
      date: "1941-01-18",
      force: "axis",
      from: "Sicily (Fliegerkorps X)",
      target: "Luqa airfield",
      aircraft: 80,
      lost: 11,
      route: [[14.62, 36.2], [14.55, 36.0], [14.477, 35.857]],
      text: "More than eighty aircraft dive-bomb Luqa and Hal Far to pin down the fighters; Luqa is out of use for a time and six British aircraft are destroyed on the ground. The defenders claimed eleven (seven by fighters, four by guns).",
      source: `${ABM}, p. 25; ${PLAYFAIR_I}, p. 322 (Luqa unserviceable for several days, six aircraft destroyed on the ground); route schematic`,
    },
    {
      date: "1941-02-26",
      force: "axis",
      from: "Sicily (Fliegerkorps X)",
      target: "Luqa airfield",
      aircraft: 82,
      lost: 7,
      route: [[14.4, 36.2], [14.44, 36.0], [14.477, 35.857]],
      text: "Thirty Ju 87s and twelve Ju 88s escorted by twenty to thirty fighters, with ten Do 215s and ten He 111s (82 at the least) attack Luqa; eight Hurricanes go up. The defenders claimed seven confirmed (five by guns, two by fighters) and eleven probables. Six Wellingtons are burnt out on the ground and Luqa is out of use for nearly two days.",
      source: `${ABM}, p. 28; route schematic`,
    },
    {
      date: "1941-03-05",
      force: "axis",
      from: "Sicily (Fliegerkorps X)",
      target: "Hal Far airfield",
      aircraft: 100,
      lost: 16,
      route: [[14.78, 36.2], [14.66, 35.95], [14.522, 35.818]],
      text: "A blitz of several formations, 'certainly no less than one hundred aircraft', at least sixty of them bombers, attacks Hal Far and machine-guns Kalafrana: barracks, hangars, water and power are hit and the airfield is out of use. The defenders claimed sixteen confirmed (seven by fighters, nine by guns) for one Hurricane and its pilot. The official account says only that 'March opened' with this raid; Playfair names heavy raids on Hal Far on 5 and 7 March, so the day is inferred as 5 March.",
      source: `${ABM}, pp. 28–29 (the signal quoted there); ${PLAYFAIR_II}, pp. 47, 57 (heavy raids on 5 and 7 March); the date is inferred; route schematic`,
    },
    {
      date: "1941-03-23",
      force: "axis",
      from: "Sicily (Fliegerkorps X)",
      target: "Grand Harbour and the Three Cities",
      aircraft: 50,
      lost: 13,
      route: [[14.68, 36.2], [14.6, 36.0], [14.517, 35.887]],
      text: "The day the first supply convoy since January arrives, thirty Ju 87s escorted by twenty Me 109s attack the ships in Grand Harbour at 1.35 p.m. Fourteen Hurricanes claim nine of the dive-bombers and the guns four more; the merchantmen are only slightly damaged.",
      source: `${ABM}, p. 30; ${PLAYFAIR_II}, p. 51 (the convoy arrived on 23 March); route schematic`,
    },
    {
      date: "1942-10-11",
      force: "axis",
      from: "Sicily (Luftflotte 2)",
      target: "Luqa airfield",
      aircraft: 58,
      lost: 15,
      route: [[14.55, 36.2], [14.5, 36.0], [14.477, 35.857]],
      text: "The last blitz opens with fifty-eight bombers under a fighter escort whose numbers the account does not give; the Spitfires claimed eight of the bombers and seven of the fighters, most of them before they reached the island. By German radio the object was to keep the squadrons grounded and deny the port of Valletta: the sources name no single target, and the stream is drawn to Luqa, the main airfield, as an approximation.",
      source: `${ABM}, p. 90; ${RICHARDS}, pp. 231–232 (from 11 October between 200 and 280 aircraft a day; some bombs fell on the airfields nearly every day); the target is approximate`,
    },
  ],
  targets: [
    {
      name: "Grand Harbour and the Three Cities",
      at: [14.517, 35.887],
      kind: "city",
      civilians:
        "The dockyard creeks lie among the Three Cities, Senglea, Vittoriosa and Cospicua, across the harbour from Valletta. When the first raids came in June 1940 there was a general exodus from the Three Cities; seventy civilians were killed that month (Playfair I, p. 120). The attack on the Illustrious on 16 January 1941 wiped out some 200 houses and damaged 500 more, and caused about a hundred civilian casualties (Air Battle of Malta, ch. III; Playfair I, p. 322). In March and April 1942 Valletta, the Three Cities and the dockyard were wrecked; the Opera House was demolished. Across the siege 1,468 civilians were killed or died of their injuries, about one in every 200 people (Air Battle of Malta, p. 8). The marker stands on the dockyard creek, not on the towns.",
      source: `${ABM}, pp. 8, 21–25, 54–64; ${PLAYFAIR_I}, pp. 120, 322; the point is French Creek, where the Illustrious lay`,
    },
  ],
};

const scene: Scene = {
  id: "malta",
  kind: "air",
  forces: recordById("malta")!.forces,
  sources: [
    { title: "The Air Battle of Malta: The Official Account of the R.A.F. in Malta, June 1940 to November 1942", author: "Air Ministry and Ministry of Information", year: 1944, kind: "official", page: "pp. 8, 21–30, 54–71, 78–83, 90–94; read in the archive.org scan, whose running heads give some pages only, so ranges are given where the head is missing", url: "https://archive.org/details/air-battle-malta" },
    { title: "The Mediterranean and Middle East, vol. I: The Early Successes against Italy", author: "I. S. O. Playfair", year: 1954, kind: "official", page: "pp. 119–120, 319–323", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-I/index.html" },
    { title: "The Mediterranean and Middle East, vol. II: The Germans Come to the Help of Their Ally", author: "I. S. O. Playfair", year: 1956, kind: "official", page: "pp. 45–47, 51, 57; map 5", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-II/index.html" },
    { title: "Royal Air Force 1939–1945, vol. II: The Fight Avails", author: "Denis Richards and Hilary St G. Saunders", year: 1954, kind: "official", page: "pp. 190–196, 231–232", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-RAF-II/index.html" },
    { title: "The War at Sea, vol. II: The Period of Balance", author: "S. W. Roskill", year: 1956, kind: "official", page: "pp. 307, 341", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-RN-II/index.html" },
    { title: "Siege of Malta (World War II)", kind: "web", url: "https://en.wikipedia.org/wiki/Siege_of_Malta_(World_War_II)" },
  ],
  summary:
    "From Italy's entry into the war in June 1940 until November 1942 Malta, sixty miles from Sicily, was bombed almost daily and supplied only by convoys fought through from Gibraltar and Alexandria. Its aircraft, submarines and ships struck at the Axis convoys to Libya, and in 1941 and again in the spring of 1942 the Luftwaffe tried to bomb the island out of the war.",
  outcome:
    "The island held. Spitfires flown in from the carriers Wasp and Eagle in the spring and summer of 1942 won back the air over it; the last German assault of 10–19 October 1942 failed, and the 'Stoneage' convoy from Alexandria arrived on 20 November 1942, ending the siege. The official account counts 3,215 alerts, over 14,000 tons of bombs, 1,129 enemy aircraft lost and 568 of the defenders' (Air Battle of Malta, pp. 7–8).",
  aftermath:
    "Malta became a base for the invasion of Sicily in July 1943. The King awarded the island the George Cross in April 1942; it bears it in its flag.",
  civilians:
    "Malta's 270,000 people (Playfair I, p. 120) lived on a target. 1,468 civilians were killed or died of their injuries in the siege and more than 24,000 buildings were destroyed or damaged (Air Battle of Malta, p. 8); seventy died in June 1940 alone (Playfair I, p. 120) and eighty in the October 1942 raids (Air Battle of Malta, p. 90). People left the Three Cities round the dockyard in the first days and lived for long periods in rock shelters. By the summer of 1942 food was short: the siege ration could not have gone on past mid-December 1942 (Roskill II, p. 341). On 15 April 1942 the King awarded the George Cross 'to the island fortress of Malta' (Air Battle of Malta, p. 61; Richards and Saunders, p. 193, give 16 April). None of this is animated.",
  phases: [
    { date: "1940-06-11", title: "The first raids", text: "Towards five in the morning of 11 June, the day after Italy declared war, ten Italian aircraft bomb the dockyard and Hal Far (Playfair I, p. 119; other accounts give 55 bombers and 21 fighters). The island has 34 heavy and 8 light anti-aircraft guns, one radar set and three Sea Gladiators; by the end of June there have been 36 more attacks and four Hurricanes have arrived. No source we read gives the first raids' losses, so none is drawn." },
    { date: "1941-01-16", title: "The Illustrious blitz", text: "The carrier Illustrious, crippled by German dive-bombers on 10 January, lies under repair in French Creek. On the 16th Fliegerkorps X attacks the harbour, on the 18th the airfields, on the 19th the harbour again; she sails on the 23rd and reaches Alexandria on the 25th (Playfair I, pp. 319–323)." },
    { date: "1941-02-26", title: "Fliegerkorps X against the airfields", text: "From February the Germans bomb by night and send Me 109 sweeps by day; heavy raids on Luqa on 26 February and on Hal Far on 5 and 7 March destroy Wellingtons on the ground, and the bombers and flying-boats are withdrawn to Egypt. The first convoy since January arrives on 23 March under attack (Playfair II, pp. 47, 51)." },
    { date: "1942-03-20", title: "The spring assault", text: "With some 400 aircraft in Sicily Kesselring opens a new phase on 20 March: estimated forces of 143 aircraft that day, 218 on the 21st, 112 on the 22nd, chiefly against Takali. The March convoy's last three ships are sunk in harbour. In March some 2,850 sorties drop 2,174 tons of bombs; in April 4,900 sorties drop 6,728 tons, mostly on the harbour and Valletta and the Three Cities. On 15 April the King awards the island the George Cross; on 20 April 47 Spitfires fly in from the US carrier Wasp, and most are destroyed or damaged within days (Richards and Saunders, pp. 191–194). No raid of these months is given in our sources with both its strength and its losses, so none is drawn." },
    { date: "1942-05-09", title: "Spitfires and the Welshman", text: "On 9 May 64 Spitfires take off from the Wasp and the Eagle and 62 reach Malta, refuelled in pens within minutes; on the 10th the fast minelayer Welshman unloads her ammunition in five hours under a smoke screen. The defenders claimed 23 aircraft that day for three Spitfires (Air Battle of Malta, pp. 70–71; Richards and Saunders, p. 196). Much of Kesselring's force has left for Russia and Africa." },
    { date: "1942-08-13", title: "Pedestal", text: "Of the fourteen merchant ships of the 'Pedestal' convoy from Gibraltar, the Port Chalmers, Melbourne Star and Rochester Castle enter Grand Harbour on the afternoon of 13 August, the Brisbane Star follows, and the tanker Ohio, towed in, arrives on the morning of the 15th (Roskill II, p. 307). The carrier Eagle is sunk on the way. Her fuel lets the strikes from Malta begin again." },
    { date: "1942-10-11", title: "The last blitz", text: "From 10 October Kesselring sends 200 to 280 aircraft a day against the island; the Spitfires meet them north of it. By 18 October he withdraws the Ju 88s. From 10 to 19 October 46 German aircraft were shot down by British count and probably as many Italian, for 30 Spitfires; the raids killed eighty people (Richards and Saunders, pp. 231–232; Air Battle of Malta, p. 90)." },
    { date: "1942-11-20", title: "The siege is raised", text: "The 'Stoneage' convoy of four ships from Alexandria reaches Malta in the small hours of 20 November, and the cruiser Euryalus and ten Hunt-class destroyers berth in Grand Harbour; by the 25th the ships are unloaded. Its arrival 'marked the final and effective relief of Malta' (Roskill II, p. 341)." },
  ],
  data,
};

export default scene;
