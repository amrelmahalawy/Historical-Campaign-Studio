/**
 * Battle of Britain, 10 July – 31 October 1940 (spec §11, air pilot; plan
 * Task 8c).
 *
 * Fighter Command's HQ, groups, sector stations and the Chain Home radar
 * chain; the Luftflotten's HQs and the bases of the units in the raids
 * shown; representative raids with the aircraft sent and lost as the
 * sources give them; the places bombed with their damage and civilian dead
 * as sourced text, never animated.
 *
 * Positions of stations and airfields are Wikipedia's (from the Ordnance
 * Survey grid references for the radar stations); a village or town
 * position where only the place is known is said to be approximate. Raid
 * routes are drawn through the places the sources name (landfall, the
 * railway the Dorniers followed); the points between them are ours.
 */
import { BRITAIN_LAND } from "./geo/britain";
import type { AirBase, AirData, Scene } from "../types";
import { recordById } from "../catalogue";

const RECORD = recordById("battle-of-britain")!;

const COLLIER = "Collier, The Defence of the United Kingdom (HMSO 1957)";
const BOB1940 = "battleofbritain1940.com (Nik Webb), daily entry for";
const CH = "Chain Home station (radarpages.co.uk, Appendix I, the East Coast type stations); position from its grid reference (Wikipedia, Chain Home)";

const PHASES = [
  {
    date: "1940-07-10",
    title: "The Channel battles",
    text: "The Luftwaffe attacks shipping in the Channel and the ports, drawing Fighter Command into battle over the sea. Chain Home stations along the coast give warning; on 12 August raiders hit the radar stations, and Ventnor is put out of action."
  },
  {
    date: "1940-08-13",
    title: "Adlertag",
    text: "Eagle Day opens the attack on the RAF itself: about 1,485 German sorties on 13 August (Collier). On 15 August Luftflotte 5 crosses the North Sea from Norway and Denmark and loses heavily; on 18 August, the hardest day, Kenley, Biggin Hill and the airfields on the south coast are bombed."
  },
  {
    date: "1940-08-24",
    title: "The sector stations",
    text: "From 24 August the raids go for 11 Group's sector stations and forward airfields: by 6 September six of the seven sector stations are badly damaged. On the night of 24/25 August bombs fall on central London for the first time since 1918."
  },
  {
    date: "1940-09-07",
    title: "London",
    text: "On the afternoon of 7 September the Luftwaffe turns on London: some 350 bombers with more than 600 fighters bomb the docks, and the bombers come back by night. The sector stations are spared, and Fighter Command recovers. The Blitz has begun."
  },
  {
    date: "1940-09-15",
    title: "Battle of Britain Day",
    text: "Two big raids on London, at midday and in the afternoon, are met by most of 11 and 12 Groups. About sixty German aircraft are lost (the RAF claimed 185). Two days later Hitler postpones the invasion, Operation Sea Lion, indefinitely."
  },
  {
    date: "1940-10-03",
    title: "Fighter-bombers by day, bombers by night",
    text: "From 3 October the big daylight formations give way to small raids by Bf 109 and Bf 110 fighter-bombers, flying high and fast and hard to catch, while the bombers come by night, mostly to London. On the night of 24/25 October the Italian air corps makes its first raid, on Harwich."
  },
  {
    date: "1940-10-31",
    title: "The end of the daylight battle",
    text: "Through October the Luftwaffe sends fighter-bombers by day and bombers by night; the Italian air corps joins from Belgium. The British date the battle's end to 31 October; the night Blitz goes on until May 1941."
  }
];

const radar = (name: string, at: [number, number], extra: Partial<AirBase> = {}): AirBase => ({ force: "raf", kind: "radar", name, at, source: CH, ...extra });

