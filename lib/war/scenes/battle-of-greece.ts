/*
  The Battle of Greece (Operation Marita), 6–30 April 1941 (spec §11,
  "Operational"; plan Task 8i1).

  Ground: Greece and Albania on Natural Earth's borders. The Albanian front
  of 6–14 April is Playfair's Map 23 line (vol. I), as in the Greco-Italian
  War. The German-held ground of each later date is cut from Greece by a
  hand-drawn line round the places the DA Pam 20-260 and Playfair vol. II name
  as taken by that date: approximate, about 10–20 km. Over the sea the lines
  only decide which islands each side holds: Thasos (16 April), Samothrace
  (19 April) and Lemnos (25 April) change hands on their sourced dates;
  Lesbos and Chios, taken on 4 May, and the Ionian islands, the Sporades and
  the Cyclades, whose occupation dates are not in the sources read, stay
  Greek. Chalcidice is drawn German from 14 April: inferred, no date in the
  sources read. Arrows are schematic.

  Bulgaria and Yugoslavia, from where the Germans attacked, are left
  unshaded: neither is a party to this record.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import {
  BG_AEGEAN_30_APR,
  BG_ALBANIA_ITALIAN,
  BG_ALLIED_14_APR,
  BG_ALLIED_21_APR,
  BG_ALLIED_26_APR,
  BG_ALLIED_27_APR,
  BG_ALLIED_6_APR,
  BG_ALLIED_9_APR,
  BG_AXIS_21_APR,
  BG_AXIS_26_APR,
  BG_AXIS_27_APR,
  BG_AXIS_30_APR,
  BG_CORINTH_26_APR,
  BG_GERMAN_14_APR,
  BG_GERMAN_9_APR,
  BG_IONIAN_30_APR,
  BG_LAND,
} from "./geo/battle-of-greece";

const DAPAM = "The German Campaigns in the Balkans (Spring 1941), DA Pam 20-260 (1953)";
const PF = "Playfair, The Mediterranean and Middle East, vol. II (HMSO 1956)";
const APPROX = "drawn by hand round the places named: approximate, about 10–20 km";

const data: OperationalData = {
  bbox: { lon0: 19.5, lon1: 26.5, lat0: 36.5, lat1: 41.8 },
  land: BG_LAND,
  rivers: [],
  labels: [
    { text: "Aegean Sea", at: [24.9, 38.3], kind: "sea" },
    { text: "Ionian Sea", at: [20.1, 37.6], kind: "sea" },
    { text: "GREECE", at: [21.9, 39.3], kind: "country" },
    { text: "ALBANIA", at: [19.85, 41.0], kind: "country" },
    { text: "BULGARIA", at: [24.2, 41.65], kind: "country" },
    { text: "YUGOSLAVIA", at: [21.4, 41.65], kind: "country" },
    { text: "TURKEY", at: [26.25, 40.3], kind: "country" },
    { text: "Peloponnesus", at: [22.2, 37.45], kind: "region" },
    { text: "Thessaly", at: [22.15, 39.5], kind: "region" },
    { text: "Thrace", at: [25.3, 41.15], kind: "region" },
  ],
  cities: [
    { name: "Athens", at: [23.73, 37.98], capital: true },
    { name: "Piraeus", at: [23.64, 37.94] },
    { name: "Salonika", at: [22.94, 40.64] },
    { name: "Florina", at: [21.41, 40.78] },
    { name: "Kozani", at: [21.79, 40.3] },
    { name: "Katerini", at: [22.5, 40.27] },
    { name: "Larisa", at: [22.42, 39.64] },
    { name: "Volos", at: [22.94, 39.36] },
    { name: "Lamia", at: [22.43, 38.9] },
    { name: "Yannina", at: [20.85, 39.67] },
    { name: "Kastoria", at: [21.27, 40.52] },
    { name: "Thebes", at: [23.32, 38.32] },
    { name: "Corinth", at: [22.93, 37.94] },
    { name: "Patras", at: [21.73, 38.25] },
    { name: "Kalamata", at: [22.11, 37.04] },
    { name: "Xanthi", at: [24.88, 41.14] },
    { name: "Mesolongion", at: [21.43, 38.37] },
  ],
  phases: [
    {
      date: "1941-04-06",
      source: `Greece and Albania on Natural Earth's borders; the Albanian front after Playfair, The Mediterranean and Middle East, vol. I, Map 23, as in the Greco-Italian War. Arrows schematic, after ${DAPAM}, pp. 86–89`,
      front: { axis: [BG_ALBANIA_ITALIAN], allies: [BG_ALLIED_6_APR] },
      moves: [
        { force: "axis", formation: "XVIII Mountain Corps across the Metaxas Line", path: [[23.35, 41.45], [23.3, 41.25], [23.15, 41.05]] },
        { force: "axis", formation: "2nd Panzer Division via the Strumica valley", path: [[22.7, 41.45], [22.72, 41.2], [22.85, 40.9]] },
        { force: "axis", formation: "XXX Corps into western Thrace", path: [[25.3, 41.5], [25.0, 41.35], [24.9, 41.18]] },
      ],
      battles: [
        { name: "Metaxas Line", at: [23.35, 41.3], date: "1941-04-06", to: "1941-04-09", text: "The XVIII Mountain Corps attacked the fortified line along the Bulgarian frontier; its crossing, with the seizure of Salonika, led to the collapse of Greek resistance east of the Vardar.", source: `${DAPAM}, pp. 75, 89` },
        { name: "Xanthi", at: [24.88, 41.14], date: "1941-04-08", kind: "occupation", text: "Captured by the 164th Infantry Division on the evening of 8 April; the 50th Infantry Division advanced beyond Komotini toward the Nestos.", source: `${DAPAM}, p. 89` },
      ],
    },
    {
      date: "1941-04-09",
      source: `German-held: Greece east of the Vardar after the seizure of Salonika and the Greek Second Army's capitulation on 9 April (${DAPAM}, p. 89; ${PF}, p. 86), ${APPROX}. Thasos and Samothrace, taken on 16 and 19 April (DA Pam, p. 96), still Greek`,
      front: { axis: [BG_ALBANIA_ITALIAN, BG_GERMAN_9_APR], allies: [BG_ALLIED_9_APR] },
      moves: [{ force: "axis", formation: "XL Panzer Corps through the Monastir gap", path: [[21.33, 41.45], [21.38, 41.05], [21.5, 40.85], [21.6, 40.75]] }],
      battles: [
        { name: "Salonika", at: [22.94, 40.64], date: "1941-04-09", kind: "occupation", text: "Armoured units entered Salonika on 9 April in spite of gallant resistance by the three divisions under General Bacopoulos.", source: `${PF}, p. 86` },
        { name: "Greek Second Army capitulates", at: [23.6, 41.1], date: "1941-04-09", kind: "surrender", text: "On 9 April the Greek Second Army capitulated unconditionally; the Germans released the Greek soldiers after disarming them.", source: `${DAPAM}, p. 89` },
        { name: "Vevi", at: [21.6, 40.76], date: "1941-04-10", to: "1941-04-11", text: "First contact with British troops north of Vevi at 1100 on 10 April; the SS seized Vevi on the 11th but were stopped a short distance south of it by strong Australian forces holding the heights over the pass road.", source: `${DAPAM}, p. 91` },
      ],
    },
    {
      date: "1941-04-14",
      source: `German-held: also Florina, Ptolemais (13 April), Kozani and Katerini (14 April) and the Aliakmon bridgehead (${DAPAM}, pp. 93–94, 98), ${APPROX}; Chalcidice inferred. Albania as on 6 April`,
      front: { axis: [BG_ALBANIA_ITALIAN, BG_GERMAN_14_APR], allies: [BG_ALLIED_14_APR] },
      moves: [
        { force: "axis", formation: "9th Panzer Division to Kozani", path: [[21.62, 40.7], [21.7, 40.5], [21.79, 40.33]] },
        { force: "axis", formation: "2nd Panzer Division on Katerini and Platamon", path: [[22.6, 40.55], [22.52, 40.3], [22.58, 40.05]] },
        { force: "axis", formation: "73rd Infantry Division toward Kastoria", path: [[21.45, 40.68], [21.35, 40.58], [21.3, 40.54]] },
        { force: "allies", formation: "Greek First Army withdraws from Albania", path: [[20.45, 40.45], [20.75, 40.25], [21.0, 40.05]] },
        { force: "allies", formation: "W Force falls back across Thessaly", path: [[22.2, 40.0], [22.4, 39.65], [22.5, 39.0]] },
      ],
      battles: [
        { name: "Kozani", at: [21.79, 40.3], date: "1941-04-14", kind: "occupation", text: "The 9th Panzer Division reached Kozani on the morning of 14 April and that evening won a bridgehead over the Aliakmon, where it was held for three days.", source: `${DAPAM}, p. 94` },
        { name: "Kastoria Pass", at: [21.3, 40.55], date: "1941-04-14", to: "1941-04-15", text: "Heavy fighting as the Germans blocked the Greek First Army's withdrawal from Albania, which began on 13 April, with the Italians in hesitant pursuit.", source: `${DAPAM}, p. 94` },
        { name: "Platamon", at: [22.6, 40.0], date: "1941-04-15", to: "1941-04-16", text: "New Zealand troops held the coastal pass between Mount Olympus and the sea against the 2nd Panzer Division, then withdrew across the Pinios.", source: `${DAPAM}, pp. 96–98` },
        { name: "Pinios Gorge", at: [22.6, 39.88], date: "1941-04-17", to: "1941-04-18", text: "German armour and the 6th Mountain Division forced the gorge into the plain of Thessaly; the struggle was over on the morning of 18 April.", source: `${DAPAM}, pp. 100, 102` },
        { name: "Thasos", at: [24.7, 40.68], date: "1941-04-16", kind: "occupation", text: "Captured by elements of the 164th Infantry Division, which was securing the Aegean coast and islands.", source: `${DAPAM}, p. 96` },
        { name: "Samothrace", at: [25.55, 40.47], date: "1941-04-19", kind: "occupation", text: "Captured by elements of the 164th Infantry Division.", source: `${DAPAM}, p. 96` },
        { name: "Larisa", at: [22.42, 39.64], date: "1941-04-19", kind: "occupation", text: "XVIII Mountain Corps troops entered Larisa and took its airfield, where the British had left their supply dumps intact.", source: `${DAPAM}, p. 100` },
      ],
    },
    {
      date: "1941-04-21",
      source: `Axis-held: Albania and Epirus after the Greek First Army's surrender (20–21 April), Thessaly, Lamia (20 April) and Volos (21 April), Thasos and Samothrace (${DAPAM}, pp. 94, 96, 100, 102), ${APPROX}. Corfu and Lemnos still Greek`,
      front: { axis: [BG_AXIS_21_APR], allies: [BG_ALLIED_21_APR] },
      moves: [
        { force: "axis", formation: "1st SS Regiment from Grevena over the Metsovon Pass", path: [[21.43, 40.08], [21.18, 39.77], [20.95, 39.7]] },
        { force: "axis", formation: "5th Panzer Division via Kalabaka to Lamia", path: [[21.63, 39.7], [22.0, 39.3], [22.38, 38.95]] },
        { force: "axis", formation: "XVIII Mountain Corps to Volos", path: [[22.42, 39.64], [22.7, 39.5], [22.9, 39.38]] },
      ],
      battles: [
        { name: "Metsovon Pass", at: [21.18, 39.77], date: "1941-04-20", text: "A pitched battle in the 5,000-foot pass cut off the Greek First Army's way south.", source: `${DAPAM}, p. 94` },
        { name: "Greek First Army surrenders", at: [20.85, 39.67], date: "1941-04-20", to: "1941-04-23", kind: "surrender", ref: "greco-italian-war", text: "Cut off at the Metsovon Pass, the Greek commander offered to surrender his fourteen divisions; General Tsolakoglou's surrender was accepted on the evening of 21 April, on honourable terms kept secret from the Italians, and a new surrender including the Italians followed on 23 April.", source: `${DAPAM}, pp. 94–96; ${PF}, p. 95` },
        { name: "Lamia", at: [22.43, 38.9], date: "1941-04-20", kind: "occupation", text: "Seized by the 5th Panzer Division against minor resistance; the British rear guards had already fallen back to Thermopylae.", source: `${DAPAM}, p. 102` },
        { name: "Volos", at: [22.94, 39.36], date: "1941-04-21", kind: "occupation", text: "The port, where the British had re-embarked many units in the last days, fell on 21 April.", source: `${DAPAM}, p. 100` },
        { name: "Thermopylae", at: [22.53, 38.8], date: "1941-04-22", to: "1941-04-25", text: "General Wilson's rear guard made a last stand to cover the evacuation; outflanked over the mountains and along the Molos road, it left the pass on the night of 24/25 April.", source: `${DAPAM}, p. 104` },
        { name: "Lemnos", at: [25.2, 39.9], date: "1941-04-25", kind: "occupation", text: "Seized by the 164th Infantry Division.", source: `${DAPAM}, p. 96` },
      ],
    },
    {
      date: "1941-04-26",
      source: `Axis-held: to the rear guard's switch position south of Thebes, west to Mesolongion, and Lemnos; the Isthmus of Corinth, taken by parachute troops on 26 April, a separate pocket (${DAPAM}, pp. 96, 104, 107, 110), ${APPROX}; the isthmus outline schematic`,
      front: { axis: [BG_AXIS_26_APR, BG_CORINTH_26_APR], allies: [BG_ALLIED_26_APR, BG_CORINTH_26_APR] },
      moves: [
        { force: "axis", formation: "Pursuit over Thermopylae toward Thebes", path: [[22.53, 38.8], [22.95, 38.5], [23.25, 38.35]] },
        { force: "axis", formation: "1st SS Regiment via Arta to Mesolongion", path: [[20.85, 39.67], [20.98, 39.16], [21.4, 38.42]] },
        { force: "axis", formation: "2nd Parachute Regiment from Larisa to the isthmus", path: [[22.42, 39.6], [22.35, 38.6], [22.9, 37.96]] },
        { force: "allies", formation: "British forces to the Peloponnesus beaches", path: [[23.2, 38.15], [22.85, 37.8], [22.4, 37.3]] },
      ],
      battles: [
        { name: "Isthmus of Corinth", at: [22.98, 37.92], date: "1941-04-26", kind: "air", text: "Two parachute battalions dropped at 0700 and seized the bridge, but a British anti-aircraft shell set off its demolition charge; by then most of the British had crossed.", source: `${DAPAM}, pp. 107–109` },
      ],
    },
    {
      date: "1941-04-27",
      source: `Axis-held: Athens (morning of 27 April), Euboea with Khalkis, Patras and the railway to Corinth (${DAPAM}, p. 110), ${APPROX}`,
      front: { axis: [BG_AXIS_27_APR], allies: [BG_ALLIED_27_APR] },
      moves: [
        { force: "axis", formation: "2nd Panzer Division's motorcycle battalion to Athens", path: [[23.32, 38.32], [23.55, 38.15], [23.72, 38.02]] },
        { force: "axis", formation: "SS by rail from Patras to Corinth", path: [[21.73, 38.25], [22.4, 38.08], [22.88, 37.94]] },
      ],
      battles: [
        { name: "Athens", at: [23.73, 37.98], date: "1941-04-27", kind: "occupation", text: "The first Germans entered the Greek capital on the morning of 27 April, capturing fuel, ammunition and rations intact.", source: `${DAPAM}, p. 110` },
      ],
    },
    {
      date: "1941-04-30",
      source: `Axis-held: the mainland and Peloponnesus, after Pirgos (28 April) and Kalamata (29 April) (${DAPAM}, pp. 110–111). The islands stay Greek: Lesbos and Chios were taken on 4 May (p. 96); the Ionian islands', the Sporades' and the Cyclades' occupation dates are not in the sources read`,
      front: { axis: [BG_AXIS_30_APR], allies: [BG_IONIAN_30_APR, BG_AEGEAN_30_APR] },
      moves: [
        { force: "axis", formation: "5th Panzer Division via Argos to Kalamata", path: [[22.95, 37.9], [22.73, 37.63], [22.2, 37.12]] },
        { force: "axis", formation: "SS by rail from Patras to Pirgos", path: [[21.73, 38.25], [21.5, 37.95], [21.45, 37.7]] },
      ],
      battles: [
        { name: "Pirgos", at: [21.44, 37.67], date: "1941-04-28", kind: "occupation", text: "The first train of SS troops arrived late on 28 April.", source: `${DAPAM}, p. 110` },
        { name: "Kalamata", at: [22.11, 37.04], date: "1941-04-28", to: "1941-04-29", text: "On the evening of the 28th, as some 7,000 to 8,000 men, most of them unarmed administrative troops, moved to the quays, a German column crashed into the town and captured the naval embarkation officer, cutting the link with the ships. It was driven out by about 1 a.m.; the Germans reached the south coast on 29 April.", source: `${PF}, p. 102; ${DAPAM}, p. 110` },
        { name: "Hostilities cease", at: [22.4, 37.4], date: "1941-04-30", kind: "surrender", text: "By 30 April the last British troops had escaped or been taken prisoner; some 8,000 British and Yugoslav prisoners were taken in the Peloponnesus.", source: `${DAPAM}, pp. 110–111` },
        { name: "Mitilini and Khios", at: [26.2, 38.8], date: "1941-05-04", kind: "occupation", text: "Lesbos and Chios were taken by the 164th Infantry Division on 4 May.", source: `${DAPAM}, p. 96` },
      ],
    },
  ],
  hqs: [
    { force: "allies", name: "The King of the Hellenes and the Greek Government, Athens", label: "Greek Government", kind: "command_post", at: [23.75, 37.99], from: "1941-04-06", to: "1941-04-23", source: `${PF}, p. 94 (the King and Government to stay in Athens as long as possible) and p. 98 (the King and the Prime Minister flown to Crete on 23 April)` },
    { force: "allies", name: "Air Vice-Marshal D'Albiac's headquarters, Athens", label: "RAF Greece", at: [23.7, 38.03], from: "1941-04-06", to: "1941-04-24", source: `${PF}, p. 99 (D'Albiac closed his headquarters in Athens on the 24th and flew to Crete)` },
  ],
  bases: [
    { force: "allies", kind: "port", name: "Piraeus", at: [23.62, 37.93], from: "1941-04-06", to: "1941-04-26", source: `${DAPAM}, pp. 80, 104 (British landings in March; ships loading troops on 21 April); ${PF}, p. 86 (the port almost out of action after 6/7 April)` },
    { force: "allies", kind: "port", name: "Volos", at: [22.96, 39.35], from: "1941-04-06", to: "1941-04-21", source: `${DAPAM}, pp. 80, 100 (British landings; re-embarkations until it fell on 21 April)` },
    { force: "allies", kind: "port", name: "Porto Raphti", label: "Raphti beach", at: [24.04, 37.88], from: "1941-04-24", to: "1941-04-28", source: `${PF}, p. 105 (embarkation table: nights of 24/25, 26/27 and 27/28 April)` },
    { force: "allies", kind: "port", name: "Raphina", label: "Raphina beach", at: [24.0, 38.03], from: "1941-04-26", to: "1941-04-28", source: `${PF}, p. 105 (nights of 26/27 and 27/28 April)` },
    { force: "allies", kind: "port", name: "Megara", label: "Megara beach", at: [23.35, 37.98], from: "1941-04-25", to: "1941-04-26", source: `${PF}, p. 105 (night of 25/26 April)` },
    { force: "allies", kind: "port", name: "Nauplia and Tolon", label: "Nauplia beach", at: [22.8, 37.55], from: "1941-04-24", to: "1941-04-27", source: `${PF}, p. 105 (nights of 24/25 and 26/27 April)` },
    { force: "allies", kind: "port", name: "Kalamata", label: "Kalamata beach", at: [22.12, 37.01], from: "1941-04-26", to: "1941-04-29", source: `${PF}, pp. 102, 105 (night of 26/27 April; the failure of 28/29 April)` },
    { force: "allies", kind: "port", name: "Monemvasia", label: "Monemvasia beach", at: [23.05, 36.7], from: "1941-04-28", to: "1941-04-29", source: `${PF}, pp. 102, 105 (night of 28/29 April)` },
    { force: "axis", kind: "airfield", name: "Larisa airfield", at: [22.45, 39.66], from: "1941-04-19", to: "1941-04-30", source: `${DAPAM}, pp. 100, 107 (taken on 19 April; the transports for the Corinth drop flew from it)` },
  ],
  civilians: [
    { kind: "bombed", name: "Piraeus", at: [23.64, 37.94], date: "1941-04-07", text: "On the night of 6/7 April German bombs set the ammunition ship Clan Fraser on fire at the main quay; she blew up, destroying other ships, many lighters and much of the dockyard, and put Greece's principal port almost out of action. The source read gives no civilian casualty figure.", source: `${PF}, p. 86` },
  ],
};

const scene: Scene = {
  id: "battle-of-greece",
  kind: "operational",
  forces: recordById("battle-of-greece")!.forces,
  sources: [
    { title: "The German Campaigns in the Balkans (Spring 1941), DA Pam 20-260", author: "US Department of the Army", year: 1953, kind: "official", page: "pp. 70–112 (ch. 17), Map 5; read on HyperWar", url: "https://www.ibiblio.org/hyperwar/ETO/East/Balkans/Campaigns/index.html" },
    { title: "The Mediterranean and Middle East, vol. II", author: "I. S. O. Playfair et al. (HMSO)", year: 1956, kind: "official", page: "ch. V, pp. 83–105; read on HyperWar (UK-Med-II)", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-II/" },
    { title: "The Mediterranean and Middle East, vol. I", author: "I. S. O. Playfair et al. (HMSO)", year: 1954, kind: "official", page: "Map 23 (the Albanian front, February 1941); read on HyperWar (UK-Med-I)", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-Med-I/" },
  ],
  summary:
    "On 6 April 1941 Germany invaded Greece and Yugoslavia from Bulgaria. Greece had most of its army in Albania against the Italians; a British Commonwealth force of some 53,000 men held the Aliakmon line with Greek divisions (DA Pam 20-260, pp. 80, 112). The XVIII Mountain Corps broke the Metaxas Line and the 2nd Panzer Division took Salonika on 9 April, while the XL Panzer Corps came through Yugoslavia and the Monastir gap to turn the Allied line from the west.",
  outcome:
    "German victory in three and a half weeks. The Greek Second Army capitulated on 9 April and the First Army, cut off from Albania, on 20 April (again with the Italians on 23 April). The British held at Thermopylae to cover an evacuation that took off 50,732 men, including an uncertain number of Greeks and Yugoslavs, from beaches in Attica and the Peloponnesus between 24 April and 1 May (Playfair, vol. II, pp. 104–105). German losses were about 1,100 killed and 4,000 wounded and missing; the British lost 11,840 men, including prisoners, and 26 ships; the Germans took some 270,000 Greek and 90,000 Yugoslav prisoners in the campaign (DA Pam 20-260, p. 112).",
  aftermath:
    "The King and the Government left for Crete on 23 April (Playfair, vol. II, p. 98), where the evacuated troops were to hold the island: the Germans took it by airborne assault in late May (see the Battle of Crete). Greece was divided into German, Italian and Bulgarian zones of occupation.",
  phases: [
    { date: "1941-04-06", title: "Marita", text: "German troops cross the Bulgarian frontier at dawn against the Metaxas Line and into western Thrace; the 2nd Panzer Division swings through southern Yugoslavia toward Salonika. On the night of 6/7 April the ammunition ship Clan Fraser blows up in Piraeus, wrecking the port (Playfair, vol. II, p. 86)." },
    { date: "1941-04-09", title: "Salonika", text: "Salonika falls on 9 April and the Greek Second Army capitulates; Greece east of the Vardar is lost (DA Pam 20-260, p. 89). The XL Panzer Corps comes south through the Monastir gap and meets the Australians at Vevi on 10–12 April." },
    { date: "1941-04-14", title: "The Aliakmon line turned", text: "Ptolemais falls on the 13th, Kozani and Katerini on the 14th. The Greek First Army begins to withdraw from Albania on 13 April, and W Force falls back across Thessaly toward Thermopylae, fighting rearguard actions at Platamon and the Pinios Gorge (DA Pam 20-260, pp. 94–102). On 18 April the Greek Prime Minister, M. Koryzis, commits suicide (Playfair, vol. II, p. 94)." },
    { date: "1941-04-21", title: "Epirus and Thermopylae", text: "The SS take the Metsovon Pass on 20 April and the Greek First Army surrenders, its surrender accepted on the evening of the 21st; Lamia falls on the 20th and Volos on the 21st. On 21 April Generals Wavell and Blamey settle on embarkation, and the British make their last stand at Thermopylae from 22 April (DA Pam 20-260, pp. 94, 100–104; Playfair, vol. II, p. 95)." },
    { date: "1941-04-26", title: "The evacuation", text: "The King and the Prime Minister are flown to Crete on 23 April. From the night of 24/25 April troops embark at Raphti, Nauplia, Megara and Raphina. On 26 April German parachute troops seize the Isthmus of Corinth (Playfair, vol. II, pp. 98, 105; DA Pam 20-260, p. 107)." },
    { date: "1941-04-27", title: "Athens", text: "The first Germans enter Athens on the morning of 27 April; the SS, crossing from Mesolongion to Patras, reach Corinth by rail (DA Pam 20-260, p. 110)." },
    { date: "1941-04-30", title: "The end on the mainland", text: "The Germans reach Pirgos on the 28th and the south coast at Kalamata on the 29th, where a German column breaks into the town as thousands wait on the quays. By 30 April hostilities have ceased (DA Pam 20-260, pp. 110–111; Playfair, vol. II, p. 102). Lesbos and Chios are taken on 4 May; the islands' other occupation dates are not in the sources read." },
  ],
  data,
};

export default scene;
