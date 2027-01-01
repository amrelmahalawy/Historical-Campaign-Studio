/*
  The Arctic convoys, 21 August 1941 – May 1945 (spec §11, "Naval"; plan
  Task 8k): the supply route from Britain and Iceland to Murmansk and
  Archangel, with Operation Rösselsprung, the German surface sortie against
  PQ 17 on 5 July 1942.

  A selection: Roskill counts forty outward convoys, and the map draws the
  ones his narrative follows. The tracks of PQ 17, its cover and the German
  squadron follow his map 13, and those of March 1942 his map 12; the other
  tracks are schematic between the ports and the places he names. Positions
  of sinkings are approximate unless the source gives them. Convoys for
  Archangel run off the map's edge into the White Sea approaches at 45° E
  or end at the port. No air cover is drawn: the sources read give no reach
  for either side's aircraft.
*/
import { recordById } from "../catalogue";
import type { LonLat, NavalData, Scene } from "../types";
import { ARCTIC_CONVOYS_LAND } from "./geo/arctic-convoys";

const R1 = "Roskill, The War at Sea, vol. I (HMSO 1954)";
const R2 = "Roskill, The War at Sea, vol. II (HMSO 1956)";
const R3A = "Roskill, The War at Sea, vol. III part 1 (HMSO 1960)";
const R3B = "Roskill, The War at Sea, vol. III part 2 (HMSO 1961)";
const TRACK = "the track is schematic";

const LOCH_EWE: LonLat[] = [[-5.7, 57.9], [-6.6, 59.2], [-5.0, 61.5], [-3.0, 64.5]];
const KOLA: LonLat[] = [[36.5, 71.2], [34.4, 69.8]];

