/*
  The Second Italo-Abyssinian War, 3 October 1935 – 19 February 1937
  (spec §11, "Operational"; plan Task 8e): the Italian invasion from Eritrea
  and Italian Somaliland, the fall of Addis Ababa on 5 May 1936, and the
  Ethiopian resistance to the attempt on Graziani's life on 19 February 1937,
  the list page's end date.

  Ground: no period map was opened, so each phase's Italian ground is drawn
  by hand through the towns the Italian columns had taken by its date (Adwa,
  Aksum, Mekele, Gorrahei, Neghelli, Amba Alagi, Dessie, Addis Ababa; from 10
  May 1936 Harar, Dire Dawa and the railway between them and the capital,
  after Hamilton, The War in Abyssinia, 1936, p. 134); approximate to some
  30–60 km (see geo/second-italo-abyssinian-war.ts). After Ras Imru's
  surrender in December 1936 the whole country is drawn as Italy's, though
  much of the countryside was never held: the Patriots' war went on there,
  and their Salale and Ankober zone north of the capital is drawn by hand
  from the districts Shirreff (2009, pp. 8–9) names.

  Positions of battlefields named only by a pass or a district (Dembeguina,
  Warieu, Genale Doria, Gorrahei, the Ogaden's "Hindenburg Wall", the Gojeb)
  are approximate to some 20 km. The gas attacks are stated in the text,
  never shown. The Emperor's headquarters at Dessie and Korem are web-only:
  no published source we read places them by date.
*/
import { recordById } from "../catalogue";
import type { OperationalData, Scene } from "../types";
import * as G from "./geo/second-italo-abyssinian-war";

const WIKI = "Wikipedia, 'Second Italo-Ethiopian War'";
const HAMILTON = "Hamilton, The War in Abyssinia: A Brief Military History (1936)";
const SHIRREFF = "Shirreff, Bare Feet and Bandoliers (2009)";
const MOCKLER = "Mockler, Haile Selassie's War (2003), as cited by Wikipedia";
const DRAWN = `Drawn by hand through the towns the Italian columns had taken by this date, as ${WIKI} and ${HAMILTON} give them; no period map was opened: approximate, 30–60 km. Eritrea and Italian Somaliland from Natural Earth (today's borders)`;
const ITALY = (rings: typeof G.ITALY_O35) => [...rings, ...G.ERITREAN_ISLANDS];

