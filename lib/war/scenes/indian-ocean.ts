/*
  The Indian Ocean, 1940 – 15 August 1945 (spec §11, "Naval"; plan Task
  8k): the German raiders, the Japanese carriers off Ceylon, Madagascar, the
  submarine war from Penang, and the return of the Eastern Fleet.

  The record's area is wider than one map can show in detail, so the map is
  a selection: the raiders, fleet operations and sinkings that Roskill and
  Kirby describe with a place. Tracks are schematic between those places;
  positions are approximate unless the source gives them. Sinkings by
  submarine ran to several hundred and are given as totals in the text. No
  air cover is drawn: the sources read give no outline for it.
*/
import { recordById } from "../catalogue";
import type { NavalData, Scene } from "../types";
import { INDIAN_OCEAN_LAND } from "./geo/indian-ocean";

const R1 = "Roskill, The War at Sea, vol. I (HMSO 1954)";
const R2 = "Roskill, The War at Sea, vol. II (HMSO 1956)";
const R3A = "Roskill, The War at Sea, vol. III part 1 (HMSO 1960)";
const R3B = "Roskill, The War at Sea, vol. III part 2 (HMSO 1961)";
const KIRBY = "Kirby, The War against Japan, vol. II (HMSO 1958)";
const TRACK = "the track is schematic";

const PHASES = [
  { date: "1940-06-10", title: "German raiders", text: "The disguised raider Atlantis takes her first ship in the Indian Ocean on 10 June 1940, and Pinguin follows in August. They work alone, far from any base, and between them capture or sink ships from the Australian route to the Mozambique Channel (Roskill, vol. I, pp. 281–286)." },
  { date: "1941-01-23", title: "Raiders and a pocket battleship", text: "Atlantis hunts north of the Seychelles in late January, and in February the pocket battleship Admiral Scheer takes her prizes north of Madagascar and gets away from the cruisers sent after her. British ships from the East Indies Station cover the landings in Italian Somaliland (Roskill, vol. I, pp. 369, 381–382, 425)." },
  { date: "1941-05-07", title: "Pinguin and Kormoran", text: "The cruiser Cornwall finds and sinks Pinguin on 8 May 1941. In June Kormoran sinks two ships in the Bay of Bengal, and on 19 November she meets HMAS Sydney off Western Australia. Both ships are lost; no one from Sydney survives (Roskill, vol. I, pp. 383–384, 547–549)." },
  { date: "1942-03-26", title: "Japanese carriers off Ceylon", text: "Admiral Somerville takes over the Eastern Fleet at Colombo on 26 March. Nagumo's five carriers bomb Colombo on Easter Sunday, 5 April, and Trincomalee on the 9th, and sink the cruisers Cornwall and Dorsetshire and the carrier Hermes at sea. In the same days Ozawa's cruisers sink twenty-three merchant ships in the Bay of Bengal (Roskill, vol. II, pp. 23–29; Kirby, vol. II, pp. 116–126)." },
  { date: "1942-05-05", title: "Diego Suarez and the Mozambique Channel", text: "To keep Japan out of Madagascar the British take Diego Suarez from Vichy France. At the end of May midget submarines cripple the battleship Ramillies there, and in June and July Japanese submarines sink twenty ships in and near the Mozambique Channel (Roskill, vol. II, pp. 185–192)." },
  { date: "1943-06-22", title: "U-boats east of the Cape", text: "German U-boats refuel from a tanker south of Madagascar and spread out over the ocean, some working from Penang with the Japanese. From June to December 1943 fifty-seven ships of 337,169 tons are lost (Roskill, vol. III part 1, pp. 219–222)." },
  { date: "1944-02-11", title: "Tankers hunted, prisoners murdered", text: "The U-boats' two supply tankers are caught south of Mauritius in February and March 1944. On 12 February the troopship Khedive Ismail is sunk with more than 1,000 lives. In March the Japanese cruiser Tone sinks the steamer Behar, and about sixty-five of her survivors are killed on board by order (Roskill, vol. III part 1, pp. 349–351)." },
  { date: "1944-04-16", title: "The fleet strikes back", text: "Illustrious and the American carrier Saratoga bomb Sabang on 19 April 1944 and Surabaya on 17 May. A larger fleet shells and bombs Sabang again on 25 July (Roskill, vol. III part 1, pp. 354–356; vol. III part 2, pp. 200–201)." },
  { date: "1945-01-16", title: "To Malaya", text: "On its way to the Pacific the British carrier fleet bombs the oil refineries at Palembang on 24 and 29 January 1945. Rangoon is entered from the sea on 2 May, and in the early hours of 16 May five destroyers sink the cruiser Haguro in the Malacca Strait (Roskill, vol. III part 2, pp. 310, 317–320)." },
];

