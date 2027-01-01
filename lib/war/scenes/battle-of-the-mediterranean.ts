/*
  The Battle of the Mediterranean, 10 June 1940 – 2 May 1945 (spec §11,
  "Naval"; plan Task 8k): the fleet actions with Italy, Mers-el-Kébir, the
  Malta convoys, the supply war with Rommel, the landings, the surrender of
  the Italian fleet and the end of the U-boats.

  A selection from five years of war: the actions and convoys Roskill's
  narrative follows. He gives the places of the actions; the tracks between
  them are schematic, and positions at sea are approximate unless a source
  is quoted. Land battles and air raids are left to their own records and
  named in the text. No air cover is drawn: the sources read give no
  outline for it.
*/
import { recordById } from "../catalogue";
import type { LonLat, NavalData, Scene } from "../types";
import { MEDITERRANEAN_LAND } from "./geo/battle-of-the-mediterranean";

const R1 = "Roskill, The War at Sea, vol. I (HMSO 1954)";
const R2 = "Roskill, The War at Sea, vol. II (HMSO 1956)";
const R3A = "Roskill, The War at Sea, vol. III part 1 (HMSO 1960)";
const R3B = "Roskill, The War at Sea, vol. III part 2 (HMSO 1961)";
const TRACK = "the track is schematic";

/** Gibraltar to the narrows by the usual route of the Malta convoys, and through them. */
const WEST: LonLat[] = [[-5.3, 36.05], [-2.0, 36.4], [1.5, 37.6], [5.5, 38.0], [8.6, 38.0]];
const NARROWS: LonLat[] = [[10.4, 37.7], [11.35, 37.2], [11.6, 36.4], [13.0, 35.8], [14.4, 35.75]];