const PHASES = [
  { date: "1941-08-21", title: "The first convoys", text: "The first convoy leaves Reykjavik on 21 August with Hurricanes for Russia, some to be flown off the old carrier Argus. PQ 1 follows from Hvalfjord on 29 September, and others at short intervals until the ports begin to freeze. Before the first sailed, a British force had left to destroy the coal workings on Spitsbergen and bring away its Norwegian and Russian inhabitants (Roskill, vol. I, pp. 488–494)." },
  { date: "1942-03-06", title: "Tirpitz comes out", text: "Tirpitz, moved to Trondheim, sails on 6 March against PQ 12 and the returning QP 8. For two days the convoys, the battleship and the Home Fleet pass within ninety miles of each other without a battle; on the 9th torpedo aircraft from Victorious attack her and miss (Roskill, vol. II, pp. 120–124)." },
  { date: "1942-03-29", title: "The spring battles", text: "German destroyers from Kirkenes meet PQ 13 on 29 March: Z 26 is sunk and the cruiser Trinidad is hit, by one of her own torpedoes. A month later the cruiser Edinburgh, torpedoed with QP 11 on 30 April, is lost after two days' fighting; Trinidad is bombed and sunk on her way home on 15 May. The daylight grows longer and the ice still keeps the route near Norway (Roskill, vol. II, pp. 125–130)." },
  { date: "1942-06-27", title: "PQ 17 sails", text: "Thirty-six merchant ships and three rescue ships leave Iceland on 27 June, with Commander Broome's escort, Admiral Hamilton's four cruisers close by, and Admiral Tovey's battle fleet at a distance. Air attacks sink three ships by the evening of 4 July. That evening the Admiralty, believing Tirpitz to be at sea or about to sail, orders the cruisers west and the convoy to scatter (Roskill, vol. II, pp. 134–141)." },
  { date: "1942-07-05", title: "Operation Rösselsprung", text: "Tirpitz, Scheer and Hipper with their destroyers leave Altenfjord late in the morning of 5 July, after the convoy has already scattered. As aircraft and U-boats are destroying it without them, Raeder calls the squadron back, and it turns at 9.30 that evening. Twenty-three merchant ships and a rescue ship are lost in all; eleven merchantmen reach Russia, the last on 28 July (Roskill, vol. II, pp. 141–144)." },
  { date: "1942-09-02", title: "PQ 18 fights through", text: "The next convoy waits until September and sails with an escort carrier, Avenger, and a strong force of destroyers. On 13 September about forty torpedo aircraft sink eight ships in one attack; in all thirteen are lost of forty, at a cost of some forty aircraft and three U-boats (Roskill, vol. II, pp. 280–285)." },
  { date: "1942-12-22", title: "The Battle of the Barents Sea", text: "Hipper, Lützow and six destroyers attack JW 51B on the last day of 1942. Captain Sherbrooke's destroyers hold them off until Admiral Burnett's two cruisers arrive. Achates and Bramble are lost, and the German destroyer Friedrich Eckoldt; the convoy reaches Kola whole. Hitler in his anger orders the big ships paid off (Roskill, vol. II, pp. 291–299)." },
  { date: "1943-09-06", title: "Spitsbergen and the midget submarines", text: "No convoys run in the summer of 1943. Tirpitz and Scharnhorst sail on 6 September to shell the small Norwegian garrison on Spitsbergen. On the 22nd two British midget submarines lay their charges under Tirpitz in Kaa Fjord and put her out of action until the spring (Roskill, vol. III part 1, pp. 63–69)." },
  { date: "1943-12-25", title: "The end of Scharnhorst", text: "Scharnhorst sails on Christmas Day against JW 55B. Admiral Burnett's cruisers drive her off twice on the 26th, and Duke of York cuts off her retreat. She sinks in the dark that evening; thirty-six men are found alive (Roskill, vol. III part 1, pp. 79–89)." },
  { date: "1944-03-27", title: "Larger convoys, and Tungsten", text: "Convoys now sail in one body with escort carriers. JW 58, with forty-nine ships, arrives without loss, and four U-boats are sunk round it. Behind it, on 3 April, aircraft from the Home Fleet's carriers hit Tirpitz nine times; 122 of her crew are killed (Roskill, vol. III part 1, pp. 272–277)." },
  { date: "1944-08-15", title: "Tirpitz sunk", text: "Sailings begin again in August with JW 59, whose escort loses the sloop Kite. RAF Lancasters damage Tirpitz in September, and on 12 November thirty-two of them sink her off Tromsø. About a thousand of her men are trapped and drown (Roskill, vol. III part 2, pp. 159–168)." },
  { date: "1945-02-03", title: "The last winter", text: "JW 64 and the return convoy RA 64 meet torpedo aircraft, U-boats and two great gales. RA 64 carries home 500 Norwegians taken off the island of Sørøya (Roskill, vol. III part 2, pp. 253–258)." },
  { date: "1945-04-29", title: "The last convoys", text: "RA 66 leaves Murmansk on 29 April. In the last convoy battle U-307 and U-286 are sunk and the frigate Goodall is lost. A last return convoy ends its voyage at the end of May, after the German surrender (Roskill, vol. III part 2, pp. 260–261)." },
];

