/*
  The Italian campaign, 10 July 1943 – 2 May 1945 (spec §11, "Operational";
  plan Task 8i2).

  The anchors are the three US Army official histories of the theatre, read
  on HyperWar with their maps: Garland and Smyth, Sicily and the Surrender of
  Italy (CMH 1965); Blumenson, Salerno to Cassino (CMH 1969); Fisher, Cassino
  to the Alps (CMH 1977). Places, dates and figures are theirs, with page or
  map numbers.

  The fronts are traced by hand at about 3–8 km, with the coast left to the
  land layer (the rings run over the sea and the fill is clipped to the
  land), so all of them are approximate:
  - 10 July and 17 August 1943: Sicily as in the Sicily scene (Garland and
    Smyth, map IV inset and the whole island on 17 August);
  - 7 October 1943: "The Situation at the Volturno, 7 October 1943",
    Blumenson map 3 (p. 189);
  - 22 January 1944: the main front is the line of 11 May from Fisher map I,
    which on 22 January differed by a few km at Cassino and the Garigliano;
    the Anzio beachhead is "Allied front line, 22 Jan" on Blumenson map V;
  - 11 May 1944: "Jumpoff, 11 May 1944", Fisher map I, and the Anzio
    beachhead also on Blumenson map VII ("Stalemate, Spring 1944");
  - 11 June 1944: west of Lake Bolsena "Approximate front, noon, 11 Jun",
    Fisher map VIII; east of it the text of p. 243 (Narni, Rieti, south of
    L'Aquila, Chieti, the coast seven miles south of Pescara), drawn through
    those places;
  - 25 August 1944: the "Arno River Line", Fisher map X;
  - 31 January 1945: "The Winter Line", Fisher map XIV;
  - 23 April 1945: the Po River line positions dated 22–23 April on Fisher
    map XVI, and west of Modena a line from Sarzana, which the 92d Division
    was closing on (p. 483), across the Apennines to Modena, entered on 23
    April; that western part is drawn, not traced, and is the roughest;
  - 2 May 1945: Army Group C's surrender took effect (pp. 521–524). All of
    Italy is shaded Allied except Venezia Giulia east of a line Tarvisio –
    Gorizia – Monfalcone, where Tito's Yugoslav partisans and the New
    Zealanders met at Trieste (p. 512); the Yugoslavs are no force of this
    record, so that ground is left unshaded.
  The Axis ground stops at Italy's 1939 frontier, drawn by hand from the maps
  (Fisher map XVI shows it in the north); Sardinia and Corsica are one ring.
  Pantelleria (Allied from June 1943) and the islands of the Kvarner and
  Dalmatia, Cres and Lošinj among them, are not shaded.
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import sicily from "./invasion-of-sicily";
import { ITALY_LAND } from "./geo/italian-campaign";
import { ring, rev } from "./geo/i2-helpers";
import { W, MS, E, KV, BORDER, PEC, SICILY_LOOP, SC, F_OCT, F_GUSTAV, ANZIO_22, ANZIO_MAY, F_JUNE, F_AUG, F_WINTER, F_PO, CUT } from "./geo/i2-italy-lines";

const GS = "Garland and Smyth, Sicily and the Surrender of Italy (CMH 1965)";
const BL = "Blumenson, Salerno to Cassino (CMH 1969)";
const FI = "Fisher, Cassino to the Alps (CMH 1977)";

/** Axis ground north of a front running west to east, the front's ends at sea between W[w-1]/W[w] and E[e-1]/E[e]. */
const axisNorth = (front: LonLat[], w: number, e: number) => ring(W.slice(0, w), front, E.slice(e), KV, rev(BORDER));
/** Allied ground south of that front, Sicily included. */
const alliedSouth = (front: LonLat[], w: number, e: number) => ring(front, rev(E.slice(0, e)), SICILY_LOOP, rev(W.slice(w)));

const AXIS_ALL = ring(W, MS, E, KV, rev(BORDER));
const S10 = sicily.data as OperationalData;
const SICILY_ALLIED_10 = S10.phases[0].front.allies;
const SICILY_AXIS_10 = S10.phases[0].front.axis;
const SICILY_ALLIED_17 = S10.phases[S10.phases.length - 1].front.allies;
const ALLIED_END = ring(BORDER.slice(0, PEC + 1), CUT, rev(E.slice(0, 28)), SICILY_LOOP, rev(W));