const data: AirData = {
  bbox: { lon0: -7, lon1: 11, lat0: 47.5, lat1: 60 },
  view: { lon0: -6, lon1: 10.9, lat0: 47.6, lat1: 59.95 },
  land: BRITAIN_LAND,
  labels: [
    { text: "English Channel", at: [-2.3, 50.1], kind: "sea" },
    { text: "North Sea", at: [3, 55.5], kind: "sea" },
    { text: "Skagerrak", at: [8.8, 58.0], kind: "sea" },
    { text: "England", at: [-1.6, 52.6], kind: "country" },
    { text: "France", at: [1.8, 48.4], kind: "country" },
    { text: "Belgium", at: [4.6, 50.4], kind: "country" },
    { text: "Netherlands", at: [5.6, 52.3], kind: "country" },
    { text: "Norway", at: [8, 59.4], kind: "country" },
    { text: "Denmark", at: [9.2, 56.2], kind: "country" }
  ],
  cities: [
    { name: "Paris", at: [2.35, 48.86], capital: true },
    { name: "Brussels", at: [4.35, 50.85], capital: true }
  ],
  phases: PHASES.map(({ date, title }) => ({ date, title })),
  bases: [
    // Chain Home, along the coast from the Isle of Wight north (the order the chain is drawn in).
    radar("Ventnor", [-1.1987, 50.6035], { to: "1940-08-12", source: `${CH}. Bombed on 12 August and out of action until 23 August, when a replacement opened at Bembridge (${COLLIER}, p. 185)` }),
    radar("Bembridge (in Ventnor's place)", [-1.0889, 50.6897], { label: "Bembridge", from: "1940-08-23", source: `Replacement for Ventnor from 23 August (${COLLIER}, p. 185); position of Bembridge from Wikipedia, approximate for the station` }),
    radar("Poling", [-0.5202, 50.8369], { to: "1940-08-18", source: `${CH}. Hit by Ju 87s on 18 August and out of action for the rest of the month (${COLLIER}, p. 199)` }),
    radar("Poling", [-0.5202, 50.8369], { from: "1940-09-01", source: `${CH}. Back after its damage of 18 August (${COLLIER}, p. 199: out of action for the rest of the month)` }),
    radar("Pevensey", [0.3337, 50.8419]),
    radar("Rye", [0.8019, 50.9745]),
    radar("Dover (Swingate)", [1.3365, 51.1376], { label: "Dover" }),
    radar("Dunkirk (Kent)", [0.9764, 51.2967], { label: "Dunkirk" }),
    radar("Canewdon", [0.7428, 51.6127]),
    radar("Great Bromley", [1.0567, 51.8972]),
    radar("Bawdsey", [1.4088, 51.9937]),
    radar("High Street (Darsham)", [1.5281, 52.2894], { label: "High Street", source: `${CH.replace("Wikipedia, Chain Home", "Suffolk Historic Environment Record ESF24184")}` }),
    radar("Stoke Holy Cross", [1.3296, 52.5761]),
    radar("West Beckham", [1.181, 52.9045]),
    radar("Stenigot", [-0.1156, 53.3263]),
    radar("Staxton Wold", [-0.4338, 54.1858]),
    radar("Danby Beacon", [-0.8718, 54.4774]),
    radar("Ottercops Moss", [-2.0895, 55.2006]),
    radar("Drone Hill", [-2.2499, 55.8917]),
    // 11 Group's sector stations and the airfields in the raids shown.
    { force: "raf", kind: "fighter", name: "Biggin Hill", unit: "11 Group sector station", at: [0.0325, 51.3308], source: `${COLLIER}, pp. 214–216 (bombed 30 and 31 August); position from Wikipedia` },
    { force: "raf", kind: "fighter", name: "Kenley", unit: "11 Group sector station", at: [-0.095, 51.3036], source: `${COLLIER}, p. 199 (after 18 August it could hold two squadrons instead of three); position from Wikipedia` },
    { force: "raf", kind: "fighter", name: "Hornchurch", unit: "11 Group sector station", at: [0.2047, 51.5386], source: `${COLLIER}, pp. 206–207, 215 (bombed 24 and 31 August); position from Wikipedia` },
    { force: "raf", kind: "fighter", name: "North Weald", unit: "11 Group sector station", at: [0.1542, 51.7217], source: `${COLLIER}, pp. 206–207 (bombed 24 August); position from Wikipedia` },
    { force: "raf", kind: "fighter", name: "Debden", unit: "11 Group sector station", at: [0.2706, 51.9917], source: `${COLLIER}, pp. 209, 215 (bombed 26 and 31 August); position from Wikipedia` },
    { force: "raf", kind: "fighter", name: "Northolt", unit: "11 Group sector station", at: [-0.4183, 51.5531], source: `${COLLIER}, p. 216 (the one sector station not badly damaged by 6 September is not named there); position from Wikipedia` },
    { force: "raf", kind: "fighter", name: "Tangmere", unit: "11 Group sector station", at: [-0.7064, 50.8458], source: `${COLLIER}, ch. XIII (11 Group's sector stations); position from Wikipedia` },
    { force: "raf", kind: "fighter", name: "Manston", unit: "11 Group forward airfield", at: [1.35, 51.348], source: `${COLLIER}, pp. 206–207 (bombed heavily on 24 August and largely evacuated); position from Wikipedia` },
    { force: "raf", kind: "fighter", name: "Usworth", unit: "13 Group", at: [-1.475, 54.915], source: `${COLLIER}, pp. 191–195 (the target of KG 26 on 15 August); position from Wikipedia` },
    { force: "raf", kind: "bomber", name: "Driffield", unit: "Bomber Command (Whitleys)", at: [-0.4864, 53.9947], source: `${COLLIER}, pp. 191–195 (bombed by KG 30 on 15 August); position from Wikipedia` },
    // The Luftwaffe's bases of the units in the raids shown (Luftwaffe order of battle, August 1940).
    { force: "germany", kind: "bomber", name: "Stavanger-Sola", unit: "KG 26 (He 111) and I./ZG 76 (Bf 110), Luftflotte 5", at: [5.6378, 58.8767], source: "Wikipedia, Luftwaffe order of battle August 1940 (after de Zeng and others, Bomber Units of the Luftwaffe, 2007); position from Wikipedia" },
    { force: "germany", kind: "bomber", name: "Aalborg", unit: "KG 30 (Ju 88), Luftflotte 5", at: [9.8492, 57.0928], source: "Wikipedia, Luftwaffe order of battle August 1940 (after de Zeng and others, 2007); position from Wikipedia" },
    { force: "germany", kind: "bomber", name: "Cormeilles-en-Vexin", unit: "KG 76 (staff and III. Gruppe, Do 17), Luftflotte 2", at: [2.0408, 49.0967], source: "Wikipedia, Luftwaffe order of battle August 1940 (after de Zeng and others, 2007); 9./KG 76 took off from here on 18 August (Price, The Hardest Day, 2010, via Wikipedia)" },
    { force: "germany", kind: "bomber", name: "Beauvais", unit: "I./KG 76, Luftflotte 2", at: [2.1128, 49.4544], source: "Wikipedia, Luftwaffe order of battle August 1940 (after de Zeng and others, 2007); position from Wikipedia" },
    { force: "germany", kind: "bomber", name: "Cambrai-Épinoy", unit: "KG 2 (I. and III. Gruppen, Do 17), Luftflotte 2", at: [3.1527, 50.2196], source: "Wikipedia, Luftwaffe order of battle August 1940 (after de Zeng and others, 2007); position from French Wikipedia" },
    { force: "germany", kind: "bomber", name: "Arras", unit: "KG 2 (staff and II. Gruppe), Luftflotte 2", at: [2.78, 50.292], source: "Wikipedia, Luftwaffe order of battle August 1940; position of the town, approximate for the airfield" },
    { force: "germany", kind: "bomber", name: "Rosières-en-Santerre", unit: "KG 1 (He 111), Luftflotte 2", at: [2.7031, 49.815], source: "Wikipedia, Luftwaffe order of battle August 1940; position of the village, approximate for the airfield" },
    { force: "germany", kind: "fighter", name: "Audembert", unit: "JG 26 (staff and I. Gruppe, Bf 109)", at: [1.6933, 50.8617], source: "Wikipedia, Luftwaffe order of battle August 1940; position from Wikipedia" },
    { force: "germany", kind: "fighter", name: "Caffiers", unit: "III./JG 26 (Bf 109)", at: [1.8125, 50.8406], source: "Wikipedia, Luftwaffe order of battle August 1940; position of the village, approximate for the airfield" },
    { force: "germany", kind: "fighter", name: "Wissant", unit: "JG 51 (Bf 109)", at: [1.6636, 50.8861], source: "Wikipedia, Luftwaffe order of battle August 1940; position of the village, approximate for the airfield" },
    { force: "germany", kind: "bomber", name: "Caen-Carpiquet", label: "Caen", unit: "StG 77 (Ju 87), Luftflotte 3", at: [-0.45, 49.1733], source: "Wikipedia, Luftwaffe order of battle August 1940 (all three Gruppen at Caen; other accounts use several Normandy fields, so uncertain at Gruppe level)" },
    { force: "germany", kind: "bomber", name: "Melsbroek", unit: "Corpo Aereo Italiano (BR.20 bombers)", at: [4.4844, 50.9014], from: "1940-09-25", source: "Wikipedia, Corpo Aereo Italiano (the BR.20s arrived at Melsbroek on 25 September 1940); position from Wikipedia" }
  ],
  hqs: [
    { force: "raf", kind: "command_post", name: "Fighter Command HQ, Bentley Priory", label: "Fighter Command", at: [-0.3342, 51.6267], from: "1940-07", to: "1940-10", source: "Wikipedia, RAF Uxbridge and RAF Bentley Priory (Fighter Command's HQ from its formation in July 1936); position from Wikipedia" },
    { force: "raf", name: "11 Group HQ, Uxbridge", label: "11 Group", at: [-0.4653, 51.5413], from: "1940-07", to: "1940-10", source: "Wikipedia, RAF Uxbridge (11 Group from 1 May 1936; the operations bunker in use from 2 September 1939)" },
    { force: "raf", name: "10 Group HQ, Rudloe Manor (RAF Box)", label: "10 Group", at: [-2.2169, 51.4206], from: "1940-07", to: "1940-10", source: "Wikipedia, No. 10 Group RAF (re-formed 1 June 1940; organised into sectors by 1 August 1940; the day it became operational is not sourced)" },
    { force: "raf", name: "13 Group HQ, Kenton Bar, Newcastle", label: "13 Group", at: [-1.6648, 55.0063], from: "1940-07", to: "1940-10", source: "Wikipedia, No. 13 Group RAF (formed March or September 1939: uncertain); position of Kenton, approximate" },
    { force: "germany", name: "Luftflotte 2 HQ, Brussels (Kesselring)", label: "Luftflotte 2", at: [4.3525, 50.8467], from: "1940-07", to: "1940-10", source: "Wikipedia, Luftwaffe order of battle August 1940 (Luftflotte 2 at Brussels); the building is not sourced, so the city's position" },
    { force: "germany", name: "Luftflotte 3 HQ, Paris (Sperrle)", label: "Luftflotte 3", at: [2.3372, 48.8483], from: "1940-07", to: "1940-10", source: "Wikipedia, Luftwaffe order of battle August 1940 (Luftflotte 3 at Paris); placed at the Luxembourg Palace, which the Luftwaffe's western staff took over in 1940 (French Senate), but its use as Luftflotte 3's HQ in July–October is uncertain" },
    { force: "germany", name: "Luftflotte 5 HQ, Oslo (Stumpff)", label: "Luftflotte 5", at: [10.7389, 59.9133], from: "1940-07", to: "1940-10", source: "Wikipedia, Luftflotte 5 (moved to Oslo on 24 April 1940); the order of battle places it at Stavanger, where X. Fliegerkorps was: uncertain" }
  ],
  raids: [
    {
      date: "1940-08-12",
      force: "germany",
      from: "KG 51's airfields south of Paris (not named in our sources; the route's start is approximate)",
      target: "Portsmouth",
      aircraft: 63,
      lost: 4,
      route: [[2.4, 48.7], [0.2, 49.6], [-1.0, 50.45], [-1.09, 50.8]],
      text: "63 Ju 88s of KG 51 with more than 120 Bf 110s and JG 53 as cover; 15 of them broke off to dive-bomb the radar station at Ventnor, which was out of action until 23 August. KG 51 lost 4 Ju 88s, among them its Kommodore, Fisser, over Godshill. The same morning Erprobungsgruppe 210 hit the radar stations at Rye, Pevensey, Dover and Dunkirk without loss.",
      source: `${BOB1940} 12 August 1940; ${COLLIER}, p. 185 (Ventnor)`
    },
    {
      date: "1940-08-13",
      force: "germany",
      from: "Cambrai-Épinoy and Arras",
      target: "Eastchurch",
      aircraft: 74,
      lost: 5,
      route: [[3.1527, 50.2196], [1.9, 51.0], [1.3, 51.42], [0.8467, 51.3944]],
      text: "Do 17s of KG 2 on the morning of Eagle Day. Their number is uncertain: 74 (battleofbritain1940.com), 55 in other accounts, and Collier gives 80 to 90 bombers in two formations against Eastchurch and Sheerness. 5 were destroyed and 6 or 7 badly damaged; 16 Coastal Command men were killed at Eastchurch.",
      source: `Wikipedia, Adlertag (citing Goss and Bungay); ${BOB1940} 13 August 1940; ${COLLIER}, p. 185`
    },
    {
      date: "1940-08-15",
      force: "germany",
      from: "Stavanger-Sola",
      target: "Usworth",
      aircraft: 100,
      lost: 15,
      route: [[5.6378, 58.8767], [1, 56.6], [-1, 55.45], [-1.475, 54.915]],
      text: "About 65 He 111s of KG 26 with about 35 Bf 110s of I./ZG 76 (battleofbritain1940.com: 65 and 34), picked up east of the Firth of Forth and met at the coast by the Tyne guns. They lost 8 He 111s and 7 Bf 110s (battleofbritain1940.com: 6 Bf 110s); Fighter Command lost none. Bombs meant for Usworth fell across Tyneside, and houses were destroyed in Sunderland.",
      source: `${COLLIER}, pp. 191–195`
    },
    {
      date: "1940-08-15",
      force: "germany",
      from: "Aalborg",
      target: "Driffield",
      aircraft: 50,
      lost: 8,
      route: [[9.8492, 57.0928], [3.5, 55], [0.11, 53.58], [-0.4864, 53.9947]],
      text: "About 50 Ju 88s of KG 30 without escort, by way of Spurn Head; they destroyed or damaged about a dozen Whitleys and four hangars, and some bombs fell on Bridlington. 8 were lost (battleofbritain1940.com: 6); Fighter Command lost none, and 6 men were killed at Driffield.",
      source: `${COLLIER}, pp. 191–195`
    },
    {
      date: "1940-08-18",
      force: "germany",
      from: "Cormeilles-en-Vexin and Beauvais",
      target: "Kenley",
      aircraft: 48,
      lost: 4,
      route: [[2.0408, 49.0967], [1, 49.95], [0.25, 50.74], [-0.12, 51.0], [-0.095, 51.3036]],
      text: "KG 76's 48 Do 17s and Ju 88s: 12 Ju 88s to dive-bomb, 27 Do 17s from high level by Dover and Ashford, and 9 Do 17s of 9./KG 76 at wave-top height, landfall at Beachy Head and up the Brighton–London railway (the route drawn). The 4 lost are 9./KG 76's alone, with 2 more crash-landed; with KG 1's raid on Biggin Hill the two wings lost 8 destroyed and 10 damaged (Mason, via Wikipedia).",
      source: "Price, The Hardest Day (2010), pp. 62–73, and Bungay (2000), p. 227, both as cited by Wikipedia, The Hardest Day"
    },
    {
      date: "1940-08-18",
      force: "germany",
      from: "Caen-Carpiquet",
      target: "Thorney Island",
      aircraft: 28,
      lost: 11,
      route: [[-0.45, 49.1733], [-0.75, 50.2], [-0.9208, 50.8169]],
      text: "Ju 87s of I./StG 77: 10 lost and 1 written off.",
      source: "Price, The Hardest Day (2010), pp. 170, 200–201, as cited by Wikipedia, The Hardest Day"
    },
    {
      date: "1940-08-18",
      force: "germany",
      from: "Caen-Carpiquet",
      target: "Ford",
      aircraft: 28,
      lost: 4,
      route: [[-0.45, 49.1733], [-0.55, 50.2], [-0.5903, 50.8172]],
      text: "Ju 87s of II./StG 77: 3 lost and 1 written off.",
      source: "Price, The Hardest Day (2010), pp. 170, 200–201, as cited by Wikipedia, The Hardest Day"
    },
    {
      date: "1940-08-18",
      force: "germany",
      from: "Caen-Carpiquet",
      target: "Poling",
      aircraft: 31,
      lost: 2,
      route: [[-0.45, 49.1733], [-0.35, 50.2], [-0.5202, 50.8369]],
      text: "Ju 87s of III./StG 77 against the radar station, which was out of action for the rest of the month (Collier, p. 199).",
      source: "Price, The Hardest Day (2010), pp. 170, 200–201, as cited by Wikipedia, The Hardest Day"
    },
    {
      date: "1940-08-24",
      force: "germany",
      from: "Luftflotte 2's bases (the unit is uncertain)",
      target: "City of London",
      time: "night",
      aircraft: 12,
      lost: 2,
      route: [[1.75, 50.85], [1.2, 51.3], [0.6, 51.45], [-0.092, 51.515]],
      text: "By night, about a dozen aircraft sent against Thameshaven, Rochester and Kingston; many strayed over London. Both figures are approximate: \"about a dozen\" sent, and 2 lost that night in all.",
      source: `${COLLIER}, p. 208`
    },
    {
      date: "1940-09-07",
      force: "germany",
      from: "Luftflotte 2's bases in the Pas-de-Calais and Belgium",
      target: "London",
      time: "afternoon",
      aircraft: 965,
      lost: 41,
      route: [[1.75, 50.85], [1.45, 51.35], [0.6, 51.5], [0.02, 51.505]],
      text: "Against the docks of the East End (the stream drawn ends there): 348 bombers and 617 fighters (Wikipedia, The Blitz); Collier gives more than 300 bombers with about 600 fighters, battleofbritain1940.com 372 bombers, 200 Bf 110s and 642 Bf 109s. 41 lost (battleofbritain1940.com; Collier: more than forty); Fighter Command lost 28. 247 bombers came back that night (Collier, Appendix XXVI).",
      source: `${COLLIER}, pp. 235–237; Wikipedia, The Blitz; ${BOB1940} 7 September 1940`
    },
    {
      date: "1940-09-15",
      force: "germany",
      from: "Cormeilles-en-Vexin and Beauvais",
      target: "London",
      time: "midday",
      aircraft: 147,
      lost: 18,
      route: [[2.0408, 49.0967], [1.6, 50.6], [0.95, 51.15], [-0.12, 51.51]],
      text: "The midday raid: 25 to 27 Do 17s of KG 76 with about 120 Bf 109s, so the total is approximate; 245 RAF fighters met it. 6 bombers and 12 Bf 109s were lost (Bungay; Price gives 8 Do 17s, counting 2 written off).",
      source: "Bungay, The Most Dangerous Enemy (2000), pp. 321, 325, and Price (1990), pp. 26–28, 69–70, as cited by Wikipedia, Battle of Britain Day"
    },
    {
      date: "1940-09-15",
      force: "germany",
      from: "the bases of KG 2, KG 3, KG 26 and KG 53",
      target: "London",
      time: "afternoon",
      aircraft: 475,
      lost: 34,
      route: [[3.1527, 50.2196], [1.6, 51.2], [0.6, 51.48], [-0.08, 51.52]],
      text: "The afternoon raid: 114 bombers of KG 2, KG 3, KG 26 and KG 53, 475 aircraft in all; 276 RAF fighters were up. 21 bombers (Goss) and about 13 fighters (Mason) were lost. For the whole day Collier gives about 60 German aircraft lost, against the 185 the RAF claimed, and 26 of Fighter Command's.",
      source: `Price (1990), pp. 73–80, Goss, p. 154, and Mason, p. 395, as cited by Wikipedia, Battle of Britain Day; ${COLLIER}, p. 245`
    },
    {
      date: "1940-09-25",
      force: "germany",
      from: "KG 55's bases in northern France (not named in our sources; the route's start is approximate)",
      target: "Filton",
      aircraft: 120,
      lost: 5,
      route: [[-1.6, 49.65], [-2.45, 50.55], [-2.6, 51.1], [-2.59, 51.52]],
      text: "68 He 111s of KG 55 with 52 Bf 110s of ZG 26 (battleofbritain1940.com; Collier says nearly sixty bombers), against the Bristol Aeroplane Company's works. 4 He 111s and 1 Bf 110 were lost; the RAF lost 4.",
      source: `${BOB1940} 25 September 1940; ${COLLIER}, pp. 247–248`
    },
    {
      date: "1940-10-24",
      force: "germany",
      from: "Melsbroek",
      target: "Harwich",
      time: "night",
      aircraft: 16,
      lost: 3,
      route: [[4.4844, 50.9014], [2.6, 51.6], [1.28, 51.94]],
      text: "The Corpo Aereo Italiano's first raid, by night: BR.20 bombers. One crashed on take-off and two crews baled out short of fuel on the way back. Wikipedia gives 18 bombers and 3 lost.",
      source: `${COLLIER}, Appendix XXVIII`
    }
  ],
  targets: [
    { name: "Portsmouth", at: [-1.09, 50.8], kind: "port", source: `${BOB1940} 12 August 1940; position of the dockyard from Wikipedia` },
    { name: "Eastchurch", at: [0.8467, 51.3944], kind: "airfield", source: "Wikipedia, Adlertag (Coastal Command's airfield on Sheppey); position from Wikipedia" },
    {
      name: "City of London",
      at: [-0.092, 51.515],
      kind: "city",
      civilians: "The City's first raid since 1918: fires at London Wall and Fore Street needed about 200 pumps (Collier, p. 208); Islington, Tottenham, Millwall, Finsbury, Stepney, East Ham, Leyton and Bethnal Green were also hit. battleofbritain1940.com gives 9 killed and 58 injured in London that night.",
      source: `${COLLIER}, p. 208; ${BOB1940} 24 August 1940`
    },
    {
      name: "London",
      at: [-0.12, 51.51],
      kind: "city",
      civilians: "On 7 September the docks and the streets round them burned into the night. Deaths that day are uncertain: 448 killed and 1,337 seriously injured in the day raids (battleofbritain1940.com), 430 (Imperial War Museum), or about 1,000 for the day and the night together (Collier, pp. 239–240). The Blitz on London began that day and went on by night until May 1941: more than 20,000 Londoners were killed (The National Archives), 13,596 in the London Region in 1940 alone (Titmuss, Appendix 8). On the night of 15/16 October alone, more than 400 bombers killed more than 400 people and seriously injured nearly 900 (Collier, p. 257). Across Britain the Blitz, from September 1940 to May 1941, killed about 40,000 to 43,000 civilians, nearly half of them in London (Richards, HMSO 1954; Foot and Dear): these figures run past the Battle of Britain's dates, which end on 31 October 1940.",
      source: `${COLLIER}, pp. 235–240, 257; Imperial War Museum, Blitz around Britain; ${BOB1940} 7 September 1940; Titmuss, Problems of Social Policy (HMSO 1950), Appendix 8; The National Archives blog, The beginning of the London Blitz; Richards, Royal Air Force 1939–1945, vol. I (HMSO 1954), p. 217, and Foot and Dear, The Oxford Companion to World War II (2005), p. 109, as cited by Wikipedia, The Blitz`
    },
    {
      name: "Filton",
      at: [-2.59, 51.52],
      kind: "industry",
      civilians: "132 people were killed, 91 of them workers at the aircraft works, and more than 300 injured (battleofbritain1940.com); Collier gives more than 250 killed or wounded.",
      source: `${BOB1940} 25 September 1940; ${COLLIER}, pp. 247–248; position of the works approximate`
    },
    { name: "Thorney Island", at: [-0.9208, 50.8169], kind: "airfield", source: "Price, The Hardest Day (2010), as cited by Wikipedia, The Hardest Day; position from Wikipedia" },
    { name: "Ford", at: [-0.5903, 50.8172], kind: "airfield", source: "Price, The Hardest Day (2010), as cited by Wikipedia, The Hardest Day; position from Wikipedia" },
    { name: "Harwich", at: [1.28, 51.94], kind: "port", source: `${COLLIER}, Appendix XXVIII (the Italian air corps' first raid, night of 24/25 October)` }
  ]
};

