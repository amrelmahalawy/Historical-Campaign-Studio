/**
 * Battles of the Second World War for the atlas (/battles) and the battle
 * reviews (/battles/[id]). Each record gives where and when, who won and why
 * it mattered, both sides' commanders, strength, losses and equipment, the
 * battle in phases (with the moves drawn on the situation map), logistics,
 * special operations and the aftermath. Figures are the commonly cited ones
 * and are marked "about" where historians' estimates differ.
 *
 * Side 0 is always the Allies, side 1 the Axis.
 */
import type { CampaignId, LonLat } from "./campaigns";

/** A review's own sides for its situation map: 0 the Allies, 1 the Axis. */
export type Side = 0 | 1;

export type Theatre = "Western Europe" | "Eastern Front" | "North Africa and the Mediterranean" | "Pacific";

export type Force = {
  name: string;
  commanders: string[];
  strength: string;
  losses: string;
  armour: string[];
  aircraft: string[];
  ships?: string[];
};

export type Move = { side: Side; path: LonLat[]; label?: string };

export type Phase = {
  date: string;
  /** The phase's first day (ISO), on the five reviews linked to a battle scene: their maps show the HQs in place that day. */
  on?: string;
  title: string;
  text: string;
  moves: Move[];
};

export type Battle = {
  id: string;
  name: string;
  operation?: string;
  theatre: Theatre;
  dates: string;
  year: number;
  at: LonLat;
  region: { lon0: number; lon1: number; lat0: number; lat1: number };
  result: "allied" | "axis";
  verdict: string;
  summary: string;
  forces: [Force, Force];
  phases: Phase[];
  logistics: string[];
  special: { name: string; unit: string; text: string; at?: LonLat }[];
  aftermath: string;
  places: { name: string; at: LonLat; key?: boolean }[];
  campaign?: CampaignId;
};

export const THEATRES: Theatre[] = ["Western Europe", "Eastern Front", "North Africa and the Mediterranean", "Pacific"];