const data: NavalData = {
  bbox: { lon0: 30, lon1: 120, lat0: -45, lat1: 30 },
  land: INDIAN_OCEAN_LAND,
  labels: [
    { text: "Indian Ocean", at: [80.0, -14.0], kind: "sea" },
    { text: "Arabian Sea", at: [63.5, 14.5], kind: "sea" },
    { text: "Bay of Bengal", at: [89.5, 14.5], kind: "sea" },
    { text: "Southern Ocean", at: [72.0, -42.5], kind: "sea" },
    { text: "India", at: [78.5, 21.5], kind: "country" },
    { text: "Arabia", at: [46.5, 22.5], kind: "country" },
    { text: "East Africa", at: [35.6, -3.5], kind: "region" },
    { text: "Madagascar", at: [46.4, -20.0], kind: "country" },
    { text: "Burma", at: [95.6, 21.8], kind: "country" },
    { text: "Malaya", at: [102.3, 4.4], kind: "country" },
    { text: "Sumatra", at: [102.0, -1.2], kind: "region" },
    { text: "Australia", at: [118.0, -25.5], kind: "country" },
    { text: "Ceylon", at: [80.7, 7.4], kind: "country" },
  ],
  cities: [
    { name: "Bombay", at: [72.84, 18.95] },
    { name: "Calcutta", at: [88.36, 22.57] },
    { name: "Madras", at: [80.29, 13.09] },
    { name: "Rangoon", at: [96.16, 16.78] },
    { name: "Aden", at: [45.03, 12.8] },
    { name: "Durban", at: [31.03, -29.87] },
    { name: "Batavia", at: [106.83, -6.12] },
    { name: "Palembang", at: [104.76, -2.99] },
  ],
  phases: PHASES.map(({ date, title }) => ({ date, title })),
  ports: [
    { force: "allies", kind: "naval_base", name: "Colombo", label: "Colombo", at: [79.85, 6.95], source: `${R2}, pp. 23–29; ${KIRBY}, pp. 118–126` },
    { force: "allies", kind: "naval_base", name: "Trincomalee", label: "Trincomalee", at: [81.23, 8.56], source: `${R2}, pp. 26–28; ${R3B}, pp. 200, 319` },
    { force: "allies", kind: "naval_base", name: "Addu Atoll (secret fleet anchorage)", label: "Addu Atoll", at: [73.1, -0.65], from: "1942-03-26", to: "1945-08-15", source: `${R2}, p. 25` },
    { force: "allies", kind: "naval_base", name: "Kilindini, Mombasa (the Eastern Fleet's base after April 1942)", label: "Kilindini", at: [39.65, -4.07], from: "1942-04-12", to: "1945-08-15", source: `${R2}, p. 29; ${KIRBY}, p. 123 (part of the fleet sailed for it on 9 April 1942; the day of arrival is approximate)` },
    { force: "allies", kind: "port", name: "Fremantle", label: "Fremantle", at: [115.74, -32.05], source: `${R1}, p. 282; ${R3B}, p. 230` },
    { force: "vichy", kind: "naval_base", name: "Diego Suarez", label: "Diego Suarez", at: [49.3, -12.27], from: "1942-03-26", to: "1942-05-07", source: `${R2}, pp. 185–191. Vichy held it from 1940; it is shown from the phase in which it matters` },
    { force: "allies", kind: "naval_base", name: "Diego Suarez (British from 8 May 1942)", label: "Diego Suarez", at: [49.3, -12.27], from: "1942-05-08", to: "1945-08-15", source: `${KIRBY}, pp. 140–142; ${R2}, p. 191` },
    { force: "axis", kind: "naval_base", name: "Penang (Japanese and German submarines)", label: "Penang", at: [100.35, 5.41], from: "1942-04", to: "1944-10", source: `${KIRBY}, p. 142 (Japanese submarines assembled there at the end of April 1942); ${R3B}, p. 205 (closed by mines in October 1944)` },
    { force: "axis", kind: "port", name: "Sabang", label: "Sabang", at: [95.32, 5.88], from: "1942-05-05", to: "1945-08-15", source: `${R3A}, pp. 354–356. The Japanese took it in March 1942; it is shown from the phase after that` },
  ],
  airCover: [],
  convoys: [
    { name: "Troop convoy from Kilindini", force: "allies", route: [[40.2, -4.2], [50.0, -3.4], [60.0, -1.6], [72.4, 0.8], [76.0, 4.0], [79.6, 6.6]], date: "1944-02-05", to: "1944-02-14", at: [72.4, 0.8], escorts: ["the old cruiser Hawkins", "the destroyers Petard and Paladin"], ships: 5, lost: 1, text: "Five troopships bound for Colombo. I-27 sank the Khedive Ismail with over 1,000 lives; the two destroyers sank the submarine.", source: `${R3A}, p. 349; the days of sailing and arrival are approximate, and ${TRACK}` },
  ],
  groups: [
    { force: "axis", name: "Atlantis", kind: "raider", path: [[42.0, -40.0], [62.0, -30.0], [78.0, -20.0], [88.0, -10.0], [82.0, -24.0]], date: "1940-06-10", to: "1940-11", at: [78.0, -20.0], text: "Captured the Norwegian Tirrana on 10 June and the French Commissaire Ramel on 20 September, among others.", source: `${R1}, pp. 281–282; ${TRACK} and the end month approximate` },
    { force: "axis", name: "Pinguin", kind: "raider", path: [[38.0, -38.0], [47.0, -29.0], [66.0, -30.0], [90.0, -27.0], [109.0, -19.0]], date: "1940-08", to: "1940-10", at: [47.0, -29.0], text: "Took six ships between Madagascar and Western Australia, then went on to mine Australian waters.", source: `${R1}, p. 286; ${TRACK}` },
    { force: "axis", name: "Atlantis off the Seychelles", kind: "raider", path: [[70.0, -44.0], [66.0, -22.0], [58.0, -4.0], [55.0, 3.0], [52.0, 0.5]], date: "1941-01-23", to: "1941-02-10", at: [55.0, 3.0], text: "Took Mandasor, Speybank and Ketty Brøvig north of the Seychelles between 23 January and 2 February, after a refit at Kerguelen.", source: `${R1}, pp. 381–382; the last day is approximate and ${TRACK}` },
    { force: "axis", name: "Admiral Scheer", kind: "raider", path: [[36.0, -40.0], [50.0, -32.0], [58.0, -18.0], [53.0, -8.0], [51.0, -6.0], [60.0, -18.0], [46.0, -38.0]], date: "1941-02-03", to: "1941-03-01", at: [53.0, -8.0], text: "The pocket battleship made her captures on 20 and 21 February by passing herself off as a British warship. Six cruisers and the carrier Hermes searched, and an aircraft saw her, but she turned south-east and escaped.", source: `${R1}, pp. 369–370; the first and last days are approximate and ${TRACK}` },
    { force: "allies", name: "HMS Cornwall finds Pinguin", kind: "battle", path: [[44.0, -4.6], [50.0, -1.0], [54.5, 3.0], [57.0, 4.0]], date: "1941-05-07", to: "1941-05-08", at: [54.5, 3.0], text: "Five hundred miles to the south when the tanker British Emperor sent her distress call, Cornwall turned back and caught the raider next day.", source: `${R1}, pp. 383–384; ${TRACK}` },
    { force: "axis", name: "Kormoran", kind: "raider", path: [[60.0, -22.0], [80.0, -4.0], [88.0, 12.0], [90.0, -4.0], [98.0, -16.0], [111.0, -26.57]], date: "1941-06", to: "1941-11-19", at: [88.0, 12.0], text: "Sank two ships in the Bay of Bengal on 26 June. Of her crew of nearly 400, 315 were saved after the action with Sydney.", source: `${R1}, pp. 547–549; ${TRACK} but for its end` },
    { force: "axis", name: "Nagumo's carrier force", kind: "carrier", path: [[120.0, -11.0], [106.0, -10.0], [92.0, -4.0], [83.0, 0.5], [80.5, 2.2], [86.0, 1.0], [89.0, 5.0], [84.5, 8.6], [86.5, 5.0], [94.5, 6.4]], date: "1942-03-28", to: "1942-04-12", at: [80.5, 2.2], text: "Five fleet carriers with fast battleships and cruisers. They sent ninety-one bombers and thirty-six fighters against Colombo on 5 April and a like number against Trincomalee on the 9th.", source: `${KIRBY}, pp. 116–125; ${R2}, pp. 26–28; the last day is approximate and ${TRACK}` },
    { force: "axis", name: "Ozawa's Malaya Force", kind: "battle", path: [[94.0, 10.0], [89.0, 13.5], [85.0, 17.0], [87.0, 14.0], [94.0, 8.5]], date: "1942-04-04", to: "1942-04-10", at: [85.0, 17.0], text: "Cruisers, destroyers and a light carrier, split into three groups at dusk on the 5th. They sank twenty-three merchant ships of 112,312 tons, and their aircraft dropped the first bombs to fall on India.", source: `${KIRBY}, pp. 116, 125–126; ${R2}, p. 28; the first and last days are approximate and ${TRACK}` },
    { force: "allies", name: "Eastern Fleet (Admiral Somerville)", kind: "battle", path: [[79.6, 6.4], [81.5, 3.4], [77.0, 1.0], [73.4, -0.8], [76.5, 0.5], [73.4, -0.8], [60.0, -2.5], [40.4, -4.2]], date: "1942-03-30", to: "1942-04-12", at: [77.0, 1.0], text: "Warspite and four old battleships, with two fleet carriers and Hermes. Somerville looked for a chance to strike by night and did not find one; the fleet then drew back to Bombay and East Africa.", source: `${R2}, pp. 23–29; ${KIRBY}, pp. 118–124; the days are approximate and ${TRACK}` },
    { force: "allies", name: "Force F, Diego Suarez", kind: "battle", path: [[32.0, -29.6], [39.0, -24.0], [42.6, -16.0], [48.4, -12.1]], date: "1942-04-25", to: "1942-05-05", at: [42.6, -16.0], text: "Ramillies, Illustrious, Indomitable and two convoys from Durban landed the troops that took the base in three days.", source: `${KIRBY}, pp. 135–140; ${TRACK}` },
    { force: "axis", name: "Japanese submarines, Mozambique Channel", kind: "uboats", path: [[41.6, -11.0], [40.6, -17.0], [36.8, -22.5]], date: "1942-06-05", to: "1942-07", at: [40.6, -17.0], text: "Sank fourteen ships of 59,205 tons in June and twenty in all, of about 94,000 tons.", source: `${R2}, p. 185; the first day is approximate and the line schematic` },
    { force: "axis", name: "U-boats refuel off Madagascar", kind: "uboats", path: [[52.0, -30.0], [58.0, -27.0], [62.0, -22.0]], date: "1943-06-22", to: "1943-09", at: [58.0, -27.0], text: "Seven U-boats fuelled from the tanker Charlotte Schliemann at the end of June, and a new group from the Brake early in September before going on to the Arabian Sea.", source: `${R3A}, pp. 219–221; positions approximate and the line schematic` },
    { force: "allies", name: "Eastern Fleet and Saratoga, Sabang", kind: "carrier", path: [[81.6, 8.2], [84.0, 4.0], [90.0, 3.6], [94.2, 4.6]], date: "1944-04-16", to: "1944-04-21", at: [90.0, 3.6], text: "The Eastern Fleet's first strike: aircraft from Illustrious and the USS Saratoga hit the harbour's oil tanks and airfields on 19 April.", source: `${R3A}, pp. 354–356; the last day is approximate and ${TRACK}` },
    { force: "allies", name: "Illustrious and Saratoga, Surabaya", kind: "carrier", path: [[82.0, 5.0], [92.0, -14.0], [108.0, -21.0], [113.6, -21.6], [112.6, -10.6]], date: "1944-05-06", to: "1944-05-17", at: [108.0, -21.0], text: "Refuelled in Exmouth Gulf, Western Australia, and struck the oil refinery and docks at Surabaya on 17 May.", source: `${R3A}, pp. 352, 356; ${TRACK}` },
    { force: "allies", name: "British carriers to Palembang", kind: "carrier", path: [[81.6, 8.2], [88.0, 0.0], [96.0, -6.0], [102.0, -6.0], [108.0, -20.0], [115.4, -32.0]], date: "1945-01-16", to: "1945-02-04", at: [102.0, -6.0], text: "Forty-three Avengers with some eighty fighters bombed one refinery on the 24th, and a second attack followed on the 29th. Nine airmen who were taken prisoner were murdered months later.", source: `${R3B}, pp. 309–310; the day of arrival is approximate and ${TRACK}` },
    { force: "allies", name: "26th Destroyer Flotilla (Haguro)", kind: "battle", path: [[92.0, 6.6], [95.6, 6.6], [98.4, 5.6], [99.7, 4.9]], date: "1945-05-15", to: "1945-05-16", at: [98.4, 5.6], text: "Captain Power's five destroyers closed the cruiser from all sides in the dark and torpedoed her.", source: `${R3B}, pp. 319–320; ${TRACK}` },
  ],
  sinkings: [
    { date: "1941-05-08", at: [57.4, 4.0], name: "Pinguin", force: "axis", text: "German raider, sunk by HMS Cornwall midway between the Seychelles and Socotra.", source: `${R1}, pp. 383–384; position approximate` },
    { date: "1941-11-19", at: [111.0, -26.57], name: "HMAS Sydney and Kormoran", force: "allies", text: "The Australian cruiser closed the disguised raider to within 2,000 yards and was hit at once by guns and a torpedo. She drifted away on fire, and none of her company lived. The raider, also on fire, was blown up by her crew.", source: `${R1}, pp. 547–549 (26° 34′ S 111° 00′ E)` },
    { date: "1942-04-05", at: [77.9, 1.9], name: "HMS Cornwall and Dorsetshire", force: "allies", text: "Cruisers on their way to join the fleet, sunk within minutes of each other by dive-bombers. Survivors were picked up next day.", source: `${R2}, pp. 26–27; ${KIRBY}, pp. 120–122; position approximate` },
    { date: "1942-04-09", at: [81.9, 7.7], name: "HMS Hermes and others", force: "allies", text: "The carrier Hermes, with no fighters aboard, took forty hits in ten minutes. The destroyer Vampire, the corvette Hollyhock and two tankers were sunk with her. A hospital ship near by saved over 600 men.", source: `${R2}, p. 28; position approximate, some 65 miles from Trincomalee` },
    { date: "1943-10-16", at: [58.0, 25.2], name: "U-533", force: "axis", text: "German U-boat, sunk by an RAF Bisley in the Gulf of Oman.", source: `${R3A}, p. 221; position approximate` },
    { date: "1943-11-12", at: [99.9, 5.3], name: "I-34", force: "axis", text: "Japanese submarine, sunk off Penang by the British submarine Taurus.", source: `${R3A}, p. 222; position approximate` },
    { date: "1944-02-12", at: [72.4, 0.8], name: "Khedive Ismail", force: "allies", text: "British troopship, torpedoed by I-27 on the way from Kilindini to Colombo; over 1,000 lives were lost. The submarine was sunk the same day.", source: `${R3A}, p. 349. Roskill gives the month; the day is the one in general use, and the position is approximate` },
    { date: "1944-03-09", at: [87.0, -20.0], name: "Behar", force: "allies", text: "British steamer, sunk by the Japanese cruiser Tone south of the Cocos Islands. Over eighty people were picked up; about sixty-five of them were massacred on board the cruiser under the orders of Vice-Admiral Takasu.", source: `${R3A}, p. 351; position approximate` },
    { date: "1944-03-12", at: [72.5, -31.0], name: "Brake", force: "axis", text: "German tanker, caught fuelling two U-boats south of Mauritius by aircraft from the escort carrier Battler and lost.", source: `${R3A}, p. 350; position approximate` },
    { date: "1944-07-02", at: [76.0, -3.5], name: "Jean Nicolet", force: "allies", text: "American ship, sunk by the Japanese submarine I-8, whose crew then massacred most of the survivors. Twenty-three were saved after aircraft found them.", source: `${R3B}, pp. 205–206; position approximate, south of the Maldives` },
    { date: "1945-02-06", at: [97.0, -34.0], name: "Peter Silvester", force: "allies", text: "American ship, the last sunk by a submarine in the Indian Ocean.", source: `${R3B}, p. 206; position approximate` },
    { date: "1945-05-16", at: [99.75, 4.85], name: "Haguro", force: "axis", text: "Japanese heavy cruiser, sunk just before 2 a.m. some forty-five miles south-west of Penang.", source: `${R3B}, pp. 319–320` },
    { date: "1945-06-08", at: [105.0, -1.95], name: "Ashigara", force: "axis", text: "Japanese heavy cruiser, sunk in the shallow Banka Strait by the submarine Trenchant.", source: `${R3B}, p. 320; position approximate` },
  ],
};

