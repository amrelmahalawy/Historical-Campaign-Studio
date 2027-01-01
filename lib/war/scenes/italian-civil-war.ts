/*
  The Italian Civil War in the north, 8 September 1943 – 2 May 1945 (spec §11,
  "Operational"; plan Task 8i2): the partisans and the Kingdom of Italy's
  co-belligerent army against Mussolini's Italian Social Republic and the
  German occupiers.

  The map is the record's box (6.5–14°E, 43–47.2°N). The ground shaded is
  the ground the Germans and the Social Republic held behind the front; the
  fronts are those of the Italian campaign scene, from the US Army official
  histories (Fisher, Cassino to the Alps, maps X, XIV and XVI), traced by hand
  and approximate. South of the front the ground was held by the Allied
  armies, whose campaign is the parent record's; it is left unshaded here, as
  the Kingdom's government did not hold it until the Allied Military
  Government handed provinces back. On 8 September 1943 the north is shown
  as the Kingdom's: its armies garrisoned it, alongside Rommel's Army Group B
  (Garland and Smyth, pp. 522, 533–534). The partisans held no front; they
  are drawn as dated actions and places, as the sources give them.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import { NORTH_ITALY_LAND } from "./geo/italian-civil-war";
import { ring, rev } from "./geo/i2-helpers";
import { W, E, BORDER, F_AUG, F_WINTER, F_PO } from "./geo/i2-italy-lines";

const GS = "Garland and Smyth, Sicily and the Surrender of Italy (CMH 1965)";
const FI = "Fisher, Cassino to the Alps (CMH 1977)";

// The 1939 frontier as far as the box's east edge (14°E), and down that edge to the sea south of Istria.
const TO_EDGE = BORDER.findIndex(([x, y]) => x === 13.95 && y === 46.2);
const FRONTIER: LonLat[] = [...BORDER.slice(0, TO_EDGE + 1), [14.0, 46.1]];
const EAST_EDGE: LonLat[] = [[14.0, 44.8]];
// The box's south edge (43°N), across the peninsula at sea to sea.
const SOUTH_EDGE: LonLat[] = [[10.45, 43.0], [13.95, 43.0]];

/** All of Italy inside the box. */
const NORTH = ring(W.slice(0, 8), SOUTH_EDGE, E.slice(19, 32), EAST_EDGE, rev(FRONTIER));
/** The ground north of a front from the Italian campaign scene (same split points as there). */
const north = (front: LonLat[], w: number, e: number) => ring(W.slice(0, w), front, E.slice(e, 32), EAST_EDGE, rev(FRONTIER));