export const BATTLES: Battle[] = [
  {
    id: "dunkirk",
    name: "Dunkirk",
    operation: "Operation Dynamo",
    theatre: "Western Europe",
    dates: "26 May – 4 June 1940",
    year: 1940,
    at: [2.37, 51.03],
    region: { lon0: 1.1, lon1: 3.9, lat0: 50.45, lat1: 51.5 },
    result: "axis",
    verdict: "German victory, but 338,000 Allied soldiers escaped to fight again",
    summary:
      "Cut off by the German drive to the Channel, the British Expeditionary Force and much of the French First Army fell back on Dunkirk. While a perimeter held, a fleet of warships, ferries and small civilian boats lifted them from the harbour mole and the beaches. Germany took Belgium and northern France, but Britain kept the core of its army.",
    forces: [
      {
        name: "British, French and Belgian forces",
        commanders: ["Lord Gort (BEF)", "Vice-Admiral Bertram Ramsay (Dynamo)", "Admiral Jean-Marie Abrial (Dunkirk)"],
        strength: "About 400,000 troops in the pocket; some 850 ships and boats",
        losses: "About 68,000 British soldiers lost in the campaign; 6 British and 3 French destroyers sunk; about 145 RAF aircraft",
        armour: ["Matilda II", "Char B1 bis", "Somua S35"],
        aircraft: ["Supermarine Spitfire", "Hawker Hurricane", "Boulton Paul Defiant"],
        ships: ["Destroyers of the Royal Navy and French Navy", "Cross-Channel ferries", "The little ships"]
      },
      {
        name: "Germany",
        commanders: ["Gerd von Rundstedt (Army Group A)", "Fedor von Bock (Army Group B)", "Ewald von Kleist"],
        strength: "Army Groups A and B closing on the pocket",
        losses: "Not recorded separately; heavy in the fighting on the perimeter",
        armour: ["Panzer III", "Panzer IV", "Panzer 38(t)"],
        aircraft: ["Junkers Ju 87 Stuka", "Heinkel He 111", "Messerschmitt Bf 109"],
        ships: ["S-boats", "U-boats"]
      }
    ],
    phases: [
      {
        date: "24 May",
        title: "The halt order",
        text: "German armour reaches the Aa Canal, a day's drive from Dunkirk, and is ordered to halt. The pause gives the Allies time to build a perimeter.",
        moves: [{ side: 1, path: [[1.9, 50.7], [2.1, 50.88]], label: "Panzer Group Kleist" }]
      },
      {
        date: "26–28 May",
        title: "Into the pocket",
        text: "Dynamo is ordered on the evening of the 26th. The BEF and French units fall back into the perimeter; the Belgian Army surrenders on the 28th, opening the eastern flank.",
        moves: [
          { side: 0, path: [[3.06, 50.63], [2.8, 50.85], [2.5, 51.0]], label: "BEF falls back" },
          { side: 1, path: [[3.5, 51.0], [2.9, 51.1]], label: "Army Group B" }
        ]
      },
      {
        date: "29 May – 4 June",
        title: "The evacuation",
        text: "Ships load from the East Mole and boats ferry men off the beaches at La Panne, Bray-Dunes and Malo. The French rearguard holds to the last night; Dunkirk falls on 4 June.",
        moves: [{ side: 0, path: [[2.37, 51.06], [1.85, 51.12], [1.35, 51.12]], label: "To Dover" }]
      }
    ],
    logistics: [
      "The East Mole, a breakwater never built for ships, carried about two-thirds of those taken off.",
      "The BEF left behind about 2,500 guns, 63,000 vehicles and 20,000 motorcycles."
    ],
    special: [{ name: "The little ships", unit: "Civilian and naval volunteers", text: "Yachts, fishing boats and launches ferried men from the shallows to the ships offshore." }],
    aftermath: "France signed an armistice on 22 June. Britain fought on with the army brought home from Dunkirk.",
    places: [
      { name: "Dunkirk", at: [2.37, 51.03], key: true },
      { name: "Dover", at: [1.31, 51.13] },
      { name: "Calais", at: [1.86, 50.95] },
      { name: "Gravelines", at: [2.13, 50.99] },
      { name: "Nieuwpoort", at: [2.75, 51.13] },
      { name: "Lille", at: [3.06, 50.63] }
    ]
  },
  {
    id: "britain",
    name: "Battle of Britain",
    theatre: "Western Europe",
    dates: "10 July – 31 October 1940",
    year: 1940,
    at: [-0.12, 51.5],
    region: { lon0: -5.5, lon1: 3.5, lat0: 49.2, lat1: 53.5 },
    result: "allied",
    verdict: "British victory; the invasion of Britain was postponed indefinitely",
    summary:
      "The Luftwaffe set out to destroy the RAF as a prelude to invasion. Fighter Command, guided by radar and a reporting system that put its squadrons in the right place, wore the German air fleets down. When the attacks turned on London, the airfields got the respite they needed.",
    forces: [
      {
        name: "RAF Fighter Command, with Commonwealth, Polish and Czech pilots",
        commanders: ["Hugh Dowding", "Keith Park (11 Group)", "Trafford Leigh-Mallory (12 Group)"],
        strength: "About 750 single-engine fighters at the start",
        losses: "About 1,700 aircraft; 544 Fighter Command aircrew killed",
        armour: [],
        aircraft: ["Hawker Hurricane", "Supermarine Spitfire", "Bristol Blenheim"]
      },
      {
        name: "Luftwaffe",
        commanders: ["Hermann Göring", "Albert Kesselring (Luftflotte 2)", "Hugo Sperrle (Luftflotte 3)"],
        strength: "About 2,500 serviceable aircraft",
        losses: "About 1,900 aircraft; about 2,500 aircrew killed",
        armour: [],
        aircraft: ["Messerschmitt Bf 109", "Messerschmitt Bf 110", "Heinkel He 111", "Dornier Do 17", "Junkers Ju 88", "Junkers Ju 87"]
      }
    ],
    phases: [
      {
        date: "10 July – 11 August",
        title: "The Channel battles",
        text: "Attacks on convoys and ports draw Fighter Command into combat over the Channel.",
        moves: [{ side: 1, path: [[1.6, 50.75], [0.8, 50.95]], label: "Convoy raids" }]
      },
      {
        date: "13 August – 6 September",
        title: "Eagle Day and the airfields",
        text: "The Luftwaffe turns on the radar stations and the sector airfields of south-east England. These are the most dangerous weeks for Fighter Command.",
        moves: [
          { side: 1, path: [[1.8, 50.9], [0.3, 51.25]], label: "Luftflotte 2" },
          { side: 1, path: [[-1.6, 49.7], [-1.2, 50.75]], label: "Luftflotte 3" },
          { side: 0, path: [[-0.4, 51.55], [0.2, 51.3]], label: "11 Group" }
        ]
      },
      {
        date: "7 – 15 September",
        title: "London",
        text: "Bombing switches to London. On 15 September, now Battle of Britain Day, two great raids are broken up and the invasion is put off two days later.",
        moves: [
          { side: 1, path: [[1.8, 50.9], [-0.1, 51.5]], label: "Raids on London" },
          { side: 0, path: [[-1.0, 52.6], [-0.2, 51.65]], label: "12 Group Big Wing" }
        ]
      }
    ],
    logistics: [
      "Chain Home radar and the Dowding system turned raw plots into orders for each squadron within minutes.",
      "British factories built more fighters than German ones through the summer, and pilots shot down over England could fly again."
    ],
    special: [],
    aftermath: "Germany turned to night bombing, the Blitz, and then east. Britain stayed in the war as the base for the liberation of Europe.",
    places: [
      { name: "London", at: [-0.12, 51.5], key: true },
      { name: "Biggin Hill", at: [0.03, 51.33] },
      { name: "Dover", at: [1.31, 51.13] },
      { name: "Portsmouth", at: [-1.09, 50.8] },
      { name: "Calais", at: [1.86, 50.95] },
      { name: "Cherbourg", at: [-1.62, 49.64] }
    ]
  },
  {
    id: "crusader",
    name: "Operation Crusader",
    operation: "Operation Crusader",
    theatre: "North Africa and the Mediterranean",
    dates: "18 November – 30 December 1941",
    year: 1941,
    at: [24.1, 31.95],
    region: { lon0: 22.6, lon1: 25.6, lat0: 31.0, lat1: 32.6 },
    result: "allied",
    verdict: "Allied victory; Tobruk relieved and Rommel driven back to El Agheila",
    summary:
      "The new Eighth Army struck across the Egyptian frontier to relieve the besieged port of Tobruk. Weeks of confused tank battles around Sidi Rezegh cost both sides heavily, but Rommel ran short of tanks and fuel first and fell back across Cyrenaica.",
    forces: [
      {
        name: "Eighth Army: British, South African, New Zealand, Indian and Polish troops",
        commanders: ["Claude Auchinleck", "Alan Cunningham, then Neil Ritchie", "Ronald Scobie (Tobruk)"],
        strength: "About 118,000 men and 700 tanks",
        losses: "About 17,700 casualties; some 800 tanks disabled, many recovered",
        armour: ["Crusader", "M3 Stuart (\"Honey\")", "Matilda II", "Valentine"],
        aircraft: ["Hawker Hurricane", "Curtiss Tomahawk", "Bristol Blenheim"]
      },
      {
        name: "German and Italian forces",
        commanders: ["Erwin Rommel", "Ettore Bastico", "Ludwig Crüwell (Afrika Korps)"],
        strength: "About 119,000 men and 390 tanks",
        losses: "About 38,000 casualties; about 340 tanks",
        armour: ["Panzer III", "Panzer IV", "M13/40"],
        aircraft: ["Messerschmitt Bf 109", "Junkers Ju 87", "Fiat G.50"]
      }
    ],
    phases: [
      {
        date: "18 – 23 November",
        title: "Sidi Rezegh",
        text: "XXX Corps swings round the desert flank toward Tobruk. Around the airfield at Sidi Rezegh both sides lose heavily, culminating on 23 November, the German Totensonntag.",
        moves: [
          { side: 0, path: [[25.0, 31.4], [24.6, 31.5], [24.1, 31.93]], label: "XXX Corps" },
          { side: 1, path: [[23.9, 31.7], [24.05, 31.9]], label: "Afrika Korps" }
        ]
      },
      {
        date: "24 – 28 November",
        title: "The dash to the wire",
        text: "Rommel drives his armour for the frontier to cut the Eighth Army's supply lines. Auchinleck holds his nerve, and the New Zealanders break through to the Tobruk garrison at Ed Duda.",
        moves: [
          { side: 1, path: [[24.1, 31.85], [24.6, 31.6], [25.1, 31.45]], label: "Dash to the wire" },
          { side: 0, path: [[24.6, 31.85], [24.2, 31.98], [23.98, 32.02]], label: "New Zealand Division" }
        ]
      },
      {
        date: "7 – 30 December",
        title: "Withdrawal",
        text: "Short of tanks and fuel, Rommel abandons the siege, stands at Gazala, then falls back to El Agheila.",
        moves: [{ side: 1, path: [[23.9, 32.0], [23.1, 32.15], [22.7, 32.3]], label: "To Gazala and beyond" }]
      }
    ],
    logistics: [
      "Ships and aircraft from Malta sank much of the Axis supply traffic; Force K destroyed a whole convoy on 9 November.",
      "The Western Desert Railway and a water pipeline were pushed west to feed the offensive."
    ],
    special: [
      {
        name: "Operation Squatter",
        unit: "L Detachment, SAS",
        text: "The SAS's first raid: a night parachute drop on the Gazala and Timimi airfields. A storm scattered the drop and only 22 of 55 men came back, picked up by the Long Range Desert Group.",
        at: [23.2, 32.2]
      },
      {
        name: "Operation Flipper",
        unit: "No. 11 (Scottish) Commando",
        text: "A raid from submarines on what was thought to be Rommel's headquarters at Beda Littoria. Rommel was not there; Lt Col Geoffrey Keyes was killed and won the Victoria Cross."
      }
    ],
    aftermath: "Rommel struck back within weeks, and the desert war swung east again to Gazala and Alamein in 1942.",
    places: [
      { name: "Tobruk", at: [23.96, 32.08], key: true },
      { name: "Sidi Rezegh", at: [24.1, 31.95] },
      { name: "Bir el Gubi", at: [23.68, 31.6] },
      { name: "Bardia", at: [25.09, 31.76] },
      { name: "Sollum", at: [25.15, 31.56] },
      { name: "Gazala", at: [23.1, 32.15] }
    ]
  },
  {
    id: "pearl-harbor",
    name: "Pearl Harbor",
    theatre: "Pacific",
    dates: "7 December 1941",
    year: 1941,
    at: [-157.95, 21.36],
    region: { lon0: -158.32, lon1: -157.62, lat0: 21.22, lat1: 21.72 },
    result: "axis",
    verdict: "Japanese tactical victory that brought the United States into the war",
    summary:
      "Aircraft from six Japanese carriers struck the US Pacific Fleet at anchor on a Sunday morning. Four battleships were sunk and the airfields wrecked, but the carriers were at sea and the fuel tanks, dockyards and submarine base were left standing.",
    forces: [
      {
        name: "United States",
        commanders: ["Husband E. Kimmel", "Walter Short"],
        strength: "8 battleships in harbour; about 390 aircraft on Oahu",
        losses: "2,403 killed; 4 battleships sunk (2 later raised), 4 damaged; 188 aircraft destroyed",
        armour: [],
        aircraft: ["Curtiss P-40", "Curtiss P-36", "Consolidated PBY Catalina"],
        ships: ["USS Arizona", "USS Oklahoma", "USS Nevada", "USS California", "USS West Virginia"]
      },
      {
        name: "Imperial Japanese Navy",
        commanders: ["Chūichi Nagumo", "Isoroku Yamamoto", "Mitsuo Fuchida (led the strike)"],
        strength: "6 carriers; 353 aircraft in two waves; 5 midget submarines",
        losses: "64 killed; 29 aircraft; 5 midget submarines",
        armour: [],
        aircraft: ["Mitsubishi A6M Zero", "Aichi D3A \"Val\"", "Nakajima B5N \"Kate\""],
        ships: ["Akagi", "Kaga", "Sōryū", "Hiryū", "Shōkaku", "Zuikaku"]
      }
    ],
    phases: [
      {
        date: "06:37",
        title: "First shots",
        text: "The destroyer USS Ward sinks a midget submarine off the harbour entrance. The report is not acted on in time.",
        moves: [{ side: 1, path: [[-157.98, 21.28], [-157.97, 21.32]], label: "Midget submarines" }]
      },
      {
        date: "07:48",
        title: "The first wave",
        text: "Torpedo bombers hit Battleship Row while dive bombers and fighters strike Hickam, Wheeler and Kaneohe. Arizona explodes; Oklahoma capsizes.",
        moves: [
          { side: 1, path: [[-158.1, 21.7], [-158.04, 21.5], [-157.96, 21.37]], label: "First wave" },
          { side: 1, path: [[-157.85, 21.7], [-157.77, 21.45]], label: "Kaneohe" }
        ]
      },
      {
        date: "08:54",
        title: "The second wave",
        text: "A second strike meets heavier fire. Nevada gets under way and is beached to keep the channel open.",
        moves: [{ side: 1, path: [[-157.75, 21.7], [-157.88, 21.45], [-157.95, 21.35]], label: "Second wave" }]
      }
    ],
    logistics: [
      "The tank farm with 4.5 million barrels of fuel and the repair yards were not attacked; most damaged ships were back in service within months.",
      "The US carriers Enterprise and Lexington were at sea, delivering aircraft."
    ],
    special: [{ name: "Midget submarines", unit: "Special Attack Unit", text: "Five two-man submarines were to slip into the harbour; none did any damage and nine of their ten crew died." }],
    aftermath: "The United States declared war on Japan on 8 December; Germany declared war on the United States on the 11th.",
    places: [
      { name: "Pearl Harbor", at: [-157.95, 21.36], key: true },
      { name: "Ford Island", at: [-157.96, 21.37] },
      { name: "Hickam Field", at: [-157.95, 21.33] },
      { name: "Wheeler Field", at: [-158.04, 21.48] },
      { name: "Kaneohe", at: [-157.78, 21.44] },
      { name: "Honolulu", at: [-157.86, 21.31] }
    ]
  },
  {
    id: "midway",
    name: "Midway",
    theatre: "Pacific",
    dates: "4 – 7 June 1942",
    year: 1942,
    at: [-177.37, 28.21],
    region: { lon0: -179.9, lon1: -174.5, lat0: 26.8, lat1: 32.8 },
    result: "allied",
    verdict: "Decisive US victory: four Japanese fleet carriers sunk",
    summary:
      "Codebreakers warned Admiral Nimitz that Japan meant to take Midway. His three carriers waited to the north-east, and in a few minutes on the morning of 4 June dive bombers left three Japanese carriers burning; the fourth was sunk that afternoon.",
    forces: [
      {
        name: "United States",
        commanders: ["Chester Nimitz", "Frank Jack Fletcher", "Raymond Spruance"],
        strength: "3 carriers; about 360 aircraft including those on Midway",
        losses: "1 carrier (Yorktown) and 1 destroyer; about 150 aircraft; 307 killed",
        armour: [],
        aircraft: ["Douglas SBD Dauntless", "Douglas TBD Devastator", "Grumman F4F Wildcat", "Boeing B-17"],
        ships: ["USS Enterprise", "USS Hornet", "USS Yorktown"]
      },
      {
        name: "Imperial Japanese Navy",
        commanders: ["Isoroku Yamamoto", "Chūichi Nagumo"],
        strength: "4 fleet carriers in the striking force, about 250 aircraft; a large invasion and support force",
        losses: "4 carriers and 1 heavy cruiser; about 250 aircraft; about 3,000 killed",
        armour: [],
        aircraft: ["Mitsubishi A6M Zero", "Aichi D3A \"Val\"", "Nakajima B5N \"Kate\""],
        ships: ["Akagi", "Kaga", "Sōryū", "Hiryū", "Mikuma"]
      }
    ],
    phases: [
      {
        date: "4 June, 06:30",
        title: "Strike on Midway",
        text: "Japanese aircraft bomb Midway's installations. Nagumo starts re-arming for a second strike just as a US carrier force is reported.",
        moves: [{ side: 1, path: [[-178.9, 30.3], [-177.4, 28.3]], label: "Strike on Midway" }]
      },
      {
        date: "4 June, 10:20",
        title: "Six minutes",
        text: "After the torpedo squadrons are shot down, SBDs from Enterprise and Yorktown dive on Akagi, Kaga and Sōryū with decks full of armed aircraft. All three are wrecked.",
        moves: [{ side: 0, path: [[-176.4, 31.6], [-178.8, 30.4]], label: "Enterprise and Yorktown dive bombers" }]
      },
      {
        date: "4 – 7 June",
        title: "Hiryū and Yorktown",
        text: "Hiryū's aircraft cripple Yorktown before Hiryū herself is sunk. The cruiser Mikuma is sunk on the 6th; Yorktown, under tow, is torpedoed by I-168 and sinks on the 7th.",
        moves: [
          { side: 1, path: [[-178.6, 30.6], [-176.8, 31.4]], label: "Hiryū strikes" },
          { side: 0, path: [[-176.2, 31.8], [-178.4, 31.1]], label: "Hiryū sunk" }
        ]
      }
    ],
    logistics: [
      "Yorktown, damaged in the Coral Sea, was patched up at Pearl Harbor in about three days.",
      "Japan lost not only carriers but hundreds of skilled aircrew and maintenance men it could not replace."
    ],
    special: [{ name: "Station HYPO", unit: "US Navy codebreakers, Pearl Harbor", text: "Joseph Rochefort's team confirmed the target was Midway by having the island report a water shortage in the clear and reading the Japanese signal that \"AF\" was short of water." }],
    aftermath: "Japan's offensive power in the Pacific was broken; two months later US Marines landed on Guadalcanal.",
    places: [
      { name: "Midway Atoll", at: [-177.37, 28.21], key: true },
      { name: "Japanese carriers, 10:20", at: [-178.9, 30.4] },
      { name: "US carriers", at: [-176.3, 31.7] }
    ]
  },
  {
    id: "stalingrad",
    name: "Stalingrad",
    theatre: "Eastern Front",
    dates: "23 August 1942 – 2 February 1943",
    year: 1942,
    at: [44.52, 48.71],
    region: { lon0: 42.2, lon1: 46.0, lat0: 47.4, lat1: 49.8 },
    result: "allied",
    verdict: "Decisive Soviet victory: the German 6th Army destroyed",
    summary:
      "The German 6th Army fought its way into Stalingrad on the Volga and was held in the ruins by the 62nd Army. In November two Soviet offensives broke through the Romanian armies on its flanks and closed a ring around more than 250,000 men. A relief attempt failed and the remnant surrendered in February.",
    forces: [
      {
        name: "Soviet Union",
        commanders: ["Georgy Zhukov", "Aleksandr Vasilevsky", "Andrei Yeryomenko", "Konstantin Rokossovsky", "Vasily Chuikov (62nd Army)"],
        strength: "Over a million men by the November counter-offensive",
        losses: "About 1.1 million killed, wounded or captured",
        armour: ["T-34", "KV-1", "T-70"],
        aircraft: ["Ilyushin Il-2", "Yakovlev Yak-1", "Lavochkin La-5"]
      },
      {
        name: "Germany, Romania, Italy, Hungary and Croatia",
        commanders: ["Friedrich Paulus (6th Army)", "Hermann Hoth (4th Panzer Army)", "Erich von Manstein"],
        strength: "About a million men including allied armies",
        losses: "About 800,000 killed, wounded or captured; 91,000 taken prisoner at the end",
        armour: ["Panzer III", "Panzer IV", "StuG III"],
        aircraft: ["Junkers Ju 52", "Heinkel He 111", "Junkers Ju 87"]
      }
    ],
    phases: [
      {
        date: "23 August",
        title: "To the Volga",
        text: "Massed bombing sets the city ablaze as German armour reaches the Volga north of it.",
        moves: [{ side: 1, path: [[42.6, 49.3], [43.6, 49.0], [44.5, 48.85]], label: "6th Army" }]
      },
      {
        date: "September – November",
        title: "The city fight",
        text: "Street by street, factory by factory: Mamayev Kurgan, the grain elevator, the tractor works, Pavlov's House. The 62nd Army holds a strip of the west bank.",
        moves: [
          { side: 1, path: [[44.3, 48.75], [44.52, 48.73]], label: "Into the city" },
          { side: 0, path: [[44.75, 48.68], [44.57, 48.7]], label: "Across the Volga" }
        ]
      },
      {
        date: "19 – 23 November",
        title: "Operation Uranus",
        text: "Soviet fronts break through the Romanian armies north-west and south of the city and meet at Kalach on the Don, trapping the 6th Army.",
        moves: [
          { side: 0, path: [[42.75, 49.55], [43.2, 49.1], [43.55, 48.7]], label: "South-Western Front" },
          { side: 0, path: [[44.7, 48.2], [44.1, 48.3], [43.6, 48.65]], label: "Stalingrad Front" }
        ]
      },
      {
        date: "12 December – 2 February",
        title: "Winter Storm fails; the end",
        text: "Manstein's relief force gets within 50 km before it is turned back. The airlift delivers a fraction of what is needed. Paulus surrenders on 31 January; the last troops in the north on 2 February.",
        moves: [{ side: 1, path: [[43.15, 47.63], [43.6, 47.95], [43.9, 48.15]], label: "Operation Winter Storm" }]
      }
    ],
    logistics: [
      "The Luftwaffe airlift was promised at 500 tons a day; it averaged little more than 100.",
      "Soviet reinforcements and ammunition crossed the Volga at night under fire, by boat and later over the ice."
    ],
    special: [
      { name: "Pavlov's House", unit: "42nd Guards Rifle Regiment", text: "Sergeant Yakov Pavlov's platoon held a four-storey apartment block for nearly two months.", at: [44.53, 48.715] },
      { name: "Snipers", unit: "284th Rifle Division", text: "Vasily Zaitsev and the snipers of the 62nd Army became symbols of the defence." }
    ],
    aftermath: "The Soviet winter offensive drove the Germans back from the Caucasus and the Don. The initiative in the east never fully returned to Germany.",
    places: [
      { name: "Stalingrad", at: [44.52, 48.71], key: true },
      { name: "Mamayev Kurgan", at: [44.54, 48.74] },
      { name: "Kalach", at: [43.53, 48.69] },
      { name: "Serafimovich", at: [42.73, 49.58] },
      { name: "Kotelnikovo", at: [43.15, 47.63] }
    ]
  },
  {
    id: "el-alamein",
    name: "Second Battle of El Alamein",
    operation: "Operations Lightfoot and Supercharge",
    theatre: "North Africa and the Mediterranean",
    dates: "23 October – 11 November 1942",
    year: 1942,
    at: [28.955, 30.83],
    region: { lon0: 28.2, lon1: 29.6, lat0: 30.2, lat1: 31.1 },
    result: "allied",
    verdict: "Decisive Allied victory; Axis forces driven out of Egypt for good",
    summary:
      "Behind deep minefields, Rommel's army waited at the narrow gap between the sea and the Qattara Depression. Montgomery opened with a barrage of nearly 900 guns, cleared corridors through the mines and ground the Axis armour down for twelve days before breaking out.",
    forces: [
      {
        name: "Eighth Army: British, Australian, New Zealand, South African, Indian, Greek and Free French troops",
        commanders: ["Bernard Montgomery", "Oliver Leese (XXX Corps)", "Herbert Lumsden (X Corps)", "Brian Horrocks (XIII Corps)"],
        strength: "About 195,000 men and over 1,000 tanks",
        losses: "About 13,500 casualties; about 500 tanks disabled, most repaired",
        armour: ["M4 Sherman", "M3 Grant", "Crusader", "Valentine"],
        aircraft: ["Hawker Hurricane IID", "Curtiss Kittyhawk", "Vickers Wellington"]
      },
      {
        name: "German-Italian Panzer Army Africa",
        commanders: ["Erwin Rommel", "Georg Stumme (died 24 October)", "Wilhelm von Thoma (captured)"],
        strength: "About 116,000 men and 550 tanks",
        losses: "About 30,000 captured and 7,000 killed or wounded; about 500 tanks",
        armour: ["Panzer III", "Panzer IV Ausf. F2", "M13/40"],
        aircraft: ["Messerschmitt Bf 109", "Junkers Ju 87", "Macchi C.202"]
      }
    ],
    phases: [
      {
        date: "23 – 24 October",
        on: "1942-10-23",
        title: "Lightfoot",
        text: "The barrage opens at 21:40. Infantry and engineers clear two corridors through the minefields toward Kidney and Miteiriya ridges; the armour struggles to get through.",
        moves: [
          { side: 0, path: [[28.97, 30.85], [28.86, 30.83]], label: "XXX Corps" },
          { side: 0, path: [[28.92, 30.58], [28.8, 30.52]], label: "XIII Corps feint" }
        ]
      },
      {
        date: "25 October – 1 November",
        on: "1942-10-25",
        title: "The dogfight",
        text: "Montgomery shifts the weight north. Australians push toward the coast; at Outpost Snipe a rifle battalion with anti-tank guns breaks up counter-attacks. Rommel uses up his armour and fuel.",
        moves: [
          { side: 0, path: [[28.87, 30.88], [28.8, 30.92]], label: "9th Australian Division" },
          { side: 1, path: [[28.72, 30.78], [28.83, 30.83]], label: "15th and 21st Panzer" }
        ]
      },
      {
        date: "2 – 4 November",
        on: "1942-11-02",
        title: "Supercharge and break-out",
        text: "A new thrust south of the coast breaks the line at Tel el Aqqaqir. Rommel orders a retreat, briefly countermanded by Hitler, and the Axis army streams west.",
        moves: [
          { side: 0, path: [[28.85, 30.84], [28.72, 30.82], [28.5, 30.9]], label: "Supercharge" },
          { side: 1, path: [[28.65, 30.9], [28.3, 31.0]], label: "Axis retreat" }
        ]
      }
    ],
    logistics: [
      "Axis fuel ran short as tankers were sunk crossing the Mediterranean, including the Proserpina on 26 October.",
      "The Eighth Army was fed by the Western Desert Railway, a water pipeline, and Lend-Lease shipping round the Cape."
    ],
    special: [
      { name: "Operation Bertram", unit: "Camouflage units, Eighth Army", text: "Dummy tanks, a fake water pipeline and hidden supply dumps persuaded Rommel the attack would come later and in the south." },
      { name: "Outpost Snipe", unit: "2nd Battalion, The Rifle Brigade", text: "Nineteen 6-pounder anti-tank guns held a position in the open through 27 October and claimed dozens of tanks." },
      { name: "Raids on the railway", unit: "1st SAS Regiment", text: "SAS jeep patrols cut the coast railway and shot up traffic in the Axis rear.", at: [28.5, 30.98] }
    ],
    aftermath: "Days later Allied armies landed in Morocco and Algeria (Operation Torch). The Axis armies in Africa surrendered in Tunisia in May 1943.",
    places: [
      { name: "El Alamein", at: [28.955, 30.83], key: true },
      { name: "Tel el Eisa", at: [28.8, 30.89] },
      { name: "Kidney Ridge", at: [28.83, 30.835] },
      { name: "Ruweisat Ridge", at: [28.98, 30.72] },
      { name: "Qaret el Himeimat", at: [28.66, 30.43] },
      { name: "El Daba", at: [28.45, 31.02] }
    ],
    campaign: "alamein"
  },
  {
    id: "kursk",
    name: "Kursk",
    operation: "Operation Citadel and the Soviet counter-offensives",
    theatre: "Eastern Front",
    dates: "5 July – 23 August 1943",
    year: 1943,
    at: [36.19, 51.73],
    region: { lon0: 34.6, lon1: 38.4, lat0: 49.75, lat1: 53.2 },
    result: "allied",
    verdict: "Decisive Soviet victory; Germany's last strategic offensive in the east",
    summary:
      "Germany attacked the Kursk salient from north and south with its new Tigers and Panthers. The Red Army, forewarned, had built defences many lines deep. The northern pincer stalled within days; the southern one was stopped around Prokhorovka. The Soviet counter-offensives then took Orel and Kharkov.",
    forces: [
      {
        name: "Soviet Union",
        commanders: ["Georgy Zhukov", "Konstantin Rokossovsky (Central Front)", "Nikolai Vatutin (Voronezh Front)", "Ivan Konev (Steppe Front)", "Pavel Rotmistrov (5th Guards Tank Army)"],
        strength: "About 1.9 million men and 5,000 tanks including reserves",
        losses: "About 177,000 casualties in the defensive battle; far more in the counter-offensives",
        armour: ["T-34", "KV-1", "SU-152", "T-70", "Churchill (Lend-Lease)"],
        aircraft: ["Ilyushin Il-2", "Lavochkin La-5", "Yakovlev Yak-9"]
      },
      {
        name: "Germany",
        commanders: ["Erich von Manstein (Army Group South)", "Günther von Kluge (Army Group Centre)", "Walter Model (9th Army)", "Hermann Hoth (4th Panzer Army)", "Paul Hausser (II SS Panzer Corps)"],
        strength: "About 780,000 men and 2,900 tanks and assault guns",
        losses: "About 54,000 casualties in Citadel; several hundred tanks written off",
        armour: ["Tiger I", "Panther Ausf. D", "Elefant", "Panzer IV", "StuG III"],
        aircraft: ["Junkers Ju 87G", "Focke-Wulf Fw 190", "Henschel Hs 129"]
      }
    ],
    phases: [
      {
        date: "5 – 11 July",
        on: "1943-07-05",
        title: "Citadel",
        text: "Model's 9th Army attacks from the north toward Ponyri and Olkhovatka and gains a few miles. In the south Hoth's panzers break deeper, toward Oboyan and Prokhorovka.",
        moves: [
          { side: 1, path: [[36.35, 52.6], [36.3, 52.25]], label: "9th Army" },
          { side: 1, path: [[36.59, 50.6], [36.45, 50.9], [36.6, 51.0]], label: "4th Panzer Army" }
        ]
      },
      {
        date: "12 July",
        on: "1943-07-12",
        title: "Prokhorovka",
        text: "The 5th Guards Tank Army counter-attacks the II SS Panzer Corps head-on. Soviet tank losses are heavy, but the German advance is stopped. The same day Operation Kutuzov strikes the Orel salient.",
        moves: [
          { side: 0, path: [[36.95, 51.1], [36.73, 51.04]], label: "5th Guards Tank Army" },
          { side: 0, path: [[36.9, 53.15], [36.3, 53.0]], label: "Operation Kutuzov" }
        ]
      },
      {
        date: "13 July – 23 August",
        on: "1943-07-13",
        title: "Counter-offensives",
        text: "Hitler calls off Citadel after the Allied landing in Sicily. Orel falls on 5 August; Operation Rumyantsev takes Belgorod the same day and Kharkov on 23 August.",
        moves: [{ side: 0, path: [[36.6, 51.0], [36.55, 50.6], [36.25, 50.05]], label: "Operation Rumyantsev" }]
      }
    ],
    logistics: [
      "Soviet engineers laid nearly a million mines across the salient's defence belts.",
      "Lend-Lease trucks, Studebakers above all, moved the reserves that the counter-offensives needed."
    ],
    special: [{ name: "The Rail War", unit: "Soviet partisans", text: "From 3 August partisans set off tens of thousands of charges on the railways behind Army Group Centre." }],
    aftermath: "The Red Army went on to the Dnieper and Kiev by November. Germany never again mounted a strategic offensive in the east.",
    places: [
      { name: "Kursk", at: [36.19, 51.73], key: true },
      { name: "Prokhorovka", at: [36.73, 51.04] },
      { name: "Oboyan", at: [36.32, 51.21] },
      { name: "Ponyri", at: [36.3, 52.3] },
      { name: "Belgorod", at: [36.59, 50.6] },
      { name: "Orel", at: [36.07, 52.97] },
      { name: "Kharkov", at: [36.23, 49.99] }
    ],
    campaign: "kursk"
  },
  {
    id: "sicily",
    name: "Sicily",
    operation: "Operation Husky",
    theatre: "North Africa and the Mediterranean",
    dates: "9 July – 17 August 1943",
    year: 1943,
    at: [14.5, 37.4],
    region: { lon0: 12.2, lon1: 16.0, lat0: 36.5, lat1: 38.5 },
    result: "allied",
    verdict: "Allied victory; Mussolini fell, though most German troops escaped to Italy",
    summary:
      "The largest amphibious landing of its time put the US Seventh and British Eighth Armies ashore on Sicily's south-east coast. Patton swept west to Palermo and Montgomery pushed up the east coast past Etna. Germany held a final line long enough to ferry its divisions across the Strait of Messina.",
    forces: [
      {
        name: "Allies: United States, Britain, Canada",
        commanders: ["Dwight D. Eisenhower", "Harold Alexander", "George S. Patton (Seventh Army)", "Bernard Montgomery (Eighth Army)"],
        strength: "About 160,000 men landed in the first days; some 2,600 ships and landing craft",
        losses: "About 22,000 casualties",
        armour: ["M4 Sherman", "M5 Stuart", "Sherman III (British)"],
        aircraft: ["Supermarine Spitfire", "Lockheed P-38", "Douglas C-47"]
      },
      {
        name: "Italy and Germany",
        commanders: ["Alfredo Guzzoni", "Albert Kesselring", "Hans-Valentin Hube"],
        strength: "About 200,000 Italian and 60,000 German troops",
        losses: "About 29,000 killed or wounded and 140,000 captured, most of them Italian",
        armour: ["Tiger I", "Panzer IV", "Renault R35 (Italian)"],
        aircraft: ["Messerschmitt Bf 109", "Focke-Wulf Fw 190", "Macchi C.202"]
      }
    ],
    phases: [
      {
        date: "10 – 12 July",
        title: "Landings",
        text: "Americans land at Licata, Gela and Scoglitti, the British around Pachino and south of Syracuse. At Gela the Hermann Göring Division's counter-attack is broken up by naval gunfire.",
        moves: [
          { side: 0, path: [[14.25, 36.85], [14.25, 37.07]], label: "Seventh Army" },
          { side: 0, path: [[15.2, 36.6], [15.1, 36.8], [15.29, 37.08]], label: "Eighth Army" },
          { side: 1, path: [[14.4, 37.25], [14.27, 37.1]], label: "Hermann Göring Division" }
        ]
      },
      {
        date: "13 July – 6 August",
        title: "Palermo and Etna",
        text: "Patton drives across the island to Palermo (22 July). The Eighth Army is held on the Catania plain below Etna. Mussolini is deposed on 25 July.",
        moves: [
          { side: 0, path: [[14.1, 37.2], [13.7, 37.7], [13.36, 38.12]], label: "To Palermo" },
          { side: 0, path: [[15.15, 37.25], [15.06, 37.45]], label: "Catania plain" }
        ]
      },
      {
        date: "7 – 17 August",
        title: "Race for Messina",
        text: "The Axis forces fall back to the north-east corner and cross to the mainland. US troops enter Messina on 17 August, hours ahead of the British.",
        moves: [
          { side: 0, path: [[14.0, 38.05], [14.8, 38.1], [15.55, 38.19]], label: "Seventh Army" },
          { side: 1, path: [[15.5, 38.2], [15.65, 38.25]], label: "Evacuation" }
        ]
      }
    ],
    logistics: [
      "Operation Lehrgang carried about 100,000 German and Italian troops and nearly 10,000 vehicles across the Strait of Messina.",
      "DUKW amphibious trucks were used in numbers for the first time, carrying supplies straight from ships to dumps inland."
    ],
    special: [
      { name: "Operation Mincemeat", unit: "British naval intelligence", text: "A corpse carrying false plans was floated ashore in Spain, persuading Germany the Allies would land in Greece and Sardinia." },
      { name: "Operation Ladbroke", unit: "1st Airlanding Brigade", text: "A night glider landing to seize the Ponte Grande bridge near Syracuse. Many gliders came down in the sea, but a small party held the bridge." },
      { name: "Primosole Bridge", unit: "1st Parachute Brigade", text: "Paratroops seized the bridge south of Catania and fought German paratroops for it over three days.", at: [15.06, 37.4] }
    ],
    aftermath: "Italy surrendered on 8 September as the Allies landed on the mainland at Salerno; Germany occupied the country and fought on.",
    places: [
      { name: "Gela", at: [14.25, 37.07], key: true },
      { name: "Licata", at: [13.94, 37.1] },
      { name: "Syracuse", at: [15.29, 37.08] },
      { name: "Catania", at: [15.09, 37.5] },
      { name: "Palermo", at: [13.36, 38.12] },
      { name: "Messina", at: [15.55, 38.19] }
    ]
  },
  {
    id: "normandy",
    name: "Normandy",
    operation: "Operation Overlord",
    theatre: "Western Europe",
    dates: "6 June – 30 August 1944",
    year: 1944,
    at: [-0.86, 49.37],
    region: { lon0: -2.0, lon1: 0.6, lat0: 48.55, lat1: 49.8 },
    result: "allied",
    verdict: "Decisive Allied victory; the liberation of France",
    summary:
      "On D-Day five divisions landed on five beaches while three airborne divisions held the flanks. Weeks of hard fighting in the bocage and around Caen followed, until Operation Cobra broke the German line in late July. Much of two German armies was trapped in the Falaise pocket, and Paris was free by 25 August.",
    forces: [
      {
        name: "Allies: United States, Britain, Canada, Free France, Poland and others",
        commanders: ["Dwight D. Eisenhower", "Bernard Montgomery (21st Army Group)", "Omar Bradley (First Army)", "Miles Dempsey (Second Army)"],
        strength: "156,000 landed on D-Day; over 2 million men in France by the end of August",
        losses: "About 226,000 casualties",
        armour: ["M4 Sherman", "Sherman Firefly", "Cromwell", "Churchill AVRE", "M10"],
        aircraft: ["Republic P-47 Thunderbolt", "Hawker Typhoon", "Supermarine Spitfire", "Martin B-26 Marauder", "Douglas C-47"],
        ships: ["USS Texas", "HMS Warspite", "HMS Belfast", "About 7,000 vessels in all"]
      },
      {
        name: "Germany",
        commanders: ["Erwin Rommel (Army Group B)", "Gerd von Rundstedt, then Günther von Kluge", "Friedrich Dollmann (7th Army)"],
        strength: "About 380,000 men in Normandy by the end of June",
        losses: "About 400,000 killed, wounded or captured",
        armour: ["Panzer IV", "Panther", "Tiger I", "StuG III"],
        aircraft: ["Focke-Wulf Fw 190", "Messerschmitt Bf 109"],
        ships: ["S-boats", "Torpedo boats", "U-boats"]
      }
    ],
    phases: [
      {
        date: "6 June",
        on: "1944-06-06",
        title: "D-Day",
        text: "Airborne troops land on the flanks in the night. At dawn the assault waves hit Utah, Omaha, Gold, Juno and Sword. Omaha is nearly lost; elsewhere the troops get several miles inland.",
        moves: [
          { side: 0, path: [[-1.15, 49.55], [-1.18, 49.415]], label: "Utah" },
          { side: 0, path: [[-0.86, 49.5], [-0.86, 49.37]], label: "Omaha" },
          { side: 0, path: [[-0.45, 49.48], [-0.45, 49.34]], label: "Gold, Juno, Sword" }
        ]
      },
      {
        date: "7 June – 24 July",
        on: "1944-06-07",
        title: "Bocage and Caen",
        text: "Cherbourg falls on 27 June. Around Caen, British and Canadian attacks (Epsom, Charnwood, Goodwood) draw in most of the German armour.",
        moves: [
          { side: 0, path: [[-1.3, 49.4], [-1.5, 49.55], [-1.62, 49.64]], label: "To Cherbourg" },
          { side: 0, path: [[-0.5, 49.25], [-0.37, 49.18]], label: "Caen" }
        ]
      },
      {
        date: "25 July – 21 August",
        on: "1944-07-25",
        title: "Cobra and Falaise",
        text: "Behind a carpet of bombs west of Saint-Lô, the Americans break through and race south past Avranches. Hitler's counter-attack at Mortain fails, and the pocket at Falaise closes at Chambois.",
        moves: [
          { side: 0, path: [[-1.1, 49.1], [-1.36, 48.7], [-0.9, 48.6], [0.1, 48.75]], label: "Cobra" },
          { side: 0, path: [[-0.35, 49.1], [-0.2, 48.9], [0.1, 48.8]], label: "Canadians and Poles" },
          { side: 1, path: [[-0.7, 48.75], [-0.94, 48.65]], label: "Mortain" }
        ]
      }
    ],
    logistics: [
      "Two Mulberry artificial harbours were towed across; the American one off Omaha was wrecked by the storm of 19–22 June, the British one at Arromanches served for months.",
      "Allied air forces bombed bridges and rail yards for weeks beforehand, and the Resistance cut lines on D-Day, slowing every German reinforcement."
    ],
    special: [
      { name: "Pegasus Bridge", unit: "D Company, 2nd Oxford and Bucks Light Infantry", text: "Glider-borne troops took the Caen Canal and Orne bridges intact in minutes after midnight.", at: [-0.274, 49.242] },
      { name: "Pointe du Hoc", unit: "2nd Ranger Battalion", text: "Rangers climbed the cliffs under fire, found the guns moved inland and destroyed them.", at: [-0.989, 49.396] },
      { name: "Operation Fortitude", unit: "Allied deception staff", text: "A phantom army in Kent kept the German 15th Army waiting at Calais for weeks." }
    ],
    aftermath: "Paris was liberated on 25 August. By September the Allies were at the German frontier.",
    places: [
      { name: "Omaha Beach", at: [-0.86, 49.37], key: true },
      { name: "Cherbourg", at: [-1.62, 49.64] },
      { name: "Caen", at: [-0.37, 49.18] },
      { name: "Saint-Lô", at: [-1.09, 49.12] },
      { name: "Avranches", at: [-1.36, 48.68] },
      { name: "Falaise", at: [-0.2, 48.9] },
      { name: "Chambois", at: [0.1, 48.8] }
    ],
    campaign: "normandy"
  },
  {
    id: "bagration",
    name: "Operation Bagration",
    operation: "Operation Bagration",
    theatre: "Eastern Front",
    dates: "22 June – 19 August 1944",
    year: 1944,
    at: [27.56, 53.9],
    region: { lon0: 20.5, lon1: 32.5, lat0: 51.6, lat1: 56.4 },
    result: "allied",
    verdict: "Decisive Soviet victory: Army Group Centre destroyed",
    summary:
      "Three years to the day after the German invasion, four Soviet fronts struck Army Group Centre in Belorussia. Hitler's orders to hold fortified towns let the Red Army encircle them one by one; Minsk fell within twelve days and the advance reached the Vistula.",
    forces: [
      {
        name: "Soviet Union",
        commanders: ["Georgy Zhukov", "Aleksandr Vasilevsky", "Konstantin Rokossovsky", "Ivan Chernyakhovsky", "Ivan Bagramyan"],
        strength: "About 1.7 million men with several thousand tanks and over 5,000 aircraft",
        losses: "About 180,000 killed and missing, and about 590,000 wounded",
        armour: ["T-34-85", "IS-2", "SU-85", "ISU-152"],
        aircraft: ["Ilyushin Il-2", "Yakovlev Yak-3", "Petlyakov Pe-2"]
      },
      {
        name: "Germany",
        commanders: ["Ernst Busch, then Walter Model (Army Group Centre)"],
        strength: "About 850,000 men",
        losses: "About 400,000 killed, wounded or captured; some 28 divisions destroyed",
        armour: ["Panzer IV", "StuG III", "Tiger I"],
        aircraft: ["Focke-Wulf Fw 190", "Junkers Ju 87"]
      }
    ],
    phases: [
      {
        date: "22 – 28 June",
        title: "The breakthrough",
        text: "The fortified towns of Vitebsk and Bobruisk are encircled; Orsha and Mogilev fall.",
        moves: [
          { side: 0, path: [[31.0, 55.6], [30.2, 55.19]], label: "1st Baltic Front" },
          { side: 0, path: [[31.3, 54.6], [30.42, 54.51]], label: "3rd Belorussian Front" },
          { side: 0, path: [[30.3, 52.6], [29.22, 53.14]], label: "1st Belorussian Front" }
        ]
      },
      {
        date: "3 July",
        title: "Minsk",
        text: "Tank armies meet at Minsk, trapping about 100,000 German soldiers east of the city.",
        moves: [
          { side: 0, path: [[30.0, 54.5], [28.4, 54.1], [27.56, 53.9]], label: "5th Guards Tank Army" },
          { side: 0, path: [[29.2, 53.2], [28.2, 53.6], [27.56, 53.9]], label: "From Bobruisk" }
        ]
      },
      {
        date: "July – August",
        title: "To the Vistula",
        text: "Vilnius falls on 13 July. In Moscow 57,000 prisoners are marched through the streets on 17 July. By August the Red Army stands on the Vistula opposite Warsaw.",
        moves: [
          { side: 0, path: [[27.56, 53.9], [25.28, 54.69]], label: "To Vilnius" },
          { side: 0, path: [[27.0, 53.3], [23.7, 52.1], [21.4, 52.2]], label: "To the Vistula" }
        ]
      }
    ],
    logistics: [
      "Soviet engineers built roads and corduroy tracks through the Pripet marshes the Germans thought impassable.",
      "Lend-Lease trucks kept the tank armies moving hundreds of kilometres in weeks."
    ],
    special: [
      { name: "Partisan rail attacks", unit: "Belorussian partisans", text: "On the nights before the offensive partisans set off thousands of charges on the railways behind Army Group Centre." },
      { name: "Maskirovka", unit: "Soviet deception planners", text: "Visible preparations in Ukraine convinced German intelligence the blow would fall in the south." }
    ],
    aftermath: "Germany lost more men in Belorussia than at Stalingrad. The Red Army stood on the borders of East Prussia and at the gates of Warsaw.",
    places: [
      { name: "Minsk", at: [27.56, 53.9], key: true },
      { name: "Vitebsk", at: [30.2, 55.19] },
      { name: "Orsha", at: [30.42, 54.51] },
      { name: "Mogilev", at: [30.33, 53.9] },
      { name: "Bobruisk", at: [29.22, 53.14] },
      { name: "Vilnius", at: [25.28, 54.69] },
      { name: "Brest", at: [23.7, 52.1] }
    ]
  },
  {
    id: "market-garden",
    name: "Market Garden",
    operation: "Operation Market Garden",
    theatre: "Western Europe",
    dates: "17 – 25 September 1944",
    year: 1944,
    at: [5.91, 51.98],
    region: { lon0: 4.9, lon1: 6.4, lat0: 51.15, lat1: 52.15 },
    result: "axis",
    verdict: "German victory; the bridge at Arnhem was not held",
    summary:
      "Airborne divisions were to seize the bridges on a single road through Holland while XXX Corps drove north over them to the Rhine at Arnhem. The Americans took their bridges, but the corridor was narrow, the Nijmegen bridge fell late, and two SS panzer divisions refitting near Arnhem trapped the British 1st Airborne.",
    forces: [
      {
        name: "Allies: Britain, United States, Poland",
        commanders: ["Bernard Montgomery", "Brian Horrocks (XXX Corps)", "Frederick Browning", "Roy Urquhart (1st Airborne)", "James Gavin (82nd)", "Maxwell Taylor (101st)", "Stanisław Sosabowski"],
        strength: "About 35,000 airborne troops plus XXX Corps",
        losses: "About 15,000 to 17,000 casualties",
        armour: ["Sherman Firefly", "M4 Sherman", "Cromwell"],
        aircraft: ["Douglas C-47", "Airspeed Horsa (glider)", "Waco CG-4A (glider)", "Hawker Typhoon"]
      },
      {
        name: "Germany",
        commanders: ["Walter Model", "Kurt Student", "Wilhelm Bittrich (II SS Panzer Corps)"],
        strength: "Scattered units at first, quickly reinforced",
        losses: "Estimates run from about 3,300 to 8,000",
        armour: ["Panzer IV", "StuG III", "Tiger I"],
        aircraft: ["Messerschmitt Bf 109", "Focke-Wulf Fw 190"]
      }
    ],
    phases: [
      {
        date: "17 September",
        title: "The drops",
        text: "The largest airborne landing yet: the 101st near Eindhoven, the 82nd at Grave and Nijmegen, the British 1st Airborne eight miles from Arnhem bridge. XXX Corps attacks from the Meuse–Escaut canal.",
        moves: [
          { side: 0, path: [[5.42, 51.22], [5.48, 51.44]], label: "XXX Corps" },
          { side: 0, path: [[4.95, 51.95], [5.83, 51.99]], label: "1st Airborne" }
        ]
      },
      {
        date: "18 – 21 September",
        title: "Arnhem bridge",
        text: "Only Lt Col John Frost's battalion reaches the bridge, and holds its north end for four days. The 82nd crosses the Waal in assault boats on the 20th to take the Nijmegen bridge.",
        moves: [
          { side: 0, path: [[5.48, 51.44], [5.55, 51.62], [5.74, 51.76], [5.86, 51.84]], label: "Hell's Highway" },
          { side: 1, path: [[6.1, 52.08], [5.93, 51.99]], label: "9th SS Panzer" }
        ]
      },
      {
        date: "22 – 25 September",
        title: "Oosterbeek and withdrawal",
        text: "The rest of 1st Airborne is pressed into a pocket at Oosterbeek. On the night of the 25th about 2,400 men are ferried back across the Rhine.",
        moves: [{ side: 0, path: [[5.83, 51.99], [5.83, 51.96]], label: "Operation Berlin" }]
      }
    ],
    logistics: [
      "Everything moved on one road; when it was cut, the whole corridor stopped.",
      "Most supply drops to the British at Arnhem fell into German-held ground."
    ],
    special: [{ name: "Arnhem bridge", unit: "2nd Parachute Battalion", text: "Frost's men held the north end of the road bridge against armour and artillery until their ammunition ran out.", at: [5.91, 51.98] }],
    aftermath: "The Allies held a salient up to Nijmegen; the Rhine was not crossed in force until March 1945. The Netherlands north of the rivers endured the Hunger Winter.",
    places: [
      { name: "Arnhem", at: [5.91, 51.98], key: true },
      { name: "Oosterbeek", at: [5.83, 51.99] },
      { name: "Nijmegen", at: [5.86, 51.84] },
      { name: "Grave", at: [5.74, 51.76] },
      { name: "Veghel", at: [5.55, 51.62] },
      { name: "Eindhoven", at: [5.48, 51.44] }
    ]
  },
  {
    id: "ardennes",
    name: "Battle of the Bulge",
    operation: "Unternehmen Wacht am Rhein",
    theatre: "Western Europe",
    dates: "16 December 1944 – 25 January 1945",
    year: 1944,
    at: [5.716, 50.0],
    region: { lon0: 4.6, lon1: 6.8, lat0: 49.6, lat1: 50.75 },
    result: "allied",
    verdict: "Allied victory; Germany's last major offensive in the west failed",
    summary:
      "In fog and snow, three German armies broke through the thinly held Ardennes toward the Meuse and Antwerp. Stubborn defence at St. Vith, Elsenborn and Bastogne slowed them, the skies cleared, and Patton's Third Army turned north to relieve Bastogne.",
    forces: [
      {
        name: "United States and Britain",
        commanders: ["Dwight D. Eisenhower", "Omar Bradley", "Bernard Montgomery", "George S. Patton", "Anthony McAuliffe (Bastogne)"],
        strength: "About 80,000 men at first; over 600,000 by the end",
        losses: "About 89,000 US casualties, including 19,000 killed",
        armour: ["M4 Sherman", "M4A3 (76) Sherman", "M36 Jackson", "M18 Hellcat"],
        aircraft: ["Republic P-47 Thunderbolt", "Douglas C-47"]
      },
      {
        name: "Germany",
        commanders: ["Walter Model", "Gerd von Rundstedt", "Sepp Dietrich (6th Panzer Army)", "Hasso von Manteuffel (5th Panzer Army)"],
        strength: "About 200,000 men at first, rising to about 450,000",
        losses: "About 67,000 to 100,000",
        armour: ["Panther", "Tiger II", "Panzer IV", "Jagdpanzer IV"],
        aircraft: ["Messerschmitt Bf 109", "Focke-Wulf Fw 190"]
      }
    ],
    phases: [
      {
        date: "16 – 19 December",
        on: "1944-12-16",
        title: "The breakthrough",
        text: "The attack falls on four US divisions. Kampfgruppe Peiper races for the Meuse bridges; the 99th and 2nd Divisions hold the Elsenborn ridge.",
        moves: [
          { side: 1, path: [[6.38, 50.38], [6.03, 50.425], [5.93, 50.39]], label: "Kampfgruppe Peiper" },
          { side: 1, path: [[6.3, 50.1], [6.03, 50.055], [5.79, 50.13]], label: "5th Panzer Army" }
        ]
      },
      {
        date: "20 – 26 December",
        on: "1944-12-20",
        title: "Bastogne",
        text: "Bastogne is surrounded. Asked to surrender, McAuliffe answers \"Nuts!\". German spearheads come within sight of the Meuse near Dinant on the 24th; the 4th Armored Division breaks through to Bastogne on the 26th.",
        moves: [
          { side: 1, path: [[5.79, 50.13], [5.34, 50.23], [5.0, 50.25]], label: "2nd Panzer Division" },
          { side: 0, path: [[5.8, 49.65], [5.72, 49.85], [5.716, 50.0]], label: "4th Armored Division" }
        ]
      },
      {
        date: "January",
        on: "1945-01-03",
        title: "Reducing the Bulge",
        text: "First and Third Armies attack from north and south and meet at Houffalize on 16 January. By 25 January the line is back where it started.",
        moves: [
          { side: 0, path: [[5.7, 50.4], [5.79, 50.13]], label: "First Army" },
          { side: 0, path: [[5.72, 50.0], [5.79, 50.13]], label: "Third Army" }
        ]
      }
    ],
    logistics: [
      "The offensive depended on capturing Allied fuel; the great dumps near Stavelot and Spa were never taken, and German tanks were abandoned dry.",
      "When the weather cleared on 23 December, C-47s dropped supplies into Bastogne and fighter-bombers hit the German columns."
    ],
    special: [
      { name: "Operation Greif", unit: "Panzer Brigade 150", text: "Otto Skorzeny's English-speaking commandos in captured US jeeps and uniforms spread confusion behind the lines." },
      { name: "Operation Stösser", unit: "Fallschirmjäger under Friedrich von der Heydte", text: "A night parachute drop to hold road junctions near Malmedy; scattered by wind, it achieved little." }
    ],
    aftermath: "Germany's reserves in the west were spent. The Allies crossed the Rhine in March 1945.",
    places: [
      { name: "Bastogne", at: [5.716, 50.0], key: true },
      { name: "St. Vith", at: [6.12, 50.28] },
      { name: "Malmedy", at: [6.03, 50.425] },
      { name: "Houffalize", at: [5.79, 50.13] },
      { name: "Dinant", at: [4.91, 50.26] },
      { name: "Clervaux", at: [6.03, 50.055] }
    ],
    campaign: "ardennes"
  },
  {
    id: "iwo-jima",
    name: "Iwo Jima",
    operation: "Operation Detachment",
    theatre: "Pacific",
    dates: "19 February – 26 March 1945",
    year: 1945,
    at: [141.32, 24.78],
    region: { lon0: 141.262, lon1: 141.37, lat0: 24.735, lat1: 24.81 },
    result: "allied",
    verdict: "US victory at one of the highest prices of the Pacific war",
    summary:
      "Three Marine divisions landed on an island of volcanic ash eight kilometres long. General Kuribayashi had dug his garrison into tunnels and bunkers and forbidden wasteful charges, so every ridge had to be taken at close quarters. Almost all of the 21,000 defenders died.",
    forces: [
      {
        name: "United States",
        commanders: ["Holland Smith", "Harry Schmidt (V Amphibious Corps)", "Raymond Spruance", "Richmond Kelly Turner"],
        strength: "About 70,000 Marines",
        losses: "6,821 killed and about 19,000 wounded",
        armour: ["M4A3 Sherman", "M4A3 flame tank", "LVT(A)"],
        aircraft: ["Grumman F6F Hellcat", "North American P-51 Mustang"],
        ships: ["USS Tennessee", "USS Idaho", "USS Nevada"]
      },
      {
        name: "Japan",
        commanders: ["Tadamichi Kuribayashi", "Takeichi Nishi (26th Tank Regiment)"],
        strength: "About 21,000",
        losses: "About 18,000 killed; 216 taken prisoner during the battle",
        armour: ["Type 97 Chi-Ha", "Type 95 Ha-Go"],
        aircraft: []
      }
    ],
    phases: [
      {
        date: "19 February",
        on: "1945-02-19",
        title: "The landing",
        text: "Marines of the 4th and 5th Divisions land on the south-east beaches. The defenders hold fire until the beaches are crowded.",
        moves: [{ side: 0, path: [[141.33, 24.745], [141.31, 24.758]], label: "4th and 5th Marine Divisions" }]
      },
      {
        date: "23 February",
        on: "1945-02-23",
        title: "Suribachi",
        text: "The 28th Marines reach the summit of Mount Suribachi. The second, larger flag raised there is photographed by Joe Rosenthal.",
        moves: [{ side: 0, path: [[141.298, 24.756], [141.289, 24.751]], label: "28th Marines" }]
      },
      {
        date: "24 February – 26 March",
        on: "1945-02-24",
        title: "The northern plateau",
        text: "Hill 382, the Amphitheater and Turkey Knob, the Meat Grinder, cost thousands of casualties. The last Japanese attack comes near the western beaches on 26 March.",
        moves: [
          { side: 0, path: [[141.315, 24.775], [141.33, 24.795]], label: "3rd and 4th Marine Divisions" },
          { side: 0, path: [[141.3, 24.775], [141.29, 24.8]], label: "5th Marine Division" }
        ]
      }
    ],
    logistics: [
      "Bomb-damaged B-29s were landing on the island's airfields before the fighting ended; some 2,200 made emergency landings there before the war's end.",
      "DUKWs and LVTs carried supplies over beaches of soft ash where wheeled vehicles bogged down."
    ],
    special: [{ name: "Navajo code talkers", unit: "5th Marine Division", text: "Six code-talker networks sent and received hundreds of messages in the first days without an error." }],
    aftermath: "Iwo Jima's airfields served the B-29 campaign against Japan; Okinawa was invaded a week later.",
    places: [
      { name: "Mount Suribachi", at: [141.2885, 24.7505], key: true },
      { name: "Airfield No. 1", at: [141.305, 24.765] },
      { name: "Airfield No. 2", at: [141.322, 24.783] },
      { name: "Hill 382", at: [141.338, 24.791] },
      { name: "Kitano Point", at: [141.333, 24.806] }
    ],
    campaign: "iwojima"
  },
  {
    id: "okinawa",
    name: "Okinawa",
    operation: "Operation Iceberg",
    theatre: "Pacific",
    dates: "1 April – 22 June 1945",
    year: 1945,
    at: [127.75, 26.3],
    region: { lon0: 127.55, lon1: 128.35, lat0: 26.05, lat1: 26.9 },
    result: "allied",
    verdict: "US victory; the last and largest amphibious battle of the Pacific war",
    summary:
      "US Army and Marine divisions landed unopposed at Hagushi and cut the island in two. The Japanese 32nd Army waited in the south behind the Shuri line, while kamikazes struck the fleet offshore for weeks. Shuri fell at the end of May and resistance ended in June, at a terrible cost to Okinawa's people.",
    forces: [
      {
        name: "United States and the British Pacific Fleet",
        commanders: ["Simon Bolivar Buckner Jr. (killed 18 June)", "Roy Geiger", "Raymond Spruance"],
        strength: "About 180,000 troops in the assault; over 1,300 ships",
        losses: "About 12,500 killed and missing and 38,000 wounded; 36 ships sunk",
        armour: ["M4 Sherman", "M4A3 flame tank", "LVT(A)"],
        aircraft: ["Vought F4U Corsair", "Grumman F6F Hellcat"],
        ships: ["Task Force 58", "British Pacific Fleet carriers"]
      },
      {
        name: "Japan",
        commanders: ["Mitsuru Ushijima", "Isamu Chō", "Hiromichi Yahara"],
        strength: "About 100,000 including Okinawan conscripts",
        losses: "About 77,000 to 110,000 killed; about 7,400 captured",
        armour: ["Type 97 Chi-Ha"],
        aircraft: ["Mitsubishi A6M Zero (kamikaze)", "Yokosuka MXY-7 Ohka"],
        ships: ["Yamato"]
      }
    ],
    phases: [
      {
        date: "1 – 7 April",
        title: "Landing and Ten-Go",
        text: "Four divisions land at Hagushi and take the Yontan and Kadena airfields on the first day. The battleship Yamato sails on a one-way mission and is sunk by carrier aircraft on 7 April.",
        moves: [
          { side: 0, path: [[127.62, 26.38], [127.74, 26.37], [127.85, 26.35]], label: "Hagushi landing" },
          { side: 0, path: [[127.8, 26.45], [127.95, 26.62]], label: "6th Marine Division" }
        ]
      },
      {
        date: "19 April – 31 May",
        title: "The Shuri line",
        text: "Kakazu Ridge, Sugar Loaf Hill and Conical Hill are taken at great cost. Shuri Castle falls on 29 May.",
        moves: [
          { side: 0, path: [[127.76, 26.3], [127.72, 26.22]], label: "XXIV Corps" },
          { side: 0, path: [[127.7, 26.27], [127.68, 26.22]], label: "III Amphibious Corps" }
        ]
      },
      {
        date: "June",
        title: "The south",
        text: "The 32nd Army withdraws to the southern tip. Organised resistance ends on 22 June.",
        moves: [{ side: 1, path: [[127.72, 26.2], [127.72, 26.1]], label: "Withdrawal south" }]
      }
    ],
    logistics: [
      "Kamikaze attacks sank or damaged hundreds of ships of the supply and picket lines offshore.",
      "Okinawa was to be the main base for the invasion of Japan; harbours and airfields were built even as the fighting went on."
    ],
    special: [{ name: "Operation Ten-Go", unit: "Second Fleet, Imperial Japanese Navy", text: "Yamato, a cruiser and eight destroyers sailed with fuel for a one-way voyage. Yamato was sunk by about 380 carrier aircraft." }],
    aftermath: "Between about 40,000 and 150,000 Okinawan civilians died. The losses weighed on the decision to use the atomic bomb rather than invade Japan.",
    places: [
      { name: "Shuri", at: [127.72, 26.22], key: true },
      { name: "Naha", at: [127.68, 26.21] },
      { name: "Hagushi beaches", at: [127.74, 26.37] },
      { name: "Kadena", at: [127.77, 26.35] },
      { name: "Motobu Peninsula", at: [127.9, 26.66] }
    ]
  },
  {
    id: "berlin",
    name: "Berlin",
    operation: "Berlin Strategic Offensive",
    theatre: "Eastern Front",
    dates: "16 April – 2 May 1945",
    year: 1945,
    at: [13.4, 52.52],
    region: { lon0: 12.3, lon1: 15.0, lat0: 51.4, lat1: 53.0 },
    result: "allied",
    verdict: "Decisive Soviet victory; the fall of the Third Reich",
    summary:
      "Three Soviet fronts attacked across the Oder and Neisse. Zhukov's frontal assault on the Seelow Heights cost days and many lives, while Konev's tanks swung round from the south. Berlin was surrounded on 25 April; Hitler killed himself on the 30th and the garrison surrendered on 2 May.",
    forces: [
      {
        name: "Soviet Union and Poland",
        commanders: ["Georgy Zhukov (1st Belorussian Front)", "Ivan Konev (1st Ukrainian Front)", "Konstantin Rokossovsky (2nd Belorussian Front)", "Vasily Chuikov"],
        strength: "About 2.5 million men, over 6,000 tanks and 41,000 guns and mortars",
        losses: "About 81,000 killed or missing and 280,000 wounded",
        armour: ["IS-2", "T-34-85", "ISU-152"],
        aircraft: ["Ilyushin Il-2", "Yakovlev Yak-3", "Lavochkin La-7"]
      },
      {
        name: "Germany",
        commanders: ["Gotthard Heinrici (Army Group Vistula)", "Theodor Busse (9th Army)", "Helmuth Weidling (Berlin)"],
        strength: "About 750,000 men, many of them Volkssturm and Hitler Youth",
        losses: "About 92,000 to 100,000 killed and some 480,000 captured",
        armour: ["Tiger II", "Panther", "Jagdpanzer IV"],
        aircraft: ["Focke-Wulf Fw 190", "Messerschmitt Me 262"]
      }
    ],
    phases: [
      {
        date: "16 – 19 April",
        title: "Seelow Heights and the Neisse",
        text: "Zhukov's searchlight attack stalls below the Seelow Heights. Konev's front crosses the Neisse and breaks through faster.",
        moves: [
          { side: 0, path: [[14.65, 52.57], [14.38, 52.53]], label: "1st Belorussian Front" },
          { side: 0, path: [[14.7, 51.7], [14.2, 51.85]], label: "1st Ukrainian Front" }
        ]
      },
      {
        date: "20 – 25 April",
        title: "Encirclement",
        text: "Soviet artillery reaches Berlin on the 20th. The two fronts meet west of the city on the 25th; the same day Soviet and US troops meet on the Elbe at Torgau. The 9th Army is trapped at Halbe.",
        moves: [
          { side: 0, path: [[14.38, 52.53], [13.8, 52.65], [13.1, 52.55]], label: "North of Berlin" },
          { side: 0, path: [[14.2, 51.85], [13.6, 52.15], [13.1, 52.4]], label: "South of Berlin" }
        ]
      },
      {
        date: "26 April – 2 May",
        title: "The city",
        text: "Street fighting closes on the government quarter. The Reichstag is stormed on 30 April, the day Hitler dies. Weidling surrenders the city on 2 May.",
        moves: [{ side: 0, path: [[13.6, 52.48], [13.38, 52.52]], label: "To the Reichstag" }]
      }
    ],
    logistics: [
      "The Soviet fronts massed more than 40,000 guns and mortars, several for every metre of the main breakthrough sectors.",
      "German defenders were short of everything; Panzerfausts handed to boys and old men were the commonest anti-tank weapon."
    ],
    special: [],
    aftermath: "Germany surrendered unconditionally on 7–8 May 1945. The war in Europe was over.",
    places: [
      { name: "Berlin", at: [13.4, 52.52], key: true },
      { name: "Seelow", at: [14.38, 52.53] },
      { name: "Küstrin", at: [14.65, 52.57] },
      { name: "Halbe", at: [13.7, 52.11] },
      { name: "Torgau", at: [13.0, 51.56] },
      { name: "Potsdam", at: [13.06, 52.4] }
    ]
  }
];

export const RESULT_LABEL = { allied: "Allied victory", axis: "Axis victory" } as const;

export const battleById = (id: string) => BATTLES.find((b) => b.id === id);