const data: OperationalData = {
  bbox: { lon0: 6.5, lon1: 19, lat0: 36.5, lat1: 47.2 },
  land: ITALY_LAND,
  rivers: [
    // The Volturno, the Garigliano–Rapido, the Arno and the Po, traced by hand from the maps; approximate.
    [[13.93, 41.02], [14.1, 41.08], [14.21, 41.1], [14.35, 41.18], [14.46, 41.2]],
    [[13.77, 41.22], [13.8, 41.33], [13.84, 41.45], [13.85, 41.55]],
    [[10.29, 43.68], [10.4, 43.71], [10.65, 43.68], [10.95, 43.73], [11.25, 43.77], [11.45, 43.76], [11.6, 43.6], [11.85, 43.5]],
    [[7.68, 45.07], [8.5, 45.1], [9.7, 45.05], [10.7, 44.95], [11.4, 44.97], [12.0, 44.95], [12.42, 44.95]],
  ],
  labels: [
    { text: "Tyrrhenian Sea", at: [11.5, 40.0], kind: "sea" },
    { text: "Adriatic Sea", at: [15.4, 43.2], kind: "sea" },
    { text: "Ionian Sea", at: [17.8, 37.8], kind: "sea" },
    { text: "Ligurian Sea", at: [8.6, 43.4], kind: "sea" },
    { text: "Sicily", at: [14.1, 37.55], kind: "region" },
    { text: "Sardinia", at: [9.0, 40.0], kind: "region" },
    { text: "Corsica", at: [9.05, 42.15], kind: "region" },
    { text: "Apennines", at: [13.6, 42.0], kind: "region" },
    { text: "Po valley", at: [10.4, 45.2], kind: "region" },
  ],
  cities: [
    { name: "Rome", at: [12.5, 41.9], capital: true },
    { name: "Naples", at: [14.25, 40.85] },
    { name: "Salerno", at: [14.77, 40.68] },
    { name: "Caserta", at: [14.33, 41.07] },
    { name: "Cassino", at: [13.83, 41.49] },
    { name: "Anzio", at: [12.63, 41.45] },
    { name: "Ortona", at: [14.4, 42.36] },
    { name: "Foggia", at: [15.55, 41.46] },
    { name: "Taranto", at: [17.23, 40.47] },
    { name: "Bari", at: [16.87, 41.12] },
    { name: "Brindisi", at: [17.94, 40.63] },
    { name: "Messina", at: [15.55, 38.19] },
    { name: "Palermo", at: [13.36, 38.12] },
    { name: "Cagliari", at: [9.11, 39.22] },
    { name: "Ajaccio", at: [8.74, 41.92] },
    { name: "Ancona", at: [13.51, 43.62] },
    { name: "Florence", at: [11.25, 43.77] },
    { name: "Rimini", at: [12.57, 44.06] },
    { name: "Bologna", at: [11.34, 44.49] },
    { name: "Genoa", at: [8.93, 44.41] },
    { name: "Milan", at: [9.19, 45.46] },
    { name: "Turin", at: [7.68, 45.07] },
    { name: "Verona", at: [10.99, 45.44] },
    { name: "Venice", at: [12.33, 45.44] },
    { name: "Trieste", at: [13.77, 45.65] },
  ],
  phases: [
    {
      date: "1943-07-10",
      source: `${GS}, map IV (inset) and map 1, as in the Sicily scene; the rest of Italy, Sardinia and Corsica Axis-held; approximate`,
      front: { allies: SICILY_ALLIED_10, axis: [AXIS_ALL, ...SICILY_AXIS_10, SC] },
      moves: [
        { force: "allies", formation: "US Seventh Army across western Sicily to Palermo", path: [[13.95, 37.15], [13.6, 37.45], [13.36, 38.06]] },
        { force: "allies", formation: "British Eighth Army up the east coast towards Catania", path: [[15.15, 36.9], [15.2, 37.2], [15.07, 37.42]] },
      ],
      battles: [
        { name: "The landings in Sicily", at: [14.6, 36.85], date: "1943-07-10", ref: "invasion-of-sicily", text: "The US Seventh and British Eighth Armies landed on Sicily's south-east corner; Palermo surrendered on 22 July.", source: `${GS}, map IV and pp. 253–254` },
      ],
    },
    {
      date: "1943-08-17",
      source: `${GS}, p. 416 (Messina entered, the whole of Sicily Allied); the mainland, Sardinia and Corsica Axis-held`,
      front: { allies: SICILY_ALLIED_17, axis: [AXIS_ALL, SC] },
      moves: [
        { force: "allies", formation: "British Eighth Army across the Strait of Messina and up the toe", path: [[15.6, 38.12], [15.75, 38.25], [16.05, 38.65], [16.25, 39.1]] },
        { force: "allies", formation: "US Fifth Army from the Salerno beachhead to the Volturno", path: [[14.9, 40.45], [14.75, 40.72], [14.45, 40.95], [14.3, 41.05]] },
        { force: "allies", formation: "British 1st Airborne Division from Taranto up the heel", path: [[17.23, 40.47], [17.6, 40.62], [17.94, 40.63]] },
        { force: "allies", formation: "Eighth Army up the east coast to Foggia", path: [[16.3, 39.6], [16.6, 40.5], [15.8, 41.2], [15.55, 41.46]] },
      ],
      battles: [
        { name: "Messina", kind: "occupation", at: [15.55, 38.19], date: "1943-08-17", text: "American patrols entered Messina early on 17 August; the Germans and Italians had ferried their troops to the mainland.", source: `${GS}, pp. 416–417` },
        { name: "Across the strait", at: [15.65, 38.11], date: "1943-09-03", text: "The British Eighth Army crossed the Strait of Messina and secured an easy lodgement in the toe.", source: `${BL}, pp. 53, 95` },
        { name: "Frascati bombed", kind: "air", at: [12.68, 41.81], date: "1943-09-08", text: "Kesselring's headquarters at Frascati was bombed and destroyed by Allied aircraft in a one-hour attack at noon on 8 September.", source: `${BL}, p. 68` },
        { name: "Salerno", at: [14.95, 40.45], date: "1943-09-09", to: "1943-09-16", text: "The Fifth Army landed in the Gulf of Salerno at H-hour, 0330, on 9 September, the day after Italy's armistice was announced; it held the beachhead against the German counterattacks, and on the 16th, with the Eighth Army's advance guards at Lagonegro, Vietinghoff gave up hope of destroying it.", source: `${BL}, pp. 74–76, 134` },
        { name: "Taranto", kind: "occupation", at: [17.23, 40.47], date: "1943-09-09", to: "1943-09-11", text: "3,600 men of the British 1st Airborne Division sailed into Taranto on 9 September, the day of the Salerno landings, and found no Germans there; two days later the division occupied Brindisi without opposition.", source: `${BL}, p. 95` },
        { name: "Rome occupied", kind: "occupation", at: [12.5, 41.9], date: "1943-09-10", text: "After two days of fighting with Italian troops, Kesselring became master of Rome. The King and Badoglio had fled to Pescara and on to Brindisi, which became the new capital.", source: `${GS}, p. 532` },
        { name: "Sardinia and Corsica", kind: "occupation", at: [9.11, 39.22], date: "1943-09-11", to: "1943-10-04", text: "The German 90th Panzer Grenadier Division began to leave Sardinia for Corsica on 11 September and was gone by the morning of the 18th, when Allied ships entered Cagliari. French troops were ferried to Corsica from 11 September, and the Germans finished evacuating it on 4 October.", source: `${BL}, pp. 152–153`, ref: "liberation-of-corsica" },
        { name: "Naples", kind: "occupation", at: [14.25, 40.85], date: "1943-10-01", text: "The US 82d Airborne Division moved into Naples on 1 October; on the Adriatic side the Eighth Army had the Foggia airfields by the same day.", source: `${BL}, pp. 165, 170` },
      ],
    },
    {
      date: "1943-10-07",
      source: `${BL}, map 3 ("The Situation at the Volturno, 7 October 1943"); traced by hand, approximate. Sardinia and Corsica Allied (pp. 152–153)`,
      front: { allies: [alliedSouth(F_OCT, 17, 16), SC], axis: [axisNorth(F_OCT, 17, 16)] },
      moves: [
        { force: "allies", formation: "Fifth Army across the Volturno to the Garigliano", path: [[14.2, 41.15], [14.0, 41.3], [13.85, 41.36]] },
        { force: "allies", formation: "Eighth Army across the Sangro to Ortona", path: [[14.95, 42.0], [14.6, 42.2], [14.4, 42.33]] },
      ],
      battles: [
        { name: "Termoli", at: [14.99, 42.0], date: "1943-10-03", to: "1943-10-04", text: "British Commandos ferried from Sicily landed at Termoli in the night of 2–3 October and captured the town; their hold stayed precarious until a brigade of the 78th Division came by sea the next night.", source: `${BL}, pp. 170–171` },
        { name: "Ortona", at: [14.4, 42.36], date: "1943-12-28", text: "The Canadians took Ortona on 28 December after a week of street fighting.", source: `${BL}, p. 259` },
      ],
    },
    {
      date: "1944-01-22",
      source: `${BL}, map V (Anzio, "Allied front line, 22 Jan"); the main front after ${FI}, map I, approximate for January`,
      front: { allies: [alliedSouth(F_GUSTAV, 17, 17), ANZIO_22, SC], axis: [axisNorth(F_GUSTAV, 17, 17), ANZIO_22] },
      moves: [
        { force: "allies", formation: "US VI Corps ashore at Anzio and Nettuno", path: [[12.5, 41.25], [12.6, 41.38], [12.66, 41.47]] },
        { force: "axis", formation: "German Fourteenth Army reserves against the beachhead", path: [[12.7, 41.85], [12.72, 41.72], [12.7, 41.62]] },
      ],
      battles: [
        { name: "Anzio", at: [12.63, 41.45], date: "1944-01-22", to: "1944-05-10", text: "VI Corps landed at Anzio and Nettuno on 22 January. By the spring it was held in a beachhead about fifteen miles deep and twenty-two miles along the coast, a second front south of Rome.", source: `${BL}, pp. 358–359 and map V; ${FI}, p. 4` },
        { name: "Monte Cassino abbey bombed", kind: "air", at: [13.81, 41.49], date: "1944-02-15", text: "Almost 600 tons of high explosive virtually demolished the monastery on 15 February. A civilian who had been inside said that about six monks and some 2,500 civilians, and no Germans, had been in it.", source: `${BL}, pp. 411–413` },
      ],
    },
    {
      date: "1944-05-11",
      source: `${FI}, map I ("Jumpoff, 11 May 1944"); ${BL}, map VII for the Anzio beachhead; traced by hand, approximate`,
      front: { allies: [alliedSouth(F_GUSTAV, 17, 17), ANZIO_MAY, SC], axis: [axisNorth(F_GUSTAV, 17, 17), ANZIO_MAY] },
      moves: [
        { force: "allies", formation: "French Expeditionary Corps through the Aurunci Mountains", path: [[13.8, 41.3], [13.65, 41.38], [13.5, 41.45]] },
        { force: "allies", formation: "2 Polish Corps on Monte Cassino", path: [[13.92, 41.55], [13.86, 41.52], [13.82, 41.5]] },
        { force: "allies", formation: "VI Corps breaks out of the beachhead", path: [[12.75, 41.55], [12.83, 41.62], [12.92, 41.7]] },
        { force: "allies", formation: "Fifth Army on Rome", path: [[12.75, 41.75], [12.6, 41.85], [12.5, 41.9]] },
      ],
      battles: [
        { name: "Monte Cassino", at: [13.81, 41.49], date: "1944-05-11", to: "1944-05-18", text: "At 1020 on 18 May the Polish lancers hoisted their standard over Monte Cassino, ending the fourth battle for it.", source: `${FI}, p. 78` },
        { name: "Rome", kind: "occupation", at: [12.5, 41.9], date: "1944-06-04", text: "The Fifth Army entered Rome on 4 June. On the 5th the Allied military governor found the city run by a well-organized arm of the Committee of National Liberation (CLN).", source: `${FI}, pp. 211–220, 234` },
      ],
    },
    {
      date: "1944-06-11",
      source: `${FI}, map VIII ("Approximate front, noon, 11 Jun") west of Lake Bolsena and p. 243 east of it; drawn by hand, approximate`,
      front: { allies: [alliedSouth(F_JUNE, 12, 17), SC], axis: [axisNorth(F_JUNE, 12, 17)] },
      moves: [
        { force: "allies", formation: "Fifth Army up the west coast towards Leghorn and the Arno", path: [[11.45, 42.5], [10.9, 43.0], [10.5, 43.55]] },
        { force: "allies", formation: "Eighth Army past Lake Trasimeno to Arezzo and Florence", path: [[12.1, 42.7], [11.9, 43.3], [11.4, 43.68]] },
        { force: "allies", formation: "2 Polish Corps up the Adriatic coast to Ancona", path: [[13.95, 43.05], [13.65, 43.45], [13.5, 43.58]] },
      ],
      battles: [
        { name: "Ancona", kind: "occupation", at: [13.51, 43.62], date: "1944-07-18", text: "The 2 Polish Corps enveloped and took Ancona on 18 July; a British supply convoy steamed into the port five days later.", source: `${FI}, pp. 278–279 and map IX (inset)` },
        { name: "Florence", kind: "occupation", at: [11.25, 43.77], date: "1944-08-03", to: "1944-08-04", text: "In the night of 3 August the 6th South African Armoured Division entered southern Florence. The Germans had blown every bridge over the Arno but the Ponte Vecchio, whose ends they blocked with demolished buildings.", source: `${FI}, p. 290` },
      ],
    },
    {
      date: "1944-08-25",
      source: `${FI}, map X ("Arno River Line", 25 August 1944); traced by hand, approximate`,
      front: { allies: [alliedSouth(F_AUG, 6, 21), SC], axis: [axisNorth(F_AUG, 6, 21)] },
      moves: [
        { force: "allies", formation: "Eighth Army up the Adriatic coast (Operation OLIVE)", path: [[12.95, 43.75], [12.8, 43.88], [12.62, 44.0]] },
        { force: "allies", formation: "Fifth Army over the Apennines towards Bologna", path: [[11.25, 43.85], [11.3, 44.05], [11.32, 44.25]] },
      ],
      battles: [
        { name: "Rimini", kind: "occupation", at: [12.57, 44.06], date: "1944-09-21", text: "A motorized patrol of the 3d Greek Mountain Brigade entered Rimini early on 21 September; three-quarters of the city lay in ruins.", source: `${FI}, p. 342` },
        { name: "Ravenna", kind: "occupation", at: [12.2, 44.42], date: "1944-12-04", text: "A partisan uprising had already driven the Germans from Ravenna when the Canadians entered on 4 December; the 900-man 28th Garibaldi Brigade then took its place in the Eighth Army's ranks.", source: `${FI}, p. 402` },
      ],
    },
    {
      date: "1945-01-31",
      source: `${FI}, map XIV ("The Winter Line, 31 January 1945"); traced by hand, approximate`,
      front: { allies: [alliedSouth(F_WINTER, 5, 23), SC], axis: [axisNorth(F_WINTER, 5, 23)] },
      moves: [
        { force: "allies", formation: "Eighth Army through the Argenta Gap", path: [[12.0, 44.45], [11.92, 44.55], [11.83, 44.63]] },
        { force: "allies", formation: "Fifth Army into the Po valley west of Bologna", path: [[10.95, 44.25], [11.1, 44.4], [11.25, 44.5]] },
      ],
      battles: [
        { name: "Bologna", kind: "occupation", at: [11.34, 44.49], date: "1945-04-21", text: "A battalion of the US 34th Division riding on tanks entered Bologna at 0851 on 21 April; all but a few German stragglers had gone. The Poles entered the same morning, and the Italian Legnano Group joined them.", source: `${FI}, p. 482` },
      ],
    },
    {
      date: "1945-04-23",
      source: `${FI}, map XVI (Po River line positions, 22–23 April) and p. 483 for the Ligurian flank; the line west of Modena drawn, not traced; approximate`,
      front: { allies: [alliedSouth(F_PO, 5, 24), SC], axis: [axisNorth(F_PO, 5, 24)] },
      moves: [
        { force: "allies", formation: "Fifth Army across the Po to Verona", path: [[10.95, 45.05], [10.98, 45.25], [10.99, 45.4]] },
        { force: "allies", formation: "Eighth Army across the Po and the Adige towards Venice", path: [[11.75, 44.95], [11.85, 45.2], [12.15, 45.42]] },
        { force: "allies", formation: "US 92d Division along the coast to Genoa", path: [[9.9, 44.12], [9.4, 44.3], [9.0, 44.4]] },
      ],
      battles: [
        { name: "Genoa", kind: "surrender", at: [8.93, 44.41], date: "1945-04-26", to: "1945-04-27", text: "Genoa's 4,000-man garrison surrendered to the partisans on 26 April; the US 473d Infantry entered the city unopposed early on the 27th.", source: `${FI}, p. 503` },
        { name: "Vicenza", kind: "occupation", at: [11.55, 45.55], date: "1945-04-28", text: "Answering the Allied call for a general uprising, partisans held Vicenza when the US 88th Division entered it on 28 April.", source: `${FI}, p. 505` },
        { name: "Milan", kind: "occupation", at: [9.19, 45.46], date: "1945-04-29", text: "American tanks entered Milan on 29 April, a city already in partisan hands.", source: `${FI}, p. 506` },
        { name: "Surrender at Caserta", kind: "surrender", at: [14.33, 41.07], date: "1945-04-29", text: "German plenipotentiaries signed the surrender of Army Group C at Caserta shortly after 1400 on 29 April, to take effect at noon GMT on 2 May.", source: `${FI}, pp. 521–524` },
      ],
    },
    {
      date: "1945-05-02",
      source: `${FI}, pp. 512, 521–524 (the surrender in force; Trieste); all of Italy but Venezia Giulia, approximate`,
      front: { allies: [ALLIED_END, SC] },
      moves: [{ force: "allies", formation: "2d New Zealand Division to Trieste", path: [[12.95, 45.68], [13.35, 45.78], [13.7, 45.68]] }],
      battles: [
        { name: "Turin", kind: "occupation", at: [7.68, 45.07], date: "1945-05-01", text: "French troops of the 27th Alpine Division met the US 442d Infantry at Turin on 1 May.", source: `${FI}, pp. 506–507`, ref: "alpes-maritimes" },
        { name: "Trieste", kind: "occupation", at: [13.77, 45.65], date: "1945-05-02", text: "The New Zealanders reached Trieste on 2 May to accept the surrender of a German garrison, and met Yugoslav partisans bent on holding the region.", source: `${FI}, p. 512` },
      ],
    },
  ],
  hqs: [
    { force: "axis", name: "Italian Sixth Army headquarters (Guzzoni), near Enna", label: "Sixth Army", at: [14.28, 37.57], from: "1943-07-10", to: "1943-07-11", source: `${GS}, pp. 84, 164` },
    { force: "allies", name: "Fifth Army command post, Caserta", label: "Fifth Army", unit: "Fifth Army", at: [14.33, 41.07], from: "1944-01-22", to: "1944-01-22", source: `${BL}, p. 386 (Clark returned to his command post at Caserta on 22 January)` },
    { force: "axis", name: "Army Group C command post (Kesselring), near Frascati", label: "Army Group C", unit: "Army Group C", at: [12.68, 41.81], from: "1944-05-11", to: "1944-05-17", source: `${FI}, pp. 56 (bombed in the first hours of the offensive, 11–12 May) and 84 (at Frascati on 17 May); the days after are not given` },
    { force: "axis", name: "Army Group C headquarters (Vietinghoff), Bolzano", label: "Army Group C", unit: "Army Group C", at: [11.35, 46.5], from: "1945-04-28", to: "1945-05-02", source: `${FI}, p. 520 (Vietinghoff's commanders met at his headquarters in Bolzano on 28 April); that it stayed there until the surrender took effect is inferred` },
    { force: "allies", name: "Allied Force Headquarters, Caserta", label: "AFHQ", at: [14.33, 41.07], from: "1945-04-29", to: "1945-05-02", source: `${FI}, pp. 521–524 (the surrender signed in the palace at Caserta on 29 April); its stay to 2 May is inferred` },
  ],
  bases: [],
  partisans: [
    {
      force: "italian-resistance",
      name: "Italian partisans behind the German front",
      from: "1944-06-01",
      to: "1945-04-30",
      source: `${FI}, pp. 251–252, 322, 402, 503–506`,
      actions: [
        { date: "1944-06-01", to: "1944-06-15", at: [11.2, 43.1], kind: "road", name: "Grosseto–Siena road cut", text: "By mid-June partisans had cut the vital lateral supply route from Grosseto to Siena, and sabotage had immobilized German telephone networks; the days are not given.", source: `${FI}, pp. 251–252` },
        { date: "1944-09-01", to: "1944-09-10", at: [10.2, 44.4], kind: "rail", name: "Railways and bridges behind the Fourteenth Army", text: "Almost every day before the Fifth Army's September attack some partisan band demolished a railroad, a bridge or a highway between the Ligurian coast and Highway 9; the days are inferred.", source: `${FI}, p. 322` },
      ],
    },
  ],
  civilians: [
    { kind: "bombed", name: "Naples", at: [14.25, 40.85], date: "1943-10-01", to: "1943-10-07", text: "Allied bombing had flattened industrial Naples, and the Germans had wrecked its port, water, power and transport before leaving. Half of its 800,000 people had fled to the countryside; those left had had little food for nearly ten days. Around noon on 7 October a delayed-fuze bomb in the post office killed or injured about thirty-five soldiers and as many civilians.", source: `${BL}, pp. 166–168` },
    { kind: "bombed", name: "Monte Cassino abbey", at: [13.81, 41.49], date: "1944-02-15", to: "1944-02-18", text: "About 2,500 civilian refugees were sheltering in the abbey when it was bombed on 15 February. The survivors who could walk left the ruins with the abbot at dawn on the 17th; in an interview the Germans filmed on the 18th, the abbot said the bombing had killed hundreds of innocent people.", source: `${BL}, pp. 405, 413–414` },
  ],
};