const data: OperationalData = {
  bbox: { lon0: 33, lon1: 48, lat0: 3, lat1: 18 },
  view: { lon0: 34, lon1: 48, lat0: 3, lat1: 17 },
  land: G.ETHIOPIA_LAND,
  rivers: [],
  labels: [
    { text: "Red Sea", at: [40.3, 16.5], kind: "sea" },
    { text: "Gulf of Aden", at: [46.5, 12.3], kind: "sea" },
    { text: "ERITREA", at: [38.3, 15.9], kind: "country" },
    { text: "ETHIOPIA", at: [37.0, 7.6], kind: "country" },
    { text: "ITALIAN SOMALILAND", at: [45.6, 3.8], kind: "country" },
    { text: "BRITISH SOMALILAND", at: [46.2, 9.9], kind: "country" },
    { text: "ANGLO-EGYPTIAN SUDAN", at: [34.4, 13.0], kind: "country" },
    { text: "KENYA", at: [37.5, 3.3], kind: "country" },
    { text: "Ogaden", at: [44.0, 7.5], kind: "region" },
    { text: "Tigray", at: [39.0, 13.9], kind: "region" },
  ],
  cities: [
    { name: "Addis Ababa", at: [38.75, 9.03], capital: true },
    { name: "Asmara", at: [38.93, 15.33] },
    { name: "Massawa", at: [39.45, 15.61] },
    { name: "Adwa", at: [38.9, 14.16] },
    { name: "Mekele", at: [39.47, 13.5] },
    { name: "Gondar", at: [37.47, 12.6] },
    { name: "Dessie", at: [39.63, 11.13] },
    { name: "Harar", at: [42.12, 9.31] },
    { name: "Dire Dawa", at: [41.86, 9.6] },
    { name: "Jijiga", at: [42.8, 9.35] },
    { name: "Djibouti", at: [43.15, 11.59] },
    { name: "Neghelli", at: [39.58, 5.33] },
  ],
  phases: [
    {
      date: "1935-10-03",
      source: "Eritrea, Italian Somaliland and Ethiopia on 3 October 1935: Natural Earth 1:50m (today's borders, which follow those of 1935 closely; the Ogaden line was undemarcated)",
      front: { italy: ITALY(G.ITALY_O35), ethiopia: G.ETHIOPIA_O35 },
      moves: [
        { force: "italy", formation: "II Corps (Maravigna) across the Mareb to Adwa", path: [[38.9, 14.75], [38.9, 14.45], [38.9, 14.2]] },
        { force: "italy", formation: "I Corps (Santini) to Adigrat", path: [[39.4, 14.75], [39.43, 14.5], [39.46, 14.3]] },
      ],
      battles: [
        { name: "Adwa entered", at: [38.9, 14.16], date: "1935-10-06", kind: "occupation", text: "At 10.30 a.m. on 6 October the II Battalion of the 84th Infantry enters Adwa.", source: `${HAMILTON}, p. 18` },
        { name: "Aksum entered", at: [38.72, 14.13], date: "1935-10-15", kind: "occupation", text: "On the morning of 15 October the III Native Brigade, with General Maravigna, enters Aksum.", source: `${HAMILTON}, p. 22` },
      ],
    },
    {
      date: "1935-11-08",
      source: DRAWN,
      front: { italy: ITALY(G.ITALY_N35), ethiopia: G.ETHIOPIA_N35 },
      moves: [{ force: "italy", formation: "Advance on Mekele", path: [[39.46, 14.28], [39.47, 13.95], [39.47, 13.6]] }],
      battles: [
        { name: "Gorrahei", at: [44.3, 6.85], date: "1935-11-06", kind: "occupation", text: "After days of bombing, Italian patrols find the fort abandoned late on 5 November and the two columns occupy it in the early hours of the next morning (Wikipedia gives 7 November).", source: `${HAMILTON}, p. 49` },
      ],
    },
    {
      date: "1935-12-15",
      source: DRAWN,
      front: { italy: ITALY(G.ITALY_N35), ethiopia: G.ETHIOPIA_N35 },
      moves: [{ force: "ethiopia", formation: "Ras Imru across the Tekezé", path: [[37.9, 13.55], [38.15, 13.8], [38.35, 13.95]] }],
      battles: [{ name: "Dembeguina Pass", at: [38.45, 13.95], date: "1935-12-15" }],
    },
    {
      date: "1936-02-10",
      source: DRAWN,
      front: { italy: ITALY(G.ITALY_F36), ethiopia: G.ETHIOPIA_F36 },
      moves: [{ force: "italy", formation: "I and III Corps on Amba Aradam", path: [[39.47, 13.52], [39.5, 13.42], [39.52, 13.36]] }],
      battles: [
        { name: "Genale Doria", at: [40.6, 5.1], date: "1936-01-12", to: "1936-01-16" },
        { name: "First Tembien (Warieu Pass)", at: [39.15, 13.65], date: "1936-01-20", to: "1936-01-24" },
        { name: "Amba Aradam", at: [39.52, 13.33], date: "1936-02-10", to: "1936-02-19" },
        { name: "Second Tembien", at: [39.0, 13.6], date: "1936-02-27", to: "1936-02-29" },
        { name: "Shire", at: [38.28, 14.1], date: "1936-02-29", to: "1936-03-02" },
      ],
    },
    {
      date: "1936-03-31",
      source: DRAWN,
      front: { italy: ITALY(G.ITALY_M36), ethiopia: G.ETHIOPIA_M36 },
      moves: [{ force: "italy", formation: "Eritrean Corps (Pirzio Biroli) from Korem to Dessie", path: [[39.52, 12.51], [39.58, 11.9], [39.62, 11.25]] }],
      battles: [
        { name: "Maychew", at: [39.54, 12.78], date: "1936-03-31" },
        { name: "The Ogaden", at: [43.5, 7.9], date: "1936-04-14", to: "1936-04-25" },
      ],
    },
    {
      date: "1936-05-05",
      source: DRAWN,
      front: { italy: ITALY(G.ITALY_Y36), ethiopia: G.ETHIOPIA_Y36 },
      moves: [{ force: "italy", formation: "The 'March of the Iron Will', Dessie to Addis Ababa", path: [[39.63, 11.13], [39.55, 10.3], [39.2, 9.6], [38.88, 9.2]] }],
      battles: [
        { name: "Addis Ababa entered", at: [38.75, 9.03], date: "1936-05-05", kind: "occupation", text: "Badoglio enters Addis Ababa at 4 p.m. on 5 May at the head of the vanguard.", source: `${HAMILTON}, p. 130` },
        { name: "Jijiga entered", at: [42.8, 9.35], date: "1936-05-05", kind: "occupation", text: "Graziani's mechanised column occupies Jijiga the same evening, after a march of some 120 miles.", source: `${HAMILTON}, p. 133` },
      ],
    },
    {
      date: "1936-05-10",
      source: `Drawn by hand: the Italian ground of 5 May with Harar (entered on the evening of 8 May), Dire Dawa (9 May) and the railway from Addis Ababa, along which a battalion of the 46th Infantry reached Dire Dawa at noon on 9 May (${HAMILTON}, p. 134); approximate, 30–60 km`,
      front: { italy: ITALY(G.ITALY_M10), ethiopia: G.ETHIOPIA_M10 },
      moves: [
        { force: "italy", formation: "Navarra's mechanised column, Harar to Dire Dawa", path: [[42.12, 9.31], [41.98, 9.45], [41.86, 9.6]] },
        { force: "italy", formation: "A battalion of the 46th Infantry by the railway to Dire Dawa", path: [[38.75, 9.03], [40.17, 8.98], [41.0, 9.3], [41.86, 9.6]] },
      ],
      battles: [
        { name: "Harar entered", at: [42.12, 9.31], date: "1936-05-08", kind: "occupation", text: "General Nasi's column enters Harar on the evening of 8 May, after three days in which the town had been given over to pillage.", source: `${HAMILTON}, p. 134` },
        { name: "Dire Dawa entered", at: [41.86, 9.6], date: "1936-05-09", kind: "occupation", text: "Navarra's column reaches Dire Dawa in the early hours of 9 May; at noon a battalion of the 46th Infantry arrives from Addis Ababa by the railway, joining the northern and southern fronts.", source: `${HAMILTON}, p. 134` },
      ],
    },
    {
      date: "1936-12-19",
      source: `The whole country drawn as Italy's after Ras Imru's surrender (${WIKI}); much of the countryside was never held, and the Patriots fought on`,
      front: { italy: ITALY(G.ITALY_D36) },
      moves: [],
      battles: [
        { name: "Ras Imru surrenders at the Gojeb", at: [36.4, 7.3], date: "1936-12-19", kind: "surrender", text: "Surrounded, Ras Imru gives himself up in December 1936; he is exiled to Italy and held until 1943.", source: `${SHIRREFF}, p. 8 (the month); ${WIKI} (the day and the place)` },
      ],
    },
    {
      date: "1937-02-19",
      source: `As in December 1936 (${WIKI})`,
      front: { italy: ITALY(G.ITALY_D36) },
      moves: [],
      battles: [],
    },
  ],
  hqs: [
    { force: "ethiopia", unit: "Haile Selassie's headquarters", kind: "command_post", name: "Haile Selassie's headquarters, Dessie", label: "Emperor (Dessie)", at: [39.63, 11.13], from: "1935-11-28", to: "1936-02-20", source: `Web only: ${WIKI} (the Emperor left Dessie on 20 February 1936; his move there at the end of November 1935 from ${MOCKLER}; the day, 28 November, not checked)` },
    { force: "ethiopia", unit: "Haile Selassie's headquarters", kind: "command_post", name: "Haile Selassie's headquarters, Korem", label: "Emperor (Korem)", at: [39.52, 12.51], from: "1936-03-03", to: "1936-03-19", source: `Web only: ${WIKI} (reached Korem on 3 March 1936; moved on to Amba Aia on 20 March, whose position we have not placed)` },
  ],
  bases: [
    { force: "italy", kind: "port", name: "Massawa, the Italian army's port of entry", label: "Massawa", at: [39.45, 15.61], source: `${HAMILTON}, p. 33 (the Army Service depot at Massawa)` },
  ],
  partisans: [
    {
      force: "arbegnoch",
      name: "Salale and Ankober: the Kassa brothers and Abebe Aregai",
      region: [[38.45, 9.95], [38.9, 10.15], [39.5, 10.0], [39.95, 9.7], [39.8, 9.4], [39.2, 9.3], [38.78, 9.1], [38.55, 9.3], [38.45, 9.6]],
      from: "1936-05",
      to: "1937-02-19",
      source: `${SHIRREFF}, pp. 8–9 (fighting went on in Ankober under Abebe Aregai and with Ras Kassa's sons, whose father's fief was Salale); the zone drawn by hand over the two districts and the approaches to the capital: schematic`,
      actions: [
        { date: "1936-07-28", to: "1936-07-30", at: [38.75, 9.03], kind: "ambush", name: "Attack on Addis Ababa", text: "Patriots led by the Kassa brothers, with Abebe Aregai's men, attack the Italian garrison of Addis Ababa and are beaten off.", source: WIKI },
      ],
    },
    {
      force: "arbegnoch",
      name: "The Patriots in the west, 1936",
      from: "1936-05",
      to: "1936-12-19",
      source: `${SHIRREFF}, p. 8 (fighting went on in the west under Ras Imru and the sons of Ras Kassa); ${WIKI}`,
      actions: [
        { date: "1936-06-26", to: "1936-06-27", at: [36.55, 9.09], kind: "ambush", name: "Lekemti", text: "Ethiopian fighters attack an Italian air expedition at Nekemte (Lekemti): twelve Italian officials, among them Vincenzo Magliocco and Antonio Locatelli, are killed and three aircraft destroyed.", source: `${WIKI}` },
      ],
    },
  ],
  civilians: [
    { kind: "bombed", name: "Dessie (marker set just east of the town)", at: [39.68, 11.18], date: "1935-12-06", text: "On 6 December Italian aircraft bombed Dessie, where the Emperor had his headquarters. The Italian-side account says the bombs fell on military buildings and on camps round the town; Addis Ababa reported that the town was undefended and that Red Cross hospitals had been hit. The marker sits a few km east of the town so as not to hide the headquarters marker.", source: `${HAMILTON}, p. 54` },
    { kind: "bombed", name: "Red Cross unit at Dolo", at: [42.07, 4.18], date: "1935-12-30", text: "A Red Cross unit was bombed at Dolo; days later an Egyptian ambulance was attacked at Bulale and an Egyptian medical unit at Degehabur.", source: `${WIKI} (citing Baudendistel, Between Bombs and Good Intentions, 2006)` },
    { kind: "bombed", name: "British Red Cross camp near Korem", at: [39.56, 12.45], date: "1936-03-04", text: "Low-flying Italian aircraft attacked a British Red Cross camp near Korem (Quoram).", source: `${WIKI} (citing Baudendistel, 2006)` },
    { kind: "bombed", name: "Harar", at: [42.12, 9.31], date: "1936-03-29", text: "Italian aircraft bombed Harar, which had been declared an open city.", source: "Wikipedia, 'Harar'" },
  ],
};