const data: NavalData = {
  bbox: { lon0: -25, lon1: 45, lat0: 55, lat1: 80 },
  view: { lon0: -25, lon1: 45, lat0: 57, lat1: 79 },
  land: ARCTIC_CONVOYS_LAND,
  labels: [
    { text: "Norwegian Sea", at: [1.0, 67.3], kind: "sea" },
    { text: "Barents Sea", at: [37.0, 73.6], kind: "sea" },
    { text: "Greenland Sea", at: [-9.0, 75.5], kind: "sea" },
    { text: "White Sea", at: [37.6, 65.7], kind: "sea" },
    { text: "Iceland", at: [-18.6, 64.9], kind: "country" },
    { text: "Norway", at: [9.6, 61.6], kind: "country" },
    { text: "Sweden", at: [16.0, 63.0], kind: "country" },
    { text: "Finland", at: [26.5, 63.5], kind: "country" },
    { text: "Soviet Union", at: [35.5, 62.0], kind: "country" },
    { text: "Spitsbergen", at: [16.5, 78.6], kind: "region" },
    { text: "Bear Island", at: [19.0, 74.9], kind: "region" },
    { text: "Jan Mayen", at: [-8.4, 71.6], kind: "region" },
  ],
  cities: [
    { name: "Reykjavik", at: [-21.9, 64.15] },
    { name: "Murmansk", at: [33.08, 68.97] },
    { name: "Archangel", at: [40.53, 64.54] },
    { name: "Trondheim", at: [10.4, 63.43] },
    { name: "Narvik", at: [17.43, 68.44] },
    { name: "Tromsø", at: [18.96, 69.65] },
    { name: "Kirkenes", at: [30.05, 69.73] },
    { name: "Bergen", at: [5.32, 60.39] },
  ],
  phases: PHASES.map(({ date, title }) => ({ date, title })),
  ports: [
    { force: "allies", kind: "naval_base", name: "Scapa Flow (Home Fleet)", label: "Scapa Flow", at: [-3.05, 58.9], source: `${R1}, pp. 488–489; ${R2}, p. 142; ${R3A}, p. 275` },
    { force: "allies", kind: "port", name: "Hvalfjord and Reykjavik (convoy assembly)", label: "Hvalfjord", at: [-21.75, 64.35], from: "1941-08-21", to: "1942-08-31", source: `${R1}, pp. 489–492; ${R2}, p. 134. PQ 18 sailed from Loch Ewe in September 1942 (${R2}, p. 281); the end date here marks that change` },
    { force: "allies", kind: "port", name: "Loch Ewe (convoy assembly)", label: "Loch Ewe", at: [-5.62, 57.83], from: "1942-09-02", to: "1945-01", source: `${R2}, p. 281; closed early in 1945 (${R3B}, p. 254)` },
    { force: "allies", kind: "naval_base", name: "Polyarnoe and Kola Inlet (Murmansk)", label: "Kola Inlet", at: [33.4, 69.25], source: `${R1}, p. 493 (British submarines at Polyarnoe from August 1941); ${R2}, p. 128` },
    { force: "allies", kind: "port", name: "Archangel", label: "Archangel", at: [40.5, 64.6], source: `${R1}, pp. 489, 494 (freezes in November); ${R2}, pp. 142–143` },
    { force: "germany", kind: "naval_base", name: "Trondheim (Tirpitz from January 1942)", label: "Trondheim", at: [10.2, 63.5], from: "1942-01", to: "1942-07-02", source: `${R2}, pp. 116–124; the end date is that of the move north for the sortie against PQ 17` },
    { force: "germany", kind: "naval_base", name: "Altenfjord and Kaa Fjord", label: "Altenfjord", at: [23.1, 69.95], from: "1942-07-03", to: "1944-10", source: `${R2}, p. 142; ${R3A}, pp. 65–69, 274–277; ${R3B}, pp. 161–168 (Tirpitz moved to Tromsø in October 1944)` },
  ],
  airCover: [],
  convoys: [
    { name: "PQ 13", force: "allies", route: [[-21.9, 64.3], [-22.9, 64.25], [-24.7, 64.8], [-24.9, 65.6], [-23.6, 66.7], [-12.0, 68.6], [3.0, 71.5], [18.0, 73.2], [30.0, 71.8], ...KOLA.slice(1)], date: "1942-03-20", to: "1942-04-01", at: [28.5, 72.0], escorts: ["the cruiser Trinidad", "the destroyers Fury and Eclipse, and the close escort"], ships: 19, lost: 5, text: "Scattered by a gale and then met by three German destroyers on 29 March. Z 26 was sunk; Trinidad was hit by one of her own torpedoes, which had run in a circle.", source: `${R2}, pp. 125–127; the day of arrival is approximate, and ${TRACK}` },
    { name: "PQ 17", force: "allies", route: [[-21.9, 64.3], [-22.9, 64.25], [-24.7, 64.8], [-24.9, 65.6], [-23.6, 66.7], [-12.0, 69.6], [-4.0, 71.4], [3.0, 72.9], [9.0, 74.6], [16.0, 74.8], [18.0, 75.4], [24.0, 75.4], [27.5, 75.9]], date: "1942-06-27", to: "1942-07-04", at: [27.5, 75.9], escorts: ["Commander Broome in the destroyer Keppel, with destroyers, corvettes, minesweepers, trawlers and two submarines", "the anti-aircraft ships Palomares and Pozarica", "Admiral Hamilton's cruisers London, Norfolk, Tuscaloosa and Wichita in close cover"], ships: 36, lost: 23, text: "Ordered to scatter on the evening of 4 July. Aircraft sank thirteen merchant ships and U-boats ten, with the rescue ship Zaafaran and the oiler Aldersdale; two ships had turned back at the start and eleven arrived, the last on 28 July. With them went 430 tanks, 210 aircraft and 3,350 vehicles.", source: `${R2}, pp. 134–144, track from map 13 (opp. p. 137), approximate` },
    { name: "QP 13", force: "allies", route: [[33.6, 69.6], [35.5, 71.4], [28.0, 73.6], [14.0, 73.6], [2.0, 72.2], [-10.0, 69.6], [-19.0, 67.2], [-22.8, 66.7]], date: "1942-06-27", to: "1942-07-05", at: [-22.8, 66.7], escorts: ["the minesweeper Niger and the ocean escort"], ships: 35, lost: 4, text: "Passed PQ 17 homeward and unmolested. In fog off the north-west corner of Iceland an iceberg was taken for the North Cape of Iceland, and one section was led into a British minefield: Niger and four merchant ships sank.", source: `${R2}, pp. 134, 146. Roskill gives no day for the disaster: early July is inferred from the convoy's passage. ${TRACK[0].toUpperCase()}${TRACK.slice(1)}` },
    { name: "PQ 18", force: "allies", route: [...LOCH_EWE.slice(0, 2), [-15.0, 62.6], [-22.8, 63.5], [-24.7, 64.8], [-24.9, 65.6], [-23.6, 66.7], [-12.0, 69.5], [2.0, 73.5], [10.0, 76.2], [24.0, 76.0], [38.0, 74.0], [44.8, 70.0], [42.8, 68.4], [41.3, 66.7], [39.8, 65.6], [40.2, 65.0]], date: "1942-09-02", to: "1942-09-21", at: [10.0, 76.2], escorts: ["the escort carrier Avenger", "Admiral Burnett in the cruiser Scylla, with the 'fighting destroyer escort'", "the close escort"], ships: 40, lost: 13, text: "About forty torpedo aircraft came in line abreast on 13 September, 'like a huge flight of nightmare locusts', and sank eight ships. U-boats sank three; twenty-seven reached Archangel.", source: `${R2}, pp. 280–285; the day of arrival is approximate, and ${TRACK}` },
    { name: "JW 51B", force: "allies", route: [...LOCH_EWE, [2.0, 68.5], [10.0, 72.2], [20.0, 73.6], [29.0, 73.2], ...KOLA], date: "1942-12-22", to: "1943-01-03", at: [29.0, 73.2], escorts: ["Captain Sherbrooke in Onslow, with Obedient, Obdurate, Orwell and Achates", "corvettes, trawlers and the minesweeper Bramble", "Admiral Burnett's cruisers Sheffield and Jamaica in cover"], ships: 14, lost: 0, text: "Attacked on 31 December by Hipper, Lützow and six destroyers. The convoy turned away behind smoke while its destroyers kept the enemy at a distance, and every merchant ship arrived. Captain Sherbrooke, badly wounded, received the Victoria Cross.", source: `${R2}, pp. 291–298; ${TRACK} but for the place of the battle` },
    { name: "JW 55B", force: "allies", route: [...LOCH_EWE, [4.0, 69.5], [12.3, 73.5], [19.0, 73.6], [28.0, 73.7], ...KOLA], date: "1943-12-20", to: "1943-12-29", at: [19.0, 73.6], escorts: ["fourteen destroyers", "Admiral Burnett's cruisers Belfast, Norfolk and Sheffield", "Admiral Fraser in Duke of York, with Jamaica, in distant cover"], ships: 19, lost: 0, text: "Kept clear of Scharnhorst by its cruisers and came to Kola unmolested.", source: `${R3A}, pp. 79–89 (73½° N 12½° E on Christmas morning, fifty miles south of Bear Island at 4 a.m. on the 26th); the day of arrival is approximate` },
    { name: "JW 58", force: "allies", route: [...LOCH_EWE, [2.0, 69.0], [12.0, 73.0], [24.0, 73.8], [34.0, 72.6], ...KOLA], date: "1944-03-27", to: "1944-04-04", at: [12.0, 73.0], escorts: ["two escort carriers and a strong close escort", "the United States cruiser Milwaukee, on passage to the Soviet Navy"], ships: 49, lost: 0, text: "No merchant ship was lost, and four U-boats, U-961, U-355, U-360 and U-288, were sunk round the convoy.", source: `${R3A}, pp. 272–273; the day of arrival is approximate, and ${TRACK}` },
    { name: "JW 59", force: "allies", route: [...LOCH_EWE, [1.0, 69.5], [10.0, 73.4], [25.0, 74.0], [36.0, 72.6], ...KOLA], date: "1944-08-15", to: "1944-08-25", at: [10.0, 73.4], escorts: ["the escort carriers Vindex and Striker", "the 20th Escort Group and other sloops, frigates and destroyers"], ships: 33, lost: 0, text: "U-344 sank the sloop Kite on 21 August and was sunk in turn next day by a Swordfish from Vindex; the escort destroyed U-354 on the 24th.", source: `${R3B}, pp. 159–161; the day of arrival is approximate, and ${TRACK}` },
    { name: "JW 64", force: "allies", route: [[-7.6, 56.6], [-7.8, 58.3], [-5.0, 61.5], [-2.0, 65.0], [4.0, 69.5], [14.0, 73.2], [28.0, 73.7], ...KOLA], date: "1945-02-03", to: "1945-02-13", at: [4.0, 69.5], escorts: ["Admiral McGrigor in the escort carrier Campania, with Nairana", "destroyers, sloops and corvettes"], ships: 26, lost: 0, text: "Came through repeated torpedo-aircraft attacks; the corvette Denbigh Castle was torpedoed at the entrance to Kola Inlet.", source: `${R3B}, pp. 253–256; ${TRACK}` },
    { name: "RA 64", force: "allies", route: [...KOLA].reverse().concat([[28.0, 73.9], [14.0, 73.6], [2.0, 70.0], [-3.0, 65.5], [-5.4, 61.5], [-7.8, 58.3], [-7.6, 56.6]]), date: "1945-02-17", to: "1945-03-01", at: [2.0, 70.0], escorts: ["Admiral McGrigor in Campania, with Nairana", "sixteen destroyers, sloops and corvettes"], ships: 34, lost: 4, text: "Carried 500 Norwegians brought off Sørøya by four destroyers. The sloop Lark was crippled and the corvette Bluebell blown up off the inlet; violent gales then broke the convoy up. The four merchant ships lost include two sunk on the way from Archangel before it sailed.", source: `${R3B}, pp. 256–258; ${TRACK}` },
    { name: "RA 66", force: "allies", route: [...KOLA].reverse().concat([[30.0, 73.6], [14.0, 73.6], [2.0, 70.0], [-3.0, 65.5], [-5.4, 61.5], [-7.8, 58.3], [-7.6, 56.6]]), date: "1945-04-29", to: "1945-05-08", at: [34.4, 69.8], escorts: ["two escort groups sent ahead to clear the inlet", "the convoy's own escort"], ships: 24, lost: 0, text: "Left through waters where about ten U-boats were waiting. The escort sank U-307 and U-286; the frigate Goodall was lost that evening. The convoy reached the Clyde on 8 May.", source: `${R3B}, pp. 260–261; ${TRACK}` },
  ],
  groups: [
    { force: "allies", name: "Argus with the first convoy", kind: "carrier", path: [[-21.9, 64.3], [-22.9, 64.25], [-24.7, 64.8], [-24.9, 65.6], [-23.6, 66.7], [-8.0, 71.8], [12.0, 75.0], [28.0, 74.4], [36.5, 71.5]], date: "1941-08-21", to: "1941-09-07", at: [12.0, 75.0], text: "The old carrier Argus and a merchant ship take forty-eight Hurricanes to Russia. Argus flies hers off to Murmansk; the crated ones reach Archangel safely. Devonshire, Suffolk and Victorious give cover.", source: `${R1}, p. 489 (sailed Reykjavik 21 August, six escorts); the end date is approximate and ${TRACK}` },
    { force: "germany", name: "Tirpitz with three destroyers", kind: "battle", path: [[8.6, 63.9], [9.0, 66.0], [10.8, 69.0], [11.6, 71.6], [9.0, 72.3], [12.0, 71.0], [12.2, 68.6]], date: "1942-03-06", to: "1942-03-09", at: [11.6, 71.6], text: "Sailed from Trondheim on 6 March against PQ 12 and QP 8 and found neither. Aircraft from Victorious attacked on the 9th and missed.", source: `${R2}, pp. 120–124, track approximate from map 12` },
    { force: "allies", name: "Home Fleet (Admiral Tovey)", kind: "battle", path: [[-5.0, 65.7], [1.0, 69.0], [4.0, 71.6], [7.0, 71.0], [6.0, 68.6], [9.0, 67.9]], date: "1942-03-06", to: "1942-03-09", at: [4.0, 71.6], text: "Searched for Tirpitz and came within ninety miles of her on the 7th.", source: `${R2}, pp. 120–124, track approximate from map 12` },
    { force: "germany", name: "U-boat line waiting for PQ 17", kind: "uboats", path: [[2.0, 72.3], [3.0, 73.0], [5.0, 73.6]], date: "1942-07-01", to: "1942-07-03", at: [3.0, 73.0], text: "The U-boats on the convoy's path; within the days that followed they sank ten of its ships.", source: `${R2}, pp. 138–143; the line is read from map 13 (opp. p. 137), approximate` },
    { force: "allies", name: "Admiral Hamilton's cruisers", kind: "battle", path: [[4.0, 74.4], [12.0, 75.8], [20.0, 76.0], [26.5, 76.2], [20.0, 76.7], [8.0, 76.4]], date: "1942-07-02", to: "1942-07-05", at: [20.0, 76.0], text: "London, Norfolk, Tuscaloosa and Wichita, ordered west at high speed on the evening of the 4th. Commander Broome's destroyers go with them, expecting a battle.", source: `${R2}, pp. 136–141, track approximate from map 13` },
    { force: "allies", name: "Home Fleet with the USS Washington", kind: "battle", path: [[0.0, 70.8], [4.5, 72.4], [4.5, 75.0], [8.0, 76.3], [3.0, 74.0], [-6.0, 70.0]], date: "1942-07-03", to: "1942-07-08", at: [4.5, 75.0], text: "Duke of York, Washington, Victorious, Nigeria, Cumberland and fourteen destroyers, held too far off to help the convoy.", source: `${R2}, pp. 136–142, track approximate from map 13` },
    { force: "germany", name: "Rösselsprung: Tirpitz, Scheer and Hipper", kind: "battle", path: [[22.0, 70.75], [24.0, 71.4], [27.0, 71.6], [30.4, 71.5], [27.0, 71.8], [23.0, 71.4]], date: "1942-07-05", to: "1942-07-06", at: [30.4, 71.5], text: "With seven destroyers and two torpedo-boats, out of Altenfjord between 11 and 11.30 a.m. on 5 July and turned back at 9.30 p.m. The convoy had been told to scatter the evening before.", source: `${R2}, p. 142, track approximate from map 13` },
    { force: "germany", name: "Hipper, Lützow and six destroyers", kind: "battle", path: [[22.0, 70.75], [24.0, 71.6], [28.0, 73.0], [30.0, 73.5], [28.5, 72.6], [23.4, 71.3]], date: "1942-12-30", to: "1943-01-01", at: [30.0, 73.5], text: "Admiral Kummetz attacked the convoy from two sides under orders not to risk his heavy ships. Hipper was hit and withdrew.", source: `${R2}, pp. 291–298; the date of return is approximate and ${TRACK}` },
    { force: "allies", name: "Force R (Sheffield and Jamaica)", kind: "battle", path: [[34.4, 69.9], [32.0, 72.2], [30.4, 74.0], [29.4, 73.4]], date: "1942-12-27", to: "1943-01-01", at: [30.4, 74.0], text: "Admiral Burnett's cruisers, thirty miles off in the dark, came down on the gunfire, damaged Hipper and sank Friedrich Eckoldt.", source: `${R2}, pp. 291–298; both dates are approximate and ${TRACK}` },
    { force: "germany", name: "Tirpitz and Scharnhorst to Spitsbergen", kind: "battle", path: [[22.0, 70.75], [21.0, 72.0], [14.0, 75.0], [12.5, 78.0], [15.0, 75.0], [22.4, 71.2]], date: "1943-09-06", to: "1943-09-09", at: [12.5, 78.0], text: "With ten destroyers, to destroy the shore installations of the small Norwegian garrison.", source: `${R3A}, p. 63 (sailed 6 September, the bombardment reported on the 8th); the date of return is approximate and ${TRACK}` },
    { force: "germany", name: "Scharnhorst", kind: "battle", path: [[22.0, 70.75], [24.0, 71.6], [25.6, 73.2], [27.0, 74.0], [29.0, 73.6], [28.68, 72.27]], date: "1943-12-25", to: "1943-12-26", at: [27.0, 74.0], text: "Sailed with destroyers on the evening of Christmas Day, lost touch with them, and was found alone by Burnett's cruisers next morning.", source: `${R3A}, pp. 80–88; ${TRACK} but for its end` },
    { force: "allies", name: "Duke of York and Jamaica", kind: "battle", path: [[-8.0, 68.5], [6.0, 71.0], [18.0, 71.8], [28.0, 72.2]], date: "1943-12-23", to: "1943-12-26", at: [18.0, 71.8], text: "Admiral Fraser came up from the south-west and opened fire in the dark of the afternoon of the 26th.", source: `${R3A}, pp. 79–88; the starting date is approximate and ${TRACK}` },
    { force: "allies", name: "Home Fleet carriers, Operation Tungsten", kind: "carrier", path: [[-3.0, 60.0], [-1.0, 65.0], [8.0, 70.6], [16.5, 71.8], [19.5, 71.4]], date: "1944-03-30", to: "1944-04-03", at: [19.5, 71.4], text: "Victorious, Furious and four escort carriers flew two waves of bombers against Tirpitz in Kaa Fjord from 4.15 a.m. on 3 April.", source: `${R3A}, pp. 273–277; ${TRACK}` },
  ],
  sinkings: [
    { date: "1942-01-17", at: [35.0, 69.7], name: "HMS Matabele", force: "allies", text: "Destroyer with convoy PQ 8, sunk by a U-boat. Only two of her company were saved from the freezing water.", source: `${R2}, p. 119; position approximate, off Kola Inlet` },
    { date: "1942-03-29", at: [32.4, 72.2], name: "Z 26", force: "germany", text: "German destroyer, sunk in the action with PQ 13's escort.", source: `${R2}, p. 126; position approximate` },
    { date: "1942-05-02", at: [35.2, 71.8], name: "HMS Edinburgh", force: "allies", text: "Cruiser, hit by two torpedoes from U-456 on 30 April, some 250 miles from Murmansk, and again by a German destroyer on 2 May; sunk by a British torpedo after her crew was taken off. The German destroyer Hermann Schoemann was sunk in the same fight.", source: `${R2}, pp. 128–130; position approximate` },
    { date: "1942-05-15", at: [23.0, 73.6], name: "HMS Trinidad", force: "allies", text: "Cruiser, patched up at Murmansk after her own torpedo had hit her in March; set on fire by bombers on the way home and sunk by her escort.", source: `${R2}, p. 130; position approximate` },
    { date: "1942-07-05", at: [37.0, 75.2], name: "Ships of PQ 17", force: "allies", text: "Seventeen of the scattered merchant ships, the oiler Aldersdale and the rescue ship Zaafaran were sunk within three days, among them the Commodore's ship River Afton; Commodore Dowding was picked up after more than three hours on a raft.", source: `${R2}, p. 142; one marker stands for them all, its position approximate` },
    { date: "1942-12-31", at: [30.3, 73.1], name: "HMS Achates", force: "allies", text: "Destroyer, lost covering JW 51B with smoke under Hipper's fire. The minesweeper Bramble was sunk the same day.", source: `${R2}, pp. 294–298; position approximate` },
    { date: "1943-12-26", at: [28.68, 72.27], name: "Scharnhorst", force: "germany", text: "Battle cruiser, sunk at about 7.45 p.m. by the gunfire and torpedoes of Admiral Fraser's ships. Thirty-six men were saved.", source: `${R3A}, p. 88 (72° 16′ N 28° 41′ E)` },
    { date: "1944-01-30", at: [18.5, 73.6], name: "HMS Hardy", force: "allies", text: "Destroyer leader with JW 56B, crippled by an acoustic torpedo and sunk by British forces.", source: `${R3A}, pp. 268–269; position approximate` },
    { date: "1944-08-21", at: [10.4, 73.0], name: "HMS Kite", force: "allies", text: "Sloop with JW 59, hit by two torpedoes from U-344; she sank at once.", source: `${R3B}, p. 161; position approximate` },
    { date: "1944-11-12", at: [18.75, 69.62], name: "Tirpitz", force: "germany", text: "Battleship, capsized at her moorings off Tromsø after direct hits by 12,000-pound bombs from RAF Lancasters. About 1,000 men were trapped in the hull and drowned; eighty-five were got out.", source: `${R3B}, pp. 166–168` },
    { date: "1945-02-17", at: [33.9, 69.6], name: "HMS Bluebell", force: "allies", text: "Corvette with RA 64, torpedoed by U-711 off Kola Inlet; she blew up, and one man was saved.", source: `${R3B}, pp. 256–257; position approximate` },
    { date: "1945-04-29", at: [33.7, 69.5], name: "HMS Goodall", force: "allies", text: "Frigate with RA 66, torpedoed off Kola Inlet in the last convoy battle of the Arctic.", source: `${R3B}, p. 261; position approximate` },
  ],
};

