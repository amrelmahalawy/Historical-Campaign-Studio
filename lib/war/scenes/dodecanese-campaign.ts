/*
  The Dodecanese campaign, 8 September – 22 November 1943 (spec §11,
  "Operational"; plan Task 8i2).

  The anchors are the official air histories read on HyperWar: Richards and
  Saunders, Royal Air Force 1939–1945, vol. II (HMSO 1954), pp. 339–345, and
  Craven and Cate, The Army Air Forces in World War II, vol. II (1949),
  pp. 550, 558–559. The day-by-day detail of the islands is from Wikipedia's
  "Dodecanese campaign". Richards and Saunders put the invasion of Leros on
  "12th October" to the 16th (p. 344); the month is a slip, for Craven and
  Cate (p. 559) have Leros and Samos taken "by the middle of November" and
  Richards and Saunders themselves go on to the fighting up to 16 November;
  the battle was fought on 12–16 November.

  The ground shaded is each island as a whole, held by the side the sources
  give for it: an outline drawn round the island at sea (the fill is clipped
  to the land). Islands whose fate the sources read do not give are left
  unshaded: Astypalaia, Symi, Tilos, Nisyros, Chalki, the tip of Karpathos
  and Amorgos at the map's edge. Turkey, neutral, is unshaded. Before the
  British came the "allies" ground is the Italian garrisons'.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import { DODECANESE_LAND } from "./geo/dodecanese-campaign";

const RS = "Richards and Saunders, Royal Air Force 1939–1945, vol. II (HMSO 1954)";
const CC = "Craven and Cate, The Army Air Forces in World War II, vol. II (1949)";
const WP = "Wikipedia, 'Dodecanese campaign'";

// Each island's outline at sea: its convex hull pushed out about 0.4–2 km (closer in the strait between Leros and Kalymnos).
const RHODES: LonLat[] = [[27.662, 36.155], [27.697, 35.938], [27.72, 35.899], [27.77, 35.873], [27.817, 35.895], [28.102, 36.04], [28.254, 36.384], [28.255, 36.446], [28.245, 36.464], [28.229, 36.469], [28.129, 36.445], [27.889, 36.358], [27.79, 36.283]];
const KOS: LonLat[] = [[26.907, 36.748], [26.912, 36.701], [26.946, 36.674], [26.965, 36.669], [27.367, 36.867], [27.351, 36.886], [27.289, 36.914], [27.171, 36.9], [27.053, 36.849], [26.914, 36.764]];
const LEROS: LonLat[] = [[26.769, 37.185], [26.771, 37.172], [26.817, 37.117], [26.837, 37.101], [26.864, 37.094], [26.89, 37.103], [26.891, 37.115], [26.853, 37.191], [26.798, 37.204], [26.779, 37.194]];
const KALYMNOS: LonLat[] = [[26.884, 37.078], [26.909, 36.945], [26.942, 36.922], [26.984, 36.926], [27.045, 36.943], [27.053, 36.958], [27.049, 36.996], [27.046, 37.008], [26.989, 37.054], [26.887, 37.093]];
const SAMOS: LonLat[] = [[26.573, 37.74], [26.58, 37.686], [26.591, 37.676], [26.797, 37.636], [26.874, 37.638], [27.068, 37.705], [27.075, 37.728], [27.075, 37.775], [27.003, 37.798], [26.864, 37.8], [26.688, 37.8], [26.649, 37.796], [26.587, 37.763]];
const PATMOS: LonLat[] = [[26.516, 37.295], [26.54, 37.267], [26.554, 37.259], [26.567, 37.262], [26.617, 37.345], [26.608, 37.363], [26.571, 37.386], [26.533, 37.383]];
const IKARIA: LonLat[] = [[26.0, 37.51], [26.05, 37.511], [26.224, 37.559], [26.243, 37.567], [26.33, 37.636], [26.372, 37.69], [26.292, 37.682], [26.088, 37.646], [26.048, 37.635], [26.029, 37.619], [26.0, 37.562]];

const data: OperationalData = {
  bbox: { lon0: 26, lon1: 28.5, lat0: 35.8, lat1: 37.8 },
  land: DODECANESE_LAND,
  rivers: [],
  labels: [
    { text: "Aegean Sea", at: [26.4, 36.3], kind: "sea" },
    { text: "Turkey", at: [28.0, 37.4], kind: "region" },
    { text: "Rhodes", at: [27.95, 36.2], kind: "region" },
  ],
  cities: [
    { name: "Rhodes", at: [28.22, 36.44] },
    { name: "Kos", at: [27.29, 36.89] },
    { name: "Antimachia", at: [27.1, 36.8] },
    { name: "Leros", at: [26.85, 37.14] },
    { name: "Kalymnos", at: [26.98, 36.95] },
    { name: "Vathy (Samos)", at: [26.97, 37.76] },
    { name: "Patmos", at: [26.55, 37.32] },
  ],
  phases: [
    {
      date: "1943-09-08",
      source: `${RS}, p. 340 (the islands garrisoned for the most part by Italians; the Germans on Rhodes); ${WP}; whole islands, approximate`,
      front: { allies: [RHODES, KOS, KALYMNOS, LEROS, PATMOS, SAMOS] },
      moves: [{ force: "germany", formation: "Sturm-Division Rhodos against the Italian garrison", path: [[27.95, 36.1], [28.05, 36.25], [28.15, 36.38]] }],
      battles: [
        { name: "Rhodes", at: [28.1, 36.3], date: "1943-09-09", to: "1943-09-11", text: "The Germans on Rhodes, far outnumbered by the Italians, moved at once against them and were in full control within three days; Admiral Campioni ordered the surrender on 11 September. With Rhodes and its three airfields in German hands, the Allies turned instead to Kos, Leros and Samos.", source: `${RS}, p. 340; ${WP}` },
      ],
    },
    {
      date: "1943-09-11",
      source: `${RS}, pp. 340–342; Rhodes German, the other islands Italian and from 13–16 September British as well; whole islands, approximate`,
      front: { allies: [KOS, KALYMNOS, LEROS, PATMOS, SAMOS], germany: [RHODES] },
      moves: [
        { force: "allies", formation: "British troops and No. 7 Squadron SAAF Spitfires to Kos", path: [[27.55, 36.55], [27.35, 36.72], [27.12, 36.79]] },
        { force: "allies", formation: "British troops to Leros", path: [[27.2, 37.0], [27.0, 37.12], [26.88, 37.13]] },
        { force: "allies", formation: "British troops to Samos", path: [[27.2, 37.45], [27.05, 37.62], [26.95, 37.71]] },
      ],
      battles: [
        { name: "Kos", kind: "occupation", at: [27.1, 36.8], date: "1943-09-13", text: "A British force landed on Kos on 13 September and took the port and the airfield at Antimachia; Spitfires flew in, and 120 parachute troops dropped the next night to stiffen the Italian garrison.", source: `${RS}, p. 342` },
        { name: "Leros and Samos", kind: "occupation", at: [26.85, 37.14], date: "1943-09-14", to: "1943-09-16", text: "Leros was occupied without opposition on 14 September, and Samos on the 16th.", source: `${RS}, p. 342` },
        { name: "Antimachia bombed", kind: "air", at: [27.1, 36.8], date: "1943-09-17", to: "1943-10-02", text: "The Luftwaffe's bombing of Kos began on 17 September and was renewed on the 26th; a raid on the 29th scored forty direct hits on the Antimachia airfield, and only a few Spitfires were left to fly.", source: `${RS}, pp. 342–343` },
        { name: "Leros harbour", kind: "air", at: [26.85, 37.13], date: "1943-09-26", text: "German dive-bombers sank the Greek destroyer Vasilissa Olga in Lakki Bay.", source: WP },
      ],
    },
    {
      date: "1943-10-04",
      source: `${RS}, p. 343 (Kos lost on 3–4 October); ${WP} (Kalymnos given up after Kos; its day not given); whole islands, approximate`,
      front: { allies: [LEROS, PATMOS, SAMOS], germany: [RHODES, KOS, KALYMNOS] },
      moves: [{ force: "germany", formation: "German landing on Kos (Operation Eisbär)", path: [[26.75, 36.95], [26.98, 36.88], [27.12, 36.83]] }],
      battles: [
        { name: "Kos falls", at: [27.15, 36.84], date: "1943-10-03", to: "1943-10-04", text: "The Germans landed by sea and air at dawn on 3 October; by midday 1,500 men were ashore, Antimachia was overrun in the afternoon and Lambia fell at 0600 next morning. On 4 October German troops shot the Italian commander, Colonel Felice Leggio, and nearly 100 of his officers.", source: `${RS}, p. 343; ${WP}` },
      ],
    },
    {
      date: "1943-11-16",
      source: `${RS}, p. 344 and ${CC}, p. 559 (Leros lost by the middle of November); whole islands, approximate`,
      front: { allies: [PATMOS, SAMOS], germany: [RHODES, KOS, KALYMNOS, LEROS] },
      moves: [{ force: "germany", formation: "German landings on Leros (Operation Taifun)", path: [[27.05, 37.05], [26.95, 37.1], [26.87, 37.13]] }],
      battles: [
        { name: "Leros", at: [26.85, 37.14], date: "1943-11-12", to: "1943-11-16", text: "German seaborne and airborne troops invaded Leros on 12 November; no fighter cover could reach the garrison from Allied airfields some 390 miles away, and by the 16th all was over. About 3,200 British and 5,350 Italian soldiers were taken prisoner.", source: `${RS}, p. 344; ${WP}` },
      ],
    },
    {
      date: "1943-11-18",
      source: `${WP} (Patmos, Fournoi and Ikaria occupied on 18 November); whole islands, approximate`,
      front: { allies: [SAMOS], germany: [RHODES, KOS, KALYMNOS, LEROS, PATMOS, IKARIA] },
      moves: [],
      battles: [
        { name: "Patmos and Ikaria", kind: "occupation", at: [26.55, 37.32], date: "1943-11-18", text: "The Germans occupied Patmos, Fournoi and Ikaria on 18 November.", source: WP },
      ],
    },
    {
      date: "1943-11-22",
      source: `${RS}, pp. 344–345 (Samos regained by the enemy on 22 November); whole islands, approximate`,
      front: { germany: [RHODES, KOS, KALYMNOS, LEROS, PATMOS, IKARIA, SAMOS] },
      moves: [],
      battles: [
        { name: "Samos", kind: "surrender", at: [26.97, 37.72], date: "1943-11-22", text: "The British, among them 200 men of the Greek Sacred Squadron dropped on the island, were withdrawn by night; the 2,500-strong Italian garrison surrendered on 22 November.", source: `${RS}, pp. 344–345; ${WP}` },
      ],
    },
  ],
  hqs: [],
  bases: [],
};

const scene: Scene = {
  id: "dodecanese-campaign",
  kind: "operational",
  forces: recordById("dodecanese-campaign")!.forces,
  sources: [
    {
      title: "Royal Air Force 1939–1945, vol. II: The Fight Avails",
      author: "Denis Richards and Hilary St. G. Saunders",
      year: 1954,
      kind: "official",
      page: "pp. 339–345; read in the HyperWar edition",
      url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-RAF-II/UK-RAF-II-15.html",
    },
    {
      title: "The Army Air Forces in World War II, vol. II: Europe, Torch to Pointblank",
      author: "Wesley Frank Craven and James Lea Cate (eds.)",
      year: 1949,
      kind: "official",
      page: "pp. 550, 558–559; read in the HyperWar edition",
      url: "https://www.ibiblio.org/hyperwar/AAF/II/AAF-II-16.html",
    },
    { title: "Dodecanese campaign", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Dodecanese_campaign" },
  ],
  summary:
    "When Italy left the war in September 1943 the British tried to take over the Italian-held Dodecanese islands. The Germans struck first on Rhodes, the key to the group, and held it within three days. The British then landed on Kos, Leros and Samos, but without long-range fighters, some 390 miles from their nearest airfields, they could not stop the Luftwaffe, which had gathered aircraft in Greece, Crete and Rhodes. The Germans retook Kos on 3–4 October and Leros on 12–16 November, and Samos was given up on 22 November.",
  outcome:
    "German victory. By Wikipedia's figures the British lost about 4,800 men killed, captured or missing, and six destroyers; on Kos and Leros alone 1,388 and about 3,200 British and 3,145 and 5,350 Italian soldiers were taken prisoner. When the last ship left Samos, the British and Americans in the Aegean were back where they had started (Richards and Saunders, p. 345).",
  aftermath:
    "On 18–19 October the Sinfra, carrying 2,389 Italian prisoners, was sunk off Crete and 1,998 of those aboard died (Wikipedia). In July 1944 the Gestapo deported about 1,700 Jews of Rhodes; about 160 survived (Wikipedia).",
  civilians:
    "Kos had about 20,000 Greek inhabitants when it was bombed and invaded (Wikipedia, 'Dodecanese campaign'); the sources read give no count of the islanders killed. On Kos the Germans shot the Italian commander and nearly 100 of his officers after the surrender.",
  phases: [
    { date: "1943-09-08", title: "Rhodes", text: "Italy's armistice. The Germans on Rhodes overpower the Italian garrison by 11 September." },
    { date: "1943-09-11", title: "The British land", text: "The British take over Kos, Leros and Samos. From 17 September the Luftwaffe bombs Kos." },
    { date: "1943-10-04", title: "Kos lost", text: "The Germans retake Kos and shoot the Italian officers. Leros is bombed for weeks." },
    { date: "1943-11-16", title: "Leros lost", text: "German paratroops and seaborne troops take Leros after five days." },
    { date: "1943-11-18", title: "Patmos and Ikaria", text: "The Germans occupy Patmos, Fournoi and Ikaria." },
    { date: "1943-11-22", title: "Samos", text: "The British leave Samos; the Italian garrison surrenders." },
  ],
  data,
};

export default scene;