const scene: Scene = {
  id: "second-italo-abyssinian-war",
  kind: "operational",
  forces: recordById("second-italo-abyssinian-war")!.forces,
  sources: [
    { title: "The War in Abyssinia: A Brief Military History", author: "Edward Hamilton", year: 1936, kind: "published", page: "pp. 18, 22 (Adwa, Aksum), 33 (Massawa), 49 (Gorrahei), 54 (Dessie), 130 (Addis Ababa), 133–134 (Jijiga, Harar, Dire Dawa); written from the Italian side in 1936; read in the full text at archive.org" },
    { title: "Bare Feet and Bandoliers: Wingate, Sandford, the Patriots and the Liberation of Ethiopia", author: "David Shirreff", year: 2009, kind: "published", page: "pp. 8–9 (the resistance of 1936–37)" },
    { title: "Second Italo-Ethiopian War", kind: "web", url: "https://en.wikipedia.org/wiki/Second_Italo-Ethiopian_War" },
    { title: "The Ethiopian War 1935–1941 (Del Boca, 1969), Haile Selassie's War (Mockler, 2003), Between Bombs and Good Intentions (Baudendistel, 2006) and The Addis Ababa Massacre (Campbell, 2017), as cited by Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Second_Italo-Ethiopian_War" },
  ],
  summary:
    "On 3 October 1935 Italy invaded Ethiopia from Eritrea under De Bono, later Badoglio, and from Italian Somaliland under Graziani, with aircraft, tanks and, from December, mustard gas. The Ethiopian armies' counter-offensive of December 1935 was broken in the battles of early 1936; the last, at Maychew on 31 March, opened the way to Addis Ababa, which Badoglio entered on 5 May.",
  outcome:
    "Italian victory. Haile Selassie left for exile on 2 May 1936 and Mussolini proclaimed the empire on 9 May. Ras Imru's forces in the west fought on until December 1936 and Ras Desta's in the south until February 1937 (Shirreff, pp. 8–9). Italian and colonial losses are given as 8,231 dead (Rochat); Ethiopian deaths in the war are put at some 250,000–270,000.",
  aftermath:
    "Ethiopia was joined to Eritrea and Somaliland as Italian East Africa. The Patriots (Arbegnoch) kept up the war in the countryside; on 19 February 1937 an attempt on Graziani's life in Addis Ababa was followed by three days of reprisals against the city's people (Yekatit 12). British and Commonwealth forces with the Patriots freed the country in 1941, and Haile Selassie re-entered Addis Ababa on 5 May 1941.",
  civilians:
    "The Italian air force dropped mustard gas on soldiers and civilians alike, some 330 tons in four months by one count, and attacked Red Cross hospitals and ambulances. Del Boca, as cited by Wikipedia, counts 619 civilians killed in 1936, besides 453 labourers; the Ethiopian government's memorandum of 1946 claimed 17,800 women and children killed by bombing and far more in the occupation, figures Del Boca thinks too high. The reprisals of Yekatit 12 (19–21 February 1937) killed thousands of people in Addis Ababa: a few hundred by Italian accounts, 19,200 by Campbell (2017), 30,000 by Ethiopian ones. None of this is animated: the map marks the bombed places and the Red Cross units with their sourced text.",
  phases: [
    { date: "1935-10-03", title: "The invasion", text: "At 5 a.m. De Bono's three corps cross the Mareb from Eritrea; flank columns move in the western lowlands and the Danakil, and Graziani opens the southern front from Somaliland. Adigrat and Adwa fall within three days and Aksum on 15 October." },
    { date: "1935-11-08", title: "Mekele", text: "In the south Graziani's columns occupy Gorrahei, abandoned under bombing, early on 6 November (Hamilton, p. 49; 7 November in other accounts); in the north the Italian advance guard enters Mekele, abandoned since 27 October, on the 8th. De Bono is replaced by Badoglio on 14 November." },
    { date: "1935-12-15", title: "The Christmas offensive", text: "Ras Imru's 20,000 men cross the Tekezé and fight at the Dembeguina Pass; the Italians fall back from Shire to Aksum. Seyoum attacks in the Tembien. From 22 December Italian aircraft drop gas on Tigray, and on 28 December Mussolini authorises its general use." },
    { date: "1936-02-10", title: "Badoglio's offensive", text: "After the first battle of the Tembien (20–24 January) and Graziani's victory at Genale Doria in the south (12–16 January; Neghelli entered on the 19th), Badoglio attacks Mulugeta's army on Amba Aradam. It falls on the 19th; the second Tembien and Shire follow at the end of the month, and Amba Alagi falls." },
    { date: "1936-03-31", title: "Maychew", text: "The Emperor's own army attacks the Italian positions at Maychew and is beaten; aircraft harry its retreat, with gas at Lake Ashenge on 4 April. Starace's column reaches Gondar on 1 April, the Eritrean Corps Dessie on the 15th, and Graziani breaks the Ogaden defences between 14 and 25 April." },
    { date: "1936-05-05", title: "Addis Ababa", text: "Haile Selassie leaves by train for Djibouti on 2 May; at 4 p.m. on 5 May Badoglio enters Addis Ababa, and the same evening Graziani's column takes Jijiga (Hamilton, pp. 130, 133)." },
    { date: "1936-05-10", title: "Harar, Dire Dawa and the railway", text: "General Nasi's column enters Harar on the evening of 8 May and Navarra's reaches Dire Dawa early on the 9th; at noon a battalion of the 46th Infantry arrives there from Addis Ababa by the railway, and the northern and southern fronts are joined (Hamilton, p. 134). Mussolini proclaims the empire on 9 May. Resistance goes on: an Italian air party is attacked at Lekemti in June, and Patriots led by the Kassa brothers, with Abebe Aregai, attack Addis Ababa on 28–30 July." },
    { date: "1936-12-19", title: "Ras Imru surrenders", text: "Italian columns occupy Gore and Nekemte in the autumn. Ras Imru, surrounded, surrenders on 19 December and is exiled to Italy; Aberra and Asfawossen Kassa, persuaded to surrender, are shot at Fikke on the 21st (Shirreff, p. 8)." },
    { date: "1937-02-19", title: "Yekatit 12", text: "Ras Desta's last force is beaten at Gogetti; he is captured and shot later in February 1937, after this record ends (Shirreff, p. 9). In Addis Ababa Abraham Deboch and Mogos Asgedom throw grenades at Graziani; three days of reprisals against the city's people follow. The Patriots' war goes on until the liberation of 1941." },
  ],
  data,
};

export default scene;