const scene: Scene = {
  id: "battle-of-britain",
  kind: "air",
  forces: RECORD.forces,
  sources: [
    { title: "The Defence of the United Kingdom", author: "Basil Collier", year: 1957, url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Defence-UK/", kind: "official" },
    { title: "Royal Air Force 1939–1945, vol. I: The Fight at Odds", author: "Denis Richards", year: 1954, page: "p. 217 (as cited by Wikipedia, The Blitz)", kind: "official" },
    { title: "Problems of Social Policy", author: "R. M. Titmuss", year: 1950, page: "Appendix 8", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Civil-Social/UK-Civil-Social-A8.html", kind: "official" },
    { title: "The Hardest Day", author: "Alfred Price", year: 2010, page: "pp. 61–73, 170, 200–206 (as cited by Wikipedia, The Hardest Day)", kind: "published" },
    { title: "The Most Dangerous Enemy", author: "Stephen Bungay", year: 2000, page: "as cited by Wikipedia", kind: "published" },
    { title: "Battle of Britain Monument: the airmen", url: "https://www.bbm.org.uk/the-airmen/", kind: "web" },
    { title: "Wikipedia: Chain Home, Luftwaffe order of battle August 1940, the stations' and groups' articles", url: "https://en.wikipedia.org/wiki/Battle_of_Britain", kind: "web" }
  ],
  summary:
    "Germany's air force tried to win command of the air over southern England, as the first step to an invasion. The map shows Fighter Command's stations and its radar chain, the Luftflotten's bases in France, Belgium, Norway and Denmark, and the raids of the battle's turning days, each with its date and the aircraft sent and lost.",
  outcome:
    "A British victory. Fighter Command was never destroyed: the switch to London on 7 September spared its sector stations, and the raids of 15 September showed the Luftwaffe it had not won. On 17 September Hitler postponed Operation Sea Lion indefinitely (Collier, p. 245). The Luftwaffe turned to bombing by night.",
  aftermath:
    "The Blitz on Britain's cities went on until May 1941. Fighter Command lost 449 pilots and aircrew killed in the battle (Collier, Appendix XXV; the Battle of Britain Monument counts 544 of the 2,937 airmen who flew, counting all causes). German losses were about 1,733 aircraft destroyed (Air Ministry, from German records, 1947) or 1,977 including non-combat losses (Ring, 1980), and about 2,585 aircrew killed (Wikipedia).",
  civilians:
    "British civilians were killed in every month of the battle: 258 in July, 1,075 in August, 6,954 in September and about 6,334 in October 1940 (Ministry of Home Security figures given in Parliament and the press; the September and October figures differ slightly between sources). In 1940 as a whole 23,767 civilians were killed in England and Wales, 13,596 of them in the London Region (Titmuss, Problems of Social Policy, Appendix 8). More than 20,000 Londoners were killed in the Blitz from 7 September 1940 to May 1941, and across Britain the Blitz killed about 40,000 to 43,000 civilians, nearly half of them in London (Richards, Royal Air Force 1939–1945, vol. I, HMSO 1954, p. 217; Foot and Dear, 2005, p. 109): these figures run past the battle's end on 31 October 1940, into the night Blitz. The map marks the places bombed with their dates and these figures as text; it does not show bombs falling or anyone being killed.",
  phases: PHASES,
  data
};

export default scene;