const data: OperationalData = {
  bbox: { lon0: 6.5, lon1: 14, lat0: 43, lat1: 47.2 },
  land: NORTH_ITALY_LAND,
  rivers: [
    // The Arno and the Po, traced by hand; approximate.
    [[10.29, 43.68], [10.4, 43.71], [10.65, 43.68], [10.95, 43.73], [11.25, 43.77], [11.45, 43.76], [11.6, 43.6], [11.85, 43.5]],
    [[7.68, 45.07], [8.5, 45.1], [9.7, 45.05], [10.7, 44.95], [11.4, 44.97], [12.0, 44.95], [12.42, 44.95]],
  ],
  labels: [
    { text: "Ligurian Sea", at: [8.7, 43.5], kind: "sea" },
    { text: "Adriatic Sea", at: [13.2, 44.3], kind: "sea" },
    { text: "Po valley", at: [10.4, 45.25], kind: "region" },
    { text: "Apennines", at: [11.0, 44.15], kind: "region" },
    { text: "Alps", at: [9.3, 46.25], kind: "region" },
  ],
  cities: [
    { name: "Milan", at: [9.19, 45.46] },
    { name: "Turin", at: [7.68, 45.07] },
    { name: "Genoa", at: [8.93, 44.41] },
    { name: "La Spezia", at: [9.82, 44.1] },
    { name: "Bologna", at: [11.34, 44.49] },
    { name: "Florence", at: [11.25, 43.77] },
    { name: "Ravenna", at: [12.2, 44.42] },
    { name: "Rimini", at: [12.57, 44.06] },
    { name: "Verona", at: [10.99, 45.44] },
    { name: "Vicenza", at: [11.55, 45.55] },
    { name: "Venice", at: [12.33, 45.44] },
    { name: "Trieste", at: [13.77, 45.65] },
    { name: "Bolzano", at: [11.35, 46.5] },
    { name: "Salò", at: [10.52, 45.6] },
    { name: "Brescia", at: [10.22, 45.54] },
    { name: "Como", at: [9.08, 45.81] },
  ],
  phases: [
    {
      date: "1943-09-08",
      source: `${GS}, pp. 522, 532–534: Italy's armistice announced; the north still garrisoned by the Italian army, with Rommel's Army Group B among it; drawn to the 1939 frontier, approximate`,
      front: { kingdom: [NORTH] },
      moves: [
        { force: "axis", formation: "German 44th Infantry Division from the Brenner to Bolzano and Bologna", path: [[11.5, 47.0], [11.35, 46.55], [11.2, 45.9], [11.3, 45.0], [11.34, 44.55]] },
      ],
      battles: [
        { name: "The fleet leaves La Spezia", kind: "occupation", at: [9.82, 44.1], date: "1943-09-08", to: "1943-09-09", text: "The main part of the Italian fleet escaped from La Spezia to surrender to the Allies. The Germans seized the port, captured the Italian XVI Corps' staff and executed several naval captains who had scuttled ships they could not get out.", source: `${GS}, pp. 532–533` },
        { name: "Bolzano and Bologna seized", kind: "occupation", at: [11.34, 44.49], date: "1943-09-09", text: "The German 44th Infantry Division overran the Italian XXXV Corps headquarters at Bolzano on 9 September and occupied Bologna the same day; German railwaymen took over the railways of the north the next evening.", source: `${GS}, p. 533` },
      ],
    },
    {
      date: "1943-09-12",
      source: `${GS}, pp. 533–534 (the German takeover of the north, easier than OKW had expected; Italian troops disarmed and sent to Germany); the whole box shown held, approximate`,
      front: { axis: [NORTH] },
      moves: [],
      battles: [
        { name: "Florence", kind: "occupation", at: [11.25, 43.77], date: "1944-08-03", to: "1944-08-04", text: "The 6th South African Armoured Division entered southern Florence in the night of 3 August; the Germans had blown every bridge over the Arno but the Ponte Vecchio. Facing a hostile city, the Fourteenth Army's commander had authorized in one case the execution of twenty-six civilians as a reprisal.", source: `${FI}, pp. 290, 292` },
      ],
    },
    {
      date: "1944-08-25",
      source: `${FI}, map X ("Arno River Line", 25 August 1944); traced by hand, approximate`,
      front: { axis: [north(F_AUG, 6, 21)] },
      moves: [{ force: "kingdom", formation: "Italian Cremona Combat Group takes over a Canadian sector by the Reno (January 1945)", path: [[12.4, 44.2], [12.25, 44.4], [12.2, 44.55]] }],
      battles: [
        { name: "Rimini", kind: "occupation", at: [12.57, 44.06], date: "1944-09-21", text: "A patrol of the 3d Greek Mountain Brigade entered Rimini early on 21 September; three-quarters of the city lay in ruins.", source: `${FI}, p. 342` },
        { name: "Ravenna", kind: "occupation", at: [12.2, 44.42], date: "1944-12-04", text: "A partisan uprising had already driven the Germans from Ravenna when the Canadians entered on 4 December; the 900-man 28th Garibaldi Brigade then joined the Eighth Army.", source: `${FI}, pp. 402–403` },
      ],
    },
    {
      date: "1945-01-31",
      source: `${FI}, map XIV ("The Winter Line, 31 January 1945"); traced by hand, approximate`,
      front: { axis: [north(F_WINTER, 5, 23)] },
      moves: [{ force: "kingdom", formation: "Italian Legnano Combat Group on the Fifth Army's right, into Bologna", path: [[11.5, 44.25], [11.42, 44.38], [11.36, 44.46]] }],
      battles: [
        { name: "Bologna", kind: "occupation", at: [11.34, 44.49], date: "1945-04-21", text: "The US 34th Division entered Bologna at 0851 on 21 April; the Poles followed the same morning, and the Italian Legnano Combat Group joined them.", source: `${FI}, p. 482` },
      ],
    },
    {
      date: "1945-04-23",
      source: `${FI}, map XVI (Po River line, 22–23 April) and p. 483; west of Modena drawn, not traced; approximate`,
      front: { axis: [north(F_PO, 5, 24)] },
      moves: [
        { force: "kingdom", formation: "Italian Cremona Combat Group across the Po near the coast", path: [[12.2, 44.75], [12.25, 44.95], [12.22, 45.15]] },
        { force: "kingdom", formation: "Italian Legnano Combat Group north to Brescia", path: [[11.0, 45.1], [10.6, 45.35], [10.3, 45.5]] },
      ],
      battles: [
        { name: "Genoa", kind: "surrender", at: [8.93, 44.41], date: "1945-04-26", to: "1945-04-27", text: "Genoa's 4,000-man German garrison surrendered to the partisans on 26 April; American troops entered early on the 27th.", source: `${FI}, p. 503` },
        { name: "Vicenza", kind: "occupation", at: [11.55, 45.55], date: "1945-04-28", text: "Partisans, answering the Allied call for a general uprising, held Vicenza when the US 88th Division entered it on 28 April.", source: `${FI}, p. 505` },
        { name: "Lecco", kind: "surrender", at: [9.4, 45.85], date: "1945-04-28", text: "The staff of Graziani's Ligurian Army, under his German deputy Pemsel, fought through the partisans to Lecco; surrounded there and unwilling to surrender to irregulars, Pemsel held out until US armour arrived on 28 April. Graziani himself had taken refuge in an SS strongpoint near Cernobbio.", source: `${FI}, p. 506` },
        { name: "Mussolini captured", kind: "raid", at: [9.28, 46.13], date: "1945-04-27", to: "1945-04-28", text: "Partisans of the 52nd Garibaldi Brigade captured Mussolini near Dongo on Lake Como on 27 April. He was shot the next day at Giulino di Mezzegra, and on 29 April his body was put on display in Piazzale Loreto in Milan.", source: "Wikipedia, 'Death of Benito Mussolini'" },
        { name: "Milan", kind: "occupation", at: [9.19, 45.46], date: "1945-04-29", text: "American tanks entered Milan on 29 April, a city already in the hands of the partisans.", source: `${FI}, p. 506` },
      ],
    },
    {
      date: "1945-05-02",
      source: `${FI}, pp. 512, 521–524 (Army Group C's surrender in force at noon on 2 May; Graziani's Ligurian Army had surrendered to IV Corps)`,
      front: {},
      moves: [],
      battles: [
        { name: "Turin", kind: "occupation", at: [7.68, 45.07], date: "1945-05-01", text: "The US 442d Infantry took Turin; French troops of the 27th Alpine Division arrived there on 1 May.", source: `${FI}, pp. 506–507` },
        { name: "The surrender", kind: "surrender", at: [11.35, 46.5], date: "1945-05-02", text: "The surrender signed at Caserta on 29 April took effect at noon on 2 May. Graziani, Mussolini's last defence minister, was in Fifth Army custody.", source: `${FI}, pp. 512, 521–524` },
      ],
    },
  ],
  hqs: [
    { force: "axis", name: "Army Group C headquarters (Vietinghoff), Recoaro", label: "Army Group C", unit: "Army Group C", at: [11.23, 45.7], from: "1945-04-22", to: "1945-04-27", source: `${FI}, p. 517 (at Recoaro on 22 April); the move to Bolzano by the 28th is from p. 520, the day it left Recoaro is not given` },
    { force: "axis", name: "Army Group C headquarters (Vietinghoff), Bolzano", label: "Army Group C", unit: "Army Group C", at: [11.35, 46.5], from: "1945-04-28", to: "1945-05-02", source: `${FI}, p. 520 (his commanders met at his headquarters in Bolzano on 28 April); its stay to the surrender is inferred` },
  ],
  bases: [],
  partisans: [
    {
      force: "italian-resistance",
      name: "Partisan brigades of the CLN and CLNAI",
      from: "1943-09-08",
      to: "1945-05-02",
      source: `${FI}, pp. 251–252, 322, 402–403, 458, 503–506`,
      actions: [
        { date: "1944-06-01", to: "1944-06-15", at: [11.2, 43.1], kind: "road", name: "Grosseto–Siena road cut", text: "By mid-June 1944 sabotage had cut the Germans' long-distance and even local telephone lines, and near Siena the partisans cut the lateral supply road from Grosseto; the days are not given.", source: `${FI}, pp. 251–252` },
        { date: "1944-09-01", to: "1944-09-10", at: [10.2, 44.4], kind: "rail", name: "Railways and bridges behind the Fourteenth Army", text: "Almost every day before the Fifth Army's September attack some partisan band demolished a railroad, a bridge or a highway between the Ligurian coast and Highway 9; the days are inferred.", source: `${FI}, p. 322` },
      ],
    },
  ],
};