const PHASES = [
  { date: "1940-06-10", title: "Italy enters the war", text: "Italy declares war on 10 June 1940 and France asks for an armistice a week later. On 3 July Force H opens fire on the French squadron at Mers-el-Kébir after its admiral refuses the British terms; at Alexandria the French ships are laid up by agreement. On 9 July the British and Italian battle fleets meet off Calabria, and on the 19th HMAS Sydney sinks the Bartolomeo Colleoni north-west of Crete (Roskill, vol. I, pp. 241–245, 298–299)." },
  { date: "1940-11-11", title: "Taranto", text: "Torpedo aircraft from Illustrious sink three Italian battleships at their moorings on the night of 11 November. On the 27th Force H exchanges fire with the Italian fleet south of Sardinia, off Cape Spartivento, while a convoy goes through (Roskill, vol. I, pp. 300–303)." },
  { date: "1941-01-10", title: "The Luftwaffe arrives", text: "German dive-bombers, new to Sicily, catch the fleet west of Malta on 10 January and put Illustrious out of the campaign (Roskill, vol. I, p. 421)." },
  { date: "1941-03-28", title: "Matapan", text: "Admiral Cunningham's fleet surprises an Italian squadron by night on 28 March and destroys three heavy cruisers and two destroyers. In April destroyers from Malta wipe out a convoy off the Tunisian coast, and the fleet shells Tripoli (Roskill, vol. I, pp. 427–433)." },
  { date: "1941-04-24", title: "Greece and Crete", text: "The navy takes more than 50,000 troops off the beaches of Greece in the last week of April, and in late May fights without air cover to hold the sea round Crete and then to bring the army away. The Tiger convoy meanwhile carries tanks straight through to Egypt (Roskill, vol. I, pp. 434–446)." },
  { date: "1941-07-21", title: "Malta supplied, Rommel starved", text: "Convoys reach Malta from the west in July and September. From October Force K, based on the island, destroys whole Axis convoys; of the thirty-nine transports and storeships convoyed to and from Malta in 1941 only one is lost (Roskill, vol. I, pp. 521–533)." },
  { date: "1941-11-25", title: "The fleet's black month", text: "U-331 sinks the battleship Barham on 25 November. On 19 December Force K runs into a minefield off Tripoli, and the same morning Italian human torpedoes disable Queen Elizabeth and Valiant inside Alexandria harbour (Roskill, vol. I, pp. 534–538)." },
  { date: "1942-03-20", title: "Second Sirte", text: "Admiral Vian's light cruisers and destroyers hold off a battleship in a rising gale on 22 March and save a convoy of four ships, but bombers reach them at the end: only about a fifth of the cargo is landed. In April the island is awarded the George Cross (Roskill, vol. II, pp. 51–60)." },
  { date: "1942-06-12", title: "Harpoon and Vigorous", text: "Convoys sail for Malta from both ends at once. From the west two of six ships arrive; from the east the convoy of eleven is turned back by bombers, E-boats and the threat of the Italian fleet (Roskill, vol. II, pp. 63–73)." },
  { date: "1942-08-10", title: "Pedestal", text: "Fourteen fast merchant ships pass Gibraltar on 10 August with three aircraft carriers and two battleships. Five reach Malta between the 13th and 15th, the last the tanker Ohio, lashed to the ships that tow her in. Eagle, Manchester, Cairo and Foresight are lost (Roskill, vol. II, pp. 302–308)." },
  { date: "1942-11-08", title: "Torch and Toulon", text: "Allied forces land at Oran and Algiers, and outside this map in Morocco, on 8 November. The Germans occupy the rest of France, and on the 27th the French fleet at Toulon sinks itself at its moorings. Cruisers from Bône begin to cut the sea route to Tunis (Roskill, vol. II, pp. 315–343)." },
  { date: "1943-05-08", title: "Tunisia closed, Sicily invaded", text: "From 8 May destroyers patrol off Cape Bon so that the Axis army in Tunisia cannot get away by sea. On 10 July the Allies land in Sicily; a hospital ship, Talamba, lit up and five miles offshore, is bombed and sunk (Roskill, vol. II, p. 440; vol. III part 1, pp. 127–140)." },
  { date: "1943-09-09", title: "The Italian fleet surrenders", text: "The Allies land at Salerno on 9 September as the Italian battle fleet steams south under the armistice. German aircraft sink the battleship Roma with radio-controlled bombs; the rest meet Warspite and Valiant next morning. British landings in the Dodecanese are defeated that autumn, and in December an air raid on Bari sinks sixteen merchant ships (Roskill, vol. III part 1, pp. 166–210)." },
  { date: "1944-01-22", title: "Anzio", text: "A landing south of Rome on 22 January meets little resistance at first and then months of it. Three lighted hospital ships are attacked off the beach and one, the St David, is sunk (Roskill, vol. III part 1, pp. 302–307)." },
  { date: "1944-08-15", title: "The south of France", text: "A fleet of 881 warships and landing ships puts American and French troops ashore between Toulon and Cannes. The last U-boats at Toulon are destroyed in August, and those in Greek waters in September (Roskill, vol. III part 2, pp. 90–108)." },
  { date: "1945-03-18", title: "The last actions", text: "On 18 March 1945 the destroyers Lookout and Meteor sink two German torpedo-boats north of Corsica, in the last destroyer action of the Mediterranean. The German surrender in Italy takes effect on 2 May (Roskill, vol. III part 2, pp. 242–249)." },
];