const scene: Scene = {
  id: "arctic-convoys",
  kind: "naval",
  forces: recordById("arctic-convoys")!.forces,
  sources: [
    { title: "The War at Sea 1939–1945, vol. I: The Defensive", author: "S. W. Roskill (HMSO)", year: 1954, page: "pp. 486–494", url: "https://archive.org/details/worldat-sea-1939-1945-vol-1", kind: "official" },
    { title: "The War at Sea 1939–1945, vol. II: The Period of Balance", author: "S. W. Roskill (HMSO)", year: 1956, page: "pp. 115–146, 277–299, maps 12–14", url: "https://archive.org/details/war-at-sea-1939-1945-vol-2", kind: "official" },
    { title: "The War at Sea 1939–1945, vol. III part 1", author: "S. W. Roskill (HMSO)", year: 1960, page: "pp. 63–89, 267–280", url: "https://archive.org/details/war-at-sea-1939-1945-vol-3-part-1", kind: "official" },
    { title: "The War at Sea 1939–1945, vol. III part 2", author: "S. W. Roskill (HMSO)", year: 1961, page: "pp. 156–170, 251–262", url: "https://archive.org/details/war-at-sea-1939-1945-vol-3-part-2", kind: "official" },
  ],
  summary:
    "From August 1941 the Western Allies sent war supplies to the Soviet Union round the north of Norway, past German airfields, U-boats and the heavy ships in the fjords. In summer there was no darkness to hide in; in winter the ice pushed the route close to the coast. The threat of one battleship, Tirpitz, was enough to break up convoy PQ 17 in July 1942. After Scharnhorst was sunk at the end of 1943 the convoys passed with few losses.",
  outcome:
    "Forty outward convoys took 811 ships: 33 turned back, 58 were sunk and 720 arrived, with some four million tons of cargo including 5,000 tanks and over 7,000 aircraft. In both directions 89 merchant ships and 18 warships were lost. The German navy lost Scharnhorst, three large destroyers and thirty-eight U-boats (Roskill, vol. III part 2, p. 262).",
  aftermath:
    "Roskill puts the lives lost in the Allied ships at 2,783 officers and men (vol. III part 2, p. 262). The scattering of PQ 17 was argued over long after the war; Admiral Tovey, in his despatch, called the order premature and its results disastrous (vol. II, p. 144).",
  civilians:
    "Many of the dead were civilian merchant seamen; Roskill's total does not count them apart from the naval crews. In August 1941 the Norwegian and Russian inhabitants of Spitsbergen were taken off (vol. I, pp. 488–489), and in February 1945 four destroyers brought away 500 Norwegians from Sørøya, which the Germans were attacking; they came to Britain in RA 64 (vol. III part 2, p. 256).",
  phases: PHASES,
  data,
};

export default scene;