const scene: Scene = {
  id: "italian-campaign",
  kind: "operational",
  forces: recordById("italian-campaign")!.forces,
  sources: [
    {
      title: "Sicily and the Surrender of Italy (United States Army in World War II: The Mediterranean Theater of Operations)",
      author: "Albert N. Garland and Howard McGaw Smyth",
      year: 1965,
      kind: "official",
      page: "maps 1 and IV; pp. 84, 164, 253–254, 416–417, 532; read in the HyperWar edition",
      url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-Sicily/",
    },
    {
      title: "Salerno to Cassino (United States Army in World War II: The Mediterranean Theater of Operations)",
      author: "Martin Blumenson",
      year: 1969,
      kind: "official",
      page: "maps 3, V and VII; pp. 53, 68, 74–76, 94–95, 134, 152–153, 165–170, 259, 358–359, 386, 405, 411–414; read in the HyperWar edition",
      url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-Salerno/",
    },
    {
      title: "Cassino to the Alps (United States Army in World War II: The Mediterranean Theater of Operations)",
      author: "Ernest F. Fisher, Jr.",
      year: 1977,
      kind: "official",
      page: "maps I, VIII, IX, X, XIV and XVI; pp. 56, 78, 84, 211–220, 234, 243, 251–252, 278–279, 290, 292, 322, 342, 402, 482–483, 503–507, 512, 520–524; read in the HyperWar edition",
      url: "https://www.ibiblio.org/hyperwar/USA/USA-MTO-Cassino/",
    },
    { title: "Italian campaign (World War II)", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Italian_campaign_(World_War_II)" },
    { title: "Sant'Anna di Stazzema massacre", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Sant%27Anna_di_Stazzema_massacre" },
    { title: "Marzabotto massacre", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Marzabotto_massacre" },
  ],
  summary:
    "After Sicily the Allies invaded the Italian mainland in September 1943: the Eighth Army across the Strait of Messina on the 3rd, the Fifth Army at Salerno on the 9th, the day after Italy's armistice was announced. The Germans seized Rome and the north and fought a slow withdrawal up the peninsula from one defended line to the next: the Volturno, the Gustav Line at Cassino, the Trasimeno and Arno lines, and the Gothic Line in the northern Apennines. Anzio, Cassino and the Gothic Line cost both sides dearly, and the Allies reached the Po valley only in April 1945, when Army Group C collapsed and surrendered.",
  outcome:
    "Allied victory. Army Group C's surrender, signed at Caserta on 29 April 1945, took effect at noon on 2 May, the first surrender of a German army group in the war (Fisher, pp. 521–524). Rome fell on 4 June 1944, and Mussolini's Fascist republic collapsed with the German armies in April 1945. The Kingdom of Italy fought on the Allied side from October 1943.",
  aftermath:
    "In the north the Italian partisans had freed Genoa, Milan and other cities before the Allies arrived (Fisher, pp. 503–506). French troops in the north-west and Yugoslav partisans at Trieste pressed territorial claims, and the Venezia Giulia dispute outlasted the war (p. 512).",
  civilians:
    "The campaign was fought through Italy's towns. Naples was left wrecked, with half its people gone (Blumenson, pp. 166–168); some 2,500 refugees were sheltering in the abbey of Monte Cassino when it was bombed (pp. 405, 413). From 13 June 1944 German commanders were authorized to take ten-for-one reprisals against military-age civilians for every German soldier killed or wounded by partisans (Fisher, p. 251); as the front neared Florence that summer the Fourteenth Army's commander authorized, in one case, a reprisal executing twenty-six civilians (p. 292). At Sant'Anna di Stazzema on 12 August 1944 men of the 16th SS Panzer Grenadier Division killed about 560 villagers and refugees, and at Marzabotto, from 29 September to 5 October, the same division killed at least 770 civilians (Wikipedia, 'Sant'Anna di Stazzema massacre' and 'Marzabotto massacre'; see the Italian Civil War).",
  phases: [
    { date: "1943-07-10", title: "Sicily", text: "The Allies land in Sicily. On 25 July Mussolini is overthrown." },
    { date: "1943-08-17", title: "The armistice and Salerno", text: "Sicily is taken. The Eighth Army crosses to Calabria on 3 September; Italy's armistice is announced on the 8th, and on the 9th the Fifth Army lands at Salerno and British paratroops sail into Taranto. The Germans seize Rome; the King flees to Brindisi. Naples falls on 1 October." },
    { date: "1943-10-07", title: "The Volturno", text: "The Fifth Army stands on the Volturno, the Eighth at Termoli. Sardinia and Corsica are free. The Allies fight north through the winter to the Gustav Line; the Canadians take Ortona on 28 December." },
    { date: "1944-01-22", title: "Anzio and Cassino", text: "VI Corps lands at Anzio behind the Gustav Line but is held in its beachhead. The abbey of Monte Cassino is bombed on 15 February, and three battles for Cassino fail." },
    { date: "1944-05-11", title: "Diadem", text: "The Allied armies attack along the whole front. The French break through the mountains, the Poles take Monte Cassino on 18 May, VI Corps breaks out of Anzio, and the Fifth Army enters Rome on 4 June." },
    { date: "1944-06-11", title: "North of Rome", text: "The Germans fall back to the Trasimeno and Arno lines. The Poles take Ancona on 18 July; the South Africans enter Florence on 3–4 August. Partisan attacks behind the front grow, and so do the German reprisals." },
    { date: "1944-08-25", title: "The Gothic Line", text: "The Eighth Army attacks up the Adriatic coast and takes Rimini on 21 September; the Fifth Army breaks into the Apennines towards Bologna. The offensive stalls in the autumn rains; Ravenna falls in December." },
    { date: "1945-01-31", title: "The winter line", text: "The front stands through the winter. On 9 April the spring offensive opens; Bologna is entered on 21 April." },
    { date: "1945-04-23", title: "The Po", text: "The Allies cross the Po. Partisan uprisings free Genoa, Milan and other cities ahead of them. On 29 April German envoys sign the surrender at Caserta." },
    { date: "1945-05-02", title: "Surrender", text: "The surrender takes effect at noon on 2 May. The New Zealanders reach Trieste, where Yugoslav partisans have arrived first." },
  ],
  data,
};

export default scene;