const data: NavalData = {
  bbox: { lon0: -6, lon1: 36, lat0: 30, lat1: 46 },
  land: MEDITERRANEAN_LAND,
  labels: [
    { text: "Tyrrhenian Sea", at: [12.0, 39.9], kind: "sea" },
    { text: "Ionian Sea", at: [18.6, 37.4], kind: "sea" },
    { text: "Adriatic Sea", at: [15.8, 43.0], kind: "sea" },
    { text: "Aegean Sea", at: [25.0, 38.6], kind: "sea" },
    { text: "Black Sea", at: [32.5, 43.4], kind: "sea" },
    { text: "Gulf of Sirte", at: [18.0, 31.7], kind: "sea" },
    { text: "Spain", at: [-2.6, 39.6], kind: "country" },
    { text: "France", at: [2.6, 44.6], kind: "country" },
    { text: "Italy", at: [12.4, 43.2], kind: "country" },
    { text: "Greece", at: [21.8, 39.6], kind: "country" },
    { text: "Turkey", at: [31.5, 39.2], kind: "country" },
    { text: "Algeria", at: [2.8, 34.6], kind: "country" },
    { text: "Tunisia", at: [9.3, 34.4], kind: "country" },
    { text: "Libya", at: [15.0, 30.8], kind: "country" },
    { text: "Egypt", at: [28.4, 30.5], kind: "country" },
  ],
  cities: [
    { name: "Algiers", at: [3.06, 36.76] },
    { name: "Tunis", at: [10.18, 36.8] },
    { name: "Tripoli", at: [13.19, 32.89] },
    { name: "Benghazi", at: [20.07, 32.12] },
    { name: "Tobruk", at: [23.96, 32.08] },
    { name: "Naples", at: [14.25, 40.84] },
    { name: "Palermo", at: [13.36, 38.12] },
    { name: "Athens", at: [23.73, 37.98] },
    { name: "Marseilles", at: [5.37, 43.3] },
    { name: "Bari", at: [16.87, 41.13] },
    { name: "Port Said", at: [32.3, 31.26] },
  ],
  phases: PHASES.map(({ date, title }) => ({ date, title })),
  ports: [
    { force: "allies", kind: "naval_base", name: "Gibraltar (Force H)", label: "Gibraltar", at: [-5.36, 36.14], source: `${R1}, p. 242` },
    { force: "allies", kind: "naval_base", name: "Malta (Grand Harbour)", label: "Malta", at: [14.51, 35.89], source: `${R1}, pp. 298, 521–533; ${R2}, pp. 51–60` },
    { force: "allies", kind: "naval_base", name: "Alexandria (Mediterranean Fleet)", label: "Alexandria", at: [29.88, 31.19], source: `${R1}, pp. 242, 298, 538` },
    { force: "allies", kind: "port", name: "Bône (Force Q)", label: "Bône", at: [7.77, 36.9], from: "1942-12-01", to: "1943-05", source: `${R2}, p. 343; the end month is that of the end in Tunisia (p. 440)` },
    { force: "axis", kind: "naval_base", name: "Taranto (Italian battle fleet)", label: "Taranto", at: [17.2, 40.46], from: "1940-06-10", to: "1943-09-08", source: `${R1}, pp. 300–301; ${R3A}, p. 168 (its squadron sailed to Malta after the armistice)` },
    { force: "axis", kind: "naval_base", name: "Spezia (Italian battle fleet)", label: "Spezia", at: [9.83, 44.1], from: "1940-06-10", to: "1943-09-08", source: `${R3A}, p. 167 (the fleet sailed from here at 3 a.m. on 9 September 1943)` },
    { force: "vichy", kind: "naval_base", name: "Toulon (French fleet)", label: "Toulon", at: [5.93, 43.1], from: "1940-06-25", to: "1942-11-27", source: `${R2}, pp. 337–338. The first date is that on which the French armistice took effect` },
    { force: "vichy", kind: "naval_base", name: "Mers-el-Kébir (Oran)", label: "Mers-el-Kébir", at: [-0.7, 35.73], from: "1940-06-25", to: "1942-11-10", source: `${R1}, pp. 242–245; ${R2}, pp. 325–328. The last date is that of Oran's surrender after the Torch landings` },
  ],
  airCover: [],
  convoys: [
    { name: "Tiger convoy", force: "allies", route: [...WEST, ...NARROWS.slice(0, 4), [16.5, 35.0], [22.0, 33.6], [29.0, 32.0], [29.8, 31.4]], date: "1941-05-06", to: "1941-05-12", at: [22.0, 33.6], escorts: ["Force H to the narrows", "Admiral Cunningham's fleet from Malta to Alexandria"], ships: 5, lost: 1, text: "Fast ships with tanks for the army in Egypt, sent through the Mediterranean and not round the Cape. The Empire Song was mined and lost in the narrows.", source: `${R1}, p. 437; the first day is approximate and ${TRACK}` },
    { name: "Substance", force: "allies", route: [...WEST, ...NARROWS], date: "1941-07-21", to: "1941-07-24", at: [8.6, 38.0], escorts: ["Force H with Ark Royal and Renown", "Nelson, Edinburgh, Manchester and Arethusa lent by the Home Fleet"], ships: 6, lost: 0, text: "All six storeships reached Malta. The troopship Leinster had run aground at Gibraltar at the start and stayed behind. On the 26th Italian explosive boats and human torpedoes attacked the Grand Harbour and were destroyed.", source: `${R1}, pp. 521–523; the day of arrival is approximate and ${TRACK}` },
    { name: "Halberd", force: "allies", route: [...WEST, ...NARROWS], date: "1941-09-24", to: "1941-09-28", at: [5.5, 38.0], escorts: ["Nelson, Rodney and Prince of Wales", "Ark Royal, five cruisers and eighteen destroyers"], ships: 9, lost: 1, text: "The last and largest western convoy of 1941. The Imperial Star was torpedoed by aircraft and lost.", source: `${R1}, pp. 530–531; the day of arrival is approximate and ${TRACK}` },
    { name: "Axis convoy for Tripoli", force: "axis", route: [[16.0, 37.7], [16.8, 37.4], [18.0, 37.2], [18.4, 36.9]], date: "1941-11-08", to: "1941-11-09", at: [18.4, 36.9], escorts: ["Italian destroyers", "two heavy cruisers in distant cover"], ships: 7, lost: 7, text: "Found by a Maryland from Malta and destroyed by night by Force K, the cruisers Aurora and Penelope with two destroyers, without loss to them.", source: `${R1}, pp. 532–533; position and ${TRACK.replace("the track is", "track are")}` },
    { name: "Admiral Vian's Malta convoy", force: "allies", route: [[29.8, 31.4], [27.0, 32.6], [22.0, 33.9], [18.4, 34.2], [15.4, 35.4], [14.6, 35.8]], date: "1942-03-20", to: "1942-03-23", at: [18.4, 34.2], escorts: ["Admiral Vian's cruisers and fleet destroyers", "the anti-aircraft cruiser Carlisle and six destroyers"], ships: 4, lost: 1, text: "Breconshire, Clan Campbell, Pampas and Talabot. The Clan Campbell was sunk within reach of the island. Pampas and Talabot entered harbour and Breconshire was disabled close to it; in the bombing that followed only about a fifth of the 26,000 tons of cargo was landed.", source: `${R2}, pp. 51–55; ${TRACK}` },
    { name: "Harpoon", force: "allies", route: [...WEST, ...NARROWS], date: "1942-06-12", to: "1942-06-16", at: [11.6, 36.4], escorts: ["Admiral Curteis with a battleship, two carriers and cruisers to the narrows", "Captain Hardy in Cairo with nine destroyers beyond them"], ships: 6, lost: 4, text: "Troilus and Orari arrived. Tanimbar, Chant, Burdwan and Kentucky were lost, with the destroyer Bedouin, crippled in action with Italian cruisers south of Pantelleria and finished by a torpedo aircraft, and the Polish Kujawiak, mined off Malta.", source: `${R2}, pp. 63–67; ${TRACK}` },
    { name: "Vigorous", force: "allies", route: [[32.2, 31.5], [29.6, 31.9], [26.0, 32.9], [22.6, 33.6], [20.4, 33.9], [23.0, 33.4], [27.0, 32.4], [29.8, 31.4]], date: "1942-06-12", to: "1942-06-16", at: [20.4, 33.9], escorts: ["Admiral Vian's cruisers and twenty-six destroyers", "the old battleship Centurion, disarmed, as a decoy"], ships: 11, lost: 2, text: "Turned back when the Italian fleet with two battleships came south and the escort's ammunition ran low. The submarine Umbra sank the heavy cruiser Trento, already hit from the air.", source: `${R2}, pp. 63–73; ${TRACK}` },
    { name: "Pedestal", force: "allies", route: [...WEST, ...NARROWS], date: "1942-08-10", to: "1942-08-15", at: [10.4, 37.7], escorts: ["Nelson and Rodney", "the carriers Victorious, Indomitable and Eagle, with Furious carrying Spitfires", "seven cruisers and more than twenty destroyers"], ships: 14, lost: 9, text: "Submarines, bombers and motor torpedo-boats attacked for four days. Port Chalmers, Melbourne Star and Rochester Castle came in on the 13th, Brisbane Star on the 14th and the tanker Ohio on the 15th, with fuel that kept the island fighting.", source: `${R2}, pp. 302–308 and map 30; ${TRACK}` },
  ],
  groups: [
    { force: "allies", name: "Force H at Mers-el-Kébir", kind: "battle", path: [[-5.3, 36.05], [-3.0, 36.1], [-0.8, 35.95]], date: "1940-07-02", to: "1940-07-03", at: [-0.8, 35.95], text: "Admiral Somerville, with Hood, Valiant, Resolution and Ark Royal, opened fire on the French squadron after a day of talks.", source: `${R1}, pp. 242–244; ${TRACK}` },
    { force: "allies", name: "Mediterranean Fleet off Calabria", kind: "battle", path: [[29.8, 31.4], [24.0, 34.2], [19.6, 36.4], [17.4, 38.0]], date: "1940-07-07", to: "1940-07-09", at: [17.4, 38.0], text: "After the battleship Giulio Cesare was hit the Italian fleet withdrew behind smoke. Admiral Cunningham followed to within twenty-five miles of the coast.", source: `${R1}, pp. 298–299; the first day is approximate and ${TRACK}` },
    { force: "allies", name: "Illustrious, attack on Taranto", kind: "carrier", path: [[14.6, 35.6], [18.0, 36.2], [20.0, 37.8]], date: "1940-11-11", to: "1940-11-12", at: [20.0, 37.8], text: "Two waves of Swordfish took off at 8.40 and 9.30 p.m. some 180 miles south-east of Taranto.", source: `${R1}, pp. 300–301; position from the distance given, and ${TRACK}` },
    { force: "allies", name: "Force H off Spartivento", kind: "battle", path: [[1.5, 37.2], [5.5, 37.8], [8.8, 38.2]], date: "1940-11-25", to: "1940-11-27", at: [8.8, 38.2], text: "Renown and Ark Royal covered a convoy against two Italian battleships, which turned for home; the carrier's aircraft could not slow them.", source: `${R1}, pp. 301–303; the first day is approximate and ${TRACK}` },
    { force: "allies", name: "Operation Excess: Illustrious hit", kind: "carrier", path: [[17.5, 35.4], [14.2, 35.4], [12.6, 36.3], [14.4, 35.75]], date: "1941-01-09", to: "1941-01-10", at: [12.6, 36.3], text: "The carrier was hit by dive-bombers and reached Malta on fire. She was out of the war in the Mediterranean from then on.", source: `${R1}, p. 421; ${TRACK}` },
    { force: "allies", name: "Admiral Cunningham at Matapan", kind: "battle", path: [[29.8, 31.4], [26.0, 33.6], [23.0, 34.9], [21.0, 35.3]], date: "1941-03-27", to: "1941-03-29", at: [21.0, 35.3], text: "Warspite, Valiant, Barham and Formidable. An aircraft torpedo stopped the cruiser Pola; the ships sent to help her were destroyed by the battleships at about 3,000 yards.", source: `${R1}, pp. 427–430; ${TRACK}` },
    { force: "allies", name: "Evacuation of Crete", kind: "battle", path: [[29.8, 31.4], [27.0, 33.2], [24.6, 34.7], [24.05, 35.05]], date: "1941-05-28", to: "1941-06-01", at: [24.6, 34.7], text: "Warships took the troops off from Heraklion and Sphakia by night, under heavy air attack by day.", source: `${R1}, pp. 444–446; ${TRACK}` },
    { force: "axis", name: "German U-boats enter the Mediterranean", kind: "uboats", path: [[-5.9, 35.95], [-4.0, 36.0], [0.0, 36.8], [5.0, 37.8]], date: "1941-09", to: "1941-11", at: [0.0, 36.8], text: "Six boats passed the Straits in late September, and others followed in November.", source: `${R1}, pp. 473–474; ${TRACK}` },
    { force: "axis", name: "Italian fleet, Second Sirte", kind: "battle", path: [[17.3, 39.9], [18.6, 38.0], [18.9, 35.6], [18.3, 34.8]], date: "1942-03-21", to: "1942-03-22", at: [18.3, 34.8], text: "The battleship Littorio with cruisers and destroyers was kept off by smoke and torpedo attacks until dusk.", source: `${R2}, pp. 51–55; the first day is approximate and ${TRACK}` },
    { force: "allies", name: "Force Q from Bône", kind: "battle", path: [[7.9, 37.0], [9.2, 37.7], [10.7, 37.75]], date: "1942-12-01", to: "1942-12-02", at: [10.7, 37.75], text: "Cruisers and destroyers sank a convoy of four ships and one of its escort some forty miles north of Cape Bon. Quentin was lost on the way home.", source: `${R2}, p. 343; ${TRACK}` },
    { force: "allies", name: "Sicily landings, eastern force", kind: "battle", path: [[14.9, 34.6], [15.2, 35.8], [15.3, 36.7]], date: "1943-07-09", to: "1943-07-10", at: [15.2, 35.8], text: "The British convoys gathered south of Malta and landed the Eighth Army round Cape Passero and towards Syracuse.", source: `${R3A}, pp. 127–132; ${TRACK}` },
    { force: "allies", name: "Italian battle fleet to Malta", kind: "battle", path: [[9.8, 43.95], [8.9, 43.4], [8.2, 42.2], [8.3, 41.2], [7.6, 40.0], [7.8, 38.2], [10.4, 37.7], [11.35, 37.2], [13.0, 35.8], [14.4, 35.75]], date: "1943-09-09", to: "1943-09-11", at: [8.2, 42.2], text: "Sailed from Spezia at 3 a.m. under Admiral Bergamini. After Roma was lost, Italia and Vittorio Veneto with the cruisers and destroyers met Warspite and Valiant next morning and were led to Malta.", source: `${R3A}, pp. 167–168; the day of arrival is approximate and ${TRACK}` },
    { force: "allies", name: "Salerno landing force", kind: "battle", path: [[13.0, 38.6], [13.6, 39.8], [14.6, 40.45]], date: "1943-09-08", to: "1943-09-09", at: [13.6, 39.8], source: `${R3A}, pp. 169–175; ${TRACK}` },
    { force: "allies", name: "Anzio landing force", kind: "battle", path: [[14.1, 40.6], [13.2, 40.7], [12.6, 41.35]], date: "1944-01-21", to: "1944-01-22", at: [13.2, 40.7], source: `${R3A}, pp. 302–304; ${TRACK}` },
    { force: "allies", name: "Operation Dragoon", kind: "battle", path: [[8.2, 41.6], [7.9, 42.6], [6.8, 43.2]], date: "1944-08-14", to: "1944-08-15", at: [7.9, 42.6], text: "Four attack forces, about two-thirds of the ships American, a third British and the rest French and Allied.", source: `${R3B}, pp. 90–93; ${TRACK}` },
    { force: "allies", name: "Lookout and Meteor", kind: "battle", path: [[10.2, 43.45], [9.6, 43.5], [9.2, 43.4]], date: "1945-03-18", to: "1945-03-18", at: [9.6, 43.5], text: "Sent out on warnings from radar at Leghorn and Cape Corse, they met the enemy at 3 a.m.", source: `${R3B}, p. 242; ${TRACK}` },
  ],
  sinkings: [
    { date: "1940-07-03", at: [-0.66, 35.78], name: "Bretagne", force: "vichy", text: "French battleship, blown up in the harbour of Mers-el-Kébir by the gunfire of Force H. Dunkerque, Provence and other ships were badly damaged; Strasbourg escaped to Toulon.", source: `${R1}, pp. 244–245` },
    { date: "1940-07-19", at: [23.5, 35.95], name: "Bartolomeo Colleoni", force: "axis", text: "Italian cruiser, sunk by HMAS Sydney and destroyers off the north-west of Crete.", source: `${R1}, p. 299; position approximate` },
    { date: "1941-03-28", at: [20.9, 35.6], name: "Zara, Fiume and Pola", force: "axis", text: "Three Italian heavy cruisers, sunk with two destroyers in the night action off Cape Matapan.", source: `${R1}, pp. 429–430; position approximate` },
    { date: "1941-04-16", at: [11.4, 34.7], name: "Axis convoy off Sfax", force: "axis", text: "A whole convoy of five ships, some 14,000 tons, destroyed in a night raid by Captain Mack's four destroyers from Malta. HMS Mohawk was torpedoed in the fight and lost.", source: `${R1}, p. 432; position approximate` },
    { date: "1941-04-27", at: [23.3, 36.9], name: "Slamat, Diamond and Wryneck", force: "allies", text: "The Dutch troopship Slamat was bombed leaving Nauplia. The two destroyers that took off 700 of her men were then sunk in turn; about fifty people were saved from the three ships.", source: `${R1}, p. 436; position approximate` },
    { date: "1941-05-22", at: [22.9, 35.6], name: "HMS Gloucester and Fiji", force: "allies", text: "Cruisers, sunk by aircraft west of Crete within hours of each other after going to the help of a destroyer's crew, with their anti-aircraft shells almost spent.", source: `${R1}, pp. 441–442; position approximate` },
    { date: "1941-11-25", at: [26.4, 32.5], name: "HMS Barham", force: "allies", text: "Battleship, hit by U-331's torpedoes at 4.29 p.m.; she blew up. Her loss was kept secret for several months.", source: `${R1}, pp. 534–535; position approximate` },
    { date: "1941-12-13", at: [11.1, 37.15], name: "Da Barbiano and Di Giussano", force: "axis", text: "Italian cruisers carrying petrol on deck to Tripoli, sunk off Cape Bon by four Allied destroyers without loss.", source: `${R1}, p. 534; position approximate` },
    { date: "1941-12-19", at: [13.5, 33.1], name: "HMS Neptune", force: "allies", text: "Cruiser of Force K, lost with the destroyer Kandahar in a minefield about twenty miles east of Tripoli.", source: `${R1}, p. 535` },
    { date: "1942-08-11", at: [3.0, 38.1], name: "HMS Eagle", force: "allies", text: "Aircraft carrier with Pedestal, hit by four torpedoes from U-73 at 1.15 p.m.", source: `${R2}, p. 304; position approximate, from the 550 miles to Malta` },
    { date: "1942-08-13", at: [11.2, 36.8], name: "HMS Manchester", force: "allies", text: "Cruiser with Pedestal, crippled by a motor torpedo-boat off Cape Bon and sunk by her own crew.", source: `${R2}, pp. 305–306; position approximate` },
    { date: "1942-11-27", at: [5.95, 43.08], name: "The French fleet at Toulon", force: "vichy", text: "Scuttled and blown up by its crews in the harbour as German troops broke in.", source: `${R2}, p. 338` },
    { date: "1943-07-10", at: [15.35, 36.85], name: "Hospital ship Talamba", force: "allies", text: "Bombed and sunk with heavy loss of life while lying fully lit five miles off the Sicilian beaches.", source: `${R3A}, p. 131; Roskill gives the event under the first day and night of the landing, and the position is approximate` },
    { date: "1943-09-09", at: [8.3, 41.15], name: "Roma", force: "allies", text: "Italian battleship on her way to surrender, hit by German radio-controlled bombs just after 4 p.m. between Corsica and Sardinia. She caught fire and blew up; ships of the fleet stayed behind for her survivors.", source: `${R3A}, pp. 167–168; position approximate` },
    { date: "1943-12-02", at: [16.9, 41.17], name: "Ships in Bari harbour", force: "allies", text: "Sixteen merchant ships were lost when German bombers hit the crowded port. More than 1,000 people were killed or hurt, most of them ships' crews; one ship carried mustard-gas bombs, held in case Germany used gas first, and the gas escaped.", source: `${R3A}, p. 210 (Roskill writes "poison gas"; mustard gas is the name in general use)` },
    { date: "1944-01-24", at: [12.6, 41.25], name: "Hospital ship St David", force: "allies", text: "Bombed off Anzio with two other British hospital ships, all three brightly lit and marked with red crosses.", source: `${R3A}, p. 307; the day is approximate` },
    { date: "1945-03-18", at: [9.2, 43.4], name: "TA 24 and TA 29", force: "axis", text: "German torpedo-boats, once Italian, sunk while out laying mines north of Corsica. A third ship, Premuda, escaped.", source: `${R3B}, p. 242; position approximate` },
  ],
};