const scene: Scene = {
  id: "indian-ocean",
  kind: "naval",
  forces: recordById("indian-ocean")!.forces,
  sources: [
    { title: "The War at Sea 1939–1945, vol. I: The Defensive", author: "S. W. Roskill (HMSO)", year: 1954, page: "pp. 281–286, 369, 381–386, 425, 541–549", url: "https://archive.org/details/worldat-sea-1939-1945-vol-1", kind: "official" },
    { title: "The War at Sea 1939–1945, vol. II: The Period of Balance", author: "S. W. Roskill (HMSO)", year: 1956, page: "pp. 21–33, 184–192", url: "https://archive.org/details/war-at-sea-1939-1945-vol-2", kind: "official" },
    { title: "The War at Sea 1939–1945, vol. III part 1", author: "S. W. Roskill (HMSO)", year: 1960, page: "pp. 218–227, 346–357", url: "https://archive.org/details/war-at-sea-1939-1945-vol-3-part-1", kind: "official" },
    { title: "The War at Sea 1939–1945, vol. III part 2", author: "S. W. Roskill (HMSO)", year: 1961, page: "pp. 198–207, 309–320", url: "https://archive.org/details/war-at-sea-1939-1945-vol-3-part-2", kind: "official" },
    { title: "The War against Japan, vol. II: India's Most Dangerous Hour", author: "S. W. Kirby and others (HMSO)", year: 1958, page: "pp. 115–144", url: "https://archive.org/details/war-against-japan-vol-2", kind: "official" },
  ],
  summary:
    "The Indian Ocean carried the troops and supplies for Egypt, India and Australia, and the oil of the Persian Gulf. German raiders hunted there from 1940. In April 1942 Japan's carriers struck Ceylon and could have cut the sea routes, but left for the Pacific and did not come back in strength. After that the threat came from Japanese and German submarines, until the Eastern Fleet was strong enough to go over to the attack in 1944.",
  outcome:
    "The sea routes were never cut. The fleet's worst losses, two cruisers and a carrier, came in April 1942; submarines took a heavier toll of merchant ships over the years that followed. The last merchant ship sunk there by a submarine went down on 6 February 1945 (Roskill, vol. II, pp. 26–28; vol. III part 2, p. 206).",
  aftermath:
    "Rangoon was entered from the sea on 2 May 1945, and Japan's last heavy cruisers in the area were sunk in May and June (Roskill, vol. III part 2, pp. 317–320). Nagumo's carriers had gone home after Trincomalee to prepare for the operations of May and June 1942 in the central Pacific (vol. II, p. 30).",
  civilians:
    "The raid on Colombo fell on Easter Sunday, when the streets were empty, and few civilians were killed, but many thousands left the city. Bombs on Cocanada and Vizagapatam on 6 April, the first on Indian soil, set off a flight from Madras (Kirby, vol. II, pp. 120, 126). Merchant crews and passengers were the most exposed. Japanese crews massacred survivors of the Behar in March 1944 and of the Jean Nicolet in July 1944 (Roskill, vol. III part 1, p. 351; part 2, pp. 205–206). On 14 April 1944 the ammunition ship Fort Stikine blew up in Bombay docks, by accident and not by enemy action (part 1, p. 356).",
  phases: PHASES,
  data,
};

export default scene;