const scene: Scene = {
  id: "italian-civil-war",
  kind: "operational",
  forces: recordById("italian-civil-war")!.forces,
  sources: [
    {
      title: "Sicily and the Surrender of Italy (United States Army in World War II: The Mediterranean Theater of Operations)",
      author: "Albert N. Garland and Howard McGaw Smyth",
      year: 1965,
      kind: "official",
      page: "pp. 522, 532–534; read in the HyperWar edition",
      url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-Sicily/",
    },
    {
      title: "Cassino to the Alps (United States Army in World War II: The Mediterranean Theater of Operations)",
      author: "Ernest F. Fisher, Jr.",
      year: 1977,
      kind: "official",
      page: "maps X, XIV and XVI; pp. 3, 251–252, 290, 292, 322, 374, 342, 402–403, 415, 419, 458, 482–483, 503–507, 512, 517, 520–524; read in the HyperWar edition",
      url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-Cassino/",
    },
    { title: "Italian Civil War", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Italian_Civil_War" },
    { title: "Italian Social Republic", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Italian_Social_Republic" },
    { title: "Death of Benito Mussolini", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Death_of_Benito_Mussolini" },
    { title: "Sant'Anna di Stazzema massacre", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Sant%27Anna_di_Stazzema_massacre" },
    { title: "Marzabotto massacre", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Marzabotto_massacre" },
  ],
  summary:
    "After the armistice of 8 September 1943 the Germans disarmed the Italian army in the north within days (Garland and Smyth, pp. 533–534) and freed Mussolini (Fisher, p. 3); on 23 September the Italian Social Republic was proclaimed with him at its head, its de facto capital Salò on Lake Garda, kept alive by Hitler's will (Fisher, p. 374). Against it and the occupiers rose the partisans, organized under the Committees of National Liberation (CLN, and in the north the CLNAI); the King's government in the south raised a co-belligerent army whose combat groups fought beside the Allies. The war in the north was fought by bands in the mountains, by sabotage behind the front, and by reprisal and counter-reprisal; it ended in April 1945 with a general uprising as the German armies collapsed.",
  outcome:
    "Victory of the Resistance and the Allies. Partisans freed Genoa, Milan and other northern cities before the Allied armies arrived (Fisher, pp. 503–506); Mussolini was captured and shot on 27–28 April 1945; the Social Republic's army surrendered with the Germans, whose surrender took effect on 2 May (pp. 512, 521–524).",
  aftermath:
    "In the last days of April, as the Allies raced for the Alps, the partisans held much of the north; French claims in the western Alps and Yugoslav claims at Trieste clouded the victory (Fisher, p. 512). Wikipedia's 'Italian Civil War' gives, from German figures for December 1943 – February 1945, 30,209 partisans killed and 22,028 captured, and from Italian postwar figures 28,368 partisans killed.",
  civilians:
    "From 13 June 1944 German commanders were authorized to take ten-for-one reprisals against military-age civilians for every German soldier killed or wounded by partisans (Fisher, p. 251). At Sant'Anna di Stazzema on 12 August 1944 men of the 16th SS Panzer Grenadier Division, with Italian Fascists of the Black Brigades, killed about 560 villagers and refugees, more than 100 of them children; at Marzabotto, from 29 September to 5 October 1944, the same division killed at least 770 civilians (Wikipedia, 'Sant'Anna di Stazzema massacre' and 'Marzabotto massacre'). In Milan on 10 August 1944 Fascist militia shot fifteen anti-Fascists in Piazzale Loreto as a reprisal (Wikipedia, 'Italian Civil War'). Wikipedia's 'Italian Civil War' gives about 124,000 civilian deaths in Italy after the armistice, 42,600 of them in air raids.",
  phases: [
    { date: "1943-09-08", title: "The armistice", text: "Italy's armistice is announced. The fleet sails from La Spezia; the Germans seize Bolzano and Bologna and disarm the Italian army." },
    { date: "1943-09-12", title: "The Social Republic", text: "The Germans free Mussolini, and on 23 September the Italian Social Republic is proclaimed. Partisan bands form in the mountains. By the summer of 1944 sabotage is cutting German supply lines, and the Germans answer with reprisals." },
    { date: "1944-08-25", title: "The Gothic Line", text: "The Allies attack the Gothic Line. Some 130,000 men join the partisans in the hope of early liberation; the offensive stalls, and discouragement and enemy counteraction thin their ranks. Ravenna rises and is freed in December." },
    { date: "1945-01-31", title: "The last winter", text: "About 50,000 hard-core partisans hold out through the winter, supplied from the air. The Italian combat groups stand in the Allied line; the Legnano group enters Bologna on 21 April." },
    { date: "1945-04-23", title: "The insurrection", text: "As the Allies cross the Po the partisans rise. Genoa's garrison surrenders to them on 26 April and Milan is in their hands; Mussolini is caught at Dongo and shot on the 28th." },
    { date: "1945-05-02", title: "The end", text: "The German surrender takes effect at noon on 2 May; the Social Republic's last army has surrendered." },
  ],
  data,
};

export default scene;