const scene: Scene = {
  id: "battle-of-the-mediterranean",
  kind: "naval",
  forces: recordById("battle-of-the-mediterranean")!.forces,
  sources: [
    { title: "The War at Sea 1939–1945, vol. I: The Defensive", author: "S. W. Roskill (HMSO)", year: 1954, page: "pp. 241–245, 293–307, 419–449, 515–540", url: "https://archive.org/details/worldat-sea-1939-1945-vol-1", kind: "official" },
    { title: "The War at Sea 1939–1945, vol. II: The Period of Balance", author: "S. W. Roskill (HMSO)", year: 1956, page: "pp. 42–75, 301–347, 419–444", url: "https://archive.org/details/war-at-sea-1939-1945-vol-2", kind: "official" },
    { title: "The War at Sea 1939–1945, vol. III part 1", author: "S. W. Roskill (HMSO)", year: 1960, page: "pp. 105–210, 299–327", url: "https://archive.org/details/war-at-sea-1939-1945-vol-3-part-1", kind: "official" },
    { title: "The War at Sea 1939–1945, vol. III part 2", author: "S. W. Roskill (HMSO)", year: 1961, page: "pp. 86–108, 240–250", url: "https://archive.org/details/war-at-sea-1939-1945-vol-3-part-2", kind: "official" },
  ],
  summary:
    "Both sides had an army in North Africa and had to supply it by sea. Malta lay across the Italian route to Libya, and the British route from Gibraltar to Alexandria lay across it the other way. The Italian fleet lost the early battles, but German aircraft and U-boats made the central Mediterranean nearly closed to Allied ships in 1941 and 1942. With the end in Tunisia in May 1943 the sea was open again, and it carried the invasions of Sicily, Italy and southern France.",
  outcome:
    "The Italian fleet surrendered at Malta in September 1943 and the last U-boats were destroyed a year later. Sixty-eight German U-boats had been lost in the campaign, for ninety-five Allied merchant ships of 449,206 tons; the larger Italian submarine fleet had sunk six (Roskill, vol. III part 2, p. 108, and note).",
  aftermath:
    "By December 1943 just over a thousand ships a month were passing through the Mediterranean in convoy, against 357 in June (Roskill, vol. III part 1, p. 210). After the last U-boats went, lights were allowed again: in October 1944 merchant ships in some waters burned navigation lights for the first time in five years (vol. III part 2, p. 108).",
  civilians:
    "Malta's people lived through the siege and the bombing, and in April 1942 the island was awarded the George Cross (Roskill, vol. II, p. 60). Merchant seamen were civilians; the sources read give no single count of their dead here. The hospital ships Talamba and St David, both lighted and marked, were sunk by German aircraft, and another was lost off Salerno (vol. III part 1, pp. 131, 183, 307). At Bari, where over 1,000 people were killed or hurt, gas escaped from a bombed Allied ship (p. 210).",
  phases: PHASES,
  data,
};

export default scene;
