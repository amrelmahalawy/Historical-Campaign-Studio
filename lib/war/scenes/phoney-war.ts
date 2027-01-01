/*
  The Phoney War, October 1939 – April 1940 (spec §11, "Operational"): the
  quiet front between France and Germany after the Saar offensive, the
  British Expeditionary Force on the Belgian border, the headquarters on
  both sides, and the civilians of Alsace and Moselle sent away from the
  border.

  The record runs, as the list page has it, from October 1939 to April 1940;
  the Saar offensive (7–16 September 1939) is marked on the first phase as a
  battle just before it. Belgium, the Netherlands, Luxembourg, Switzerland
  and Italy were neutral: their ground is not shaded. The fronts are the
  1939 borders, traced by hand at about 10 km; the French ground inside
  Germany on 1 October 1939 is a sketch of the Saar gains (about 8 km deep),
  approximate. Rings over the sea are invisible (the fills are clipped to
  the land).
*/
import { recordById } from "../catalogue";
import type { LonLat, OperationalData, Scene } from "../types";
import { WESTERN_LAND } from "./geo/western-europe";
import { DE_BE, DE_CH, DE_LU, DE_NL, FR_BE, FR_DE, FR_LU, WF_RIVERS, cities, labels, rev, ring } from "./geo/g-western-front";

const ELLIS = "Ellis, The War in France and Flanders 1939–1940 (HMSO 1953)";
const SAAR_WP = "Wikipedia, 'Saar Offensive' (7–16 September 1939; the French withdrawal complete by 17 October, the German counter-attack of 16–17 October)";

/* --------------------------------------------------------------- pieces */

// The French gains in the Saar, 7–12 September 1939: the Warndt forest and the heights before Saarbrücken to the Blies (approximate, about 8 km deep).
const SAAR_GAINS: LonLat[] = [[6.72, 49.22], [6.78, 49.27], [6.9, 49.27], [7.0, 49.19], [7.12, 49.2], [7.25, 49.17], [7.38, 49.15], [7.42, 49.1]];
const FR_DE_SAAR: LonLat[] = [...FR_DE.slice(0, 2), ...SAAR_GAINS, ...FR_DE.slice(6)];

// From Basel round the Swiss border to the map's southern edge (46°N), then out to the Atlantic, round Brittany and Britain to the North Sea.
const FRANCE_SOUTH_AND_BRITAIN: LonLat[] = [[7.0, 47.45], [6.95, 47.3], [6.45, 46.95], [6.1, 46.45], [5.97, 46.2], [6.15, 46.15], [6.8, 46.4], [6.95, 46.0], [-1.6, 46.0], [-3.5, 46.6], [-5.0, 47.6], [-5.0, 55.0], [1.0, 55.0], [2.2, 52.5], [2.4, 51.4]];
// Germany: the North Sea coast to the Dollart; east, Austria (part of the Reich since 1938) along its borders with Italy and Yugoslavia to the map's
// edge at 15°E (the Protectorate of Bohemia and Moravia under German rule), then north to the Baltic and west along the coast, round Denmark (neutral) by its border.
const GERMAN_NORTH: LonLat[] = [[6.6, 54.0], [6.55, 53.75], [6.95, 53.4], [7.2, 53.25]];
const GERMAN_SOUTH_EAST: LonLat[] = [...DE_CH.slice(1), [11.0, 46.77], [11.5, 47.0], [12.2, 47.0], [12.4, 46.7], [13.0, 46.6], [13.7, 46.52], [14.55, 46.42], [14.98, 46.65], [14.98, 54.55], [12.5, 54.45], [11.3, 54.55], [10.2, 54.6], [9.9, 54.8], [9.4, 54.83], [8.65, 54.91], [8.3, 54.9], [7.5, 54.2]];

function allies(frDe: LonLat[]): LonLat[] {
  return ring(FR_BE, FR_LU, frDe, FRANCE_SOUTH_AND_BRITAIN);
}
function germany(frDe: LonLat[]): LonLat[] {
  return ring(GERMAN_NORTH, rev(DE_NL), rev(DE_BE), rev(DE_LU), frDe, GERMAN_SOUTH_EAST);
}

const BORDERS = `the 1939 borders, traced by hand at about 10 km; ${ELLIS}, ch. II (pp. 15–33)`;

const data: OperationalData = {
  bbox: { lon0: -5, lon1: 15, lat0: 46, lat1: 55 },
  view: { lon0: -2, lon1: 11, lat0: 46.5, lat1: 52.8 },
  land: WESTERN_LAND,
  rivers: WF_RIVERS,
  labels: labels("channel", "north", "england", "france", "belgium", "netherlands", "germany", "switzerland", "saar", "alsace", "ardennes"),
  cities: cities("London", "Paris", "Brussels", "Amsterdam", "Luxembourg", "Bern", "Lille", "Arras", "Metz", "Strasbourg", "Saarbrücken", "Koblenz", "Cologne", "Frankfurt", "Reims", "Sedan"),
  phases: [
    {
      date: "1939-10-01",
      source: `${BORDERS}; the French ground in the Saar after ${SAAR_WP}, approximate`,
      front: { allies: [allies(FR_DE_SAAR)], germany: [germany(FR_DE_SAAR)] },
      moves: [{ force: "allies", formation: "French 3rd and 4th Armies back to the Maginot Line", path: [[7.0, 49.24], [6.98, 49.12], [6.9, 48.98]] }],
      battles: [{ name: "Saar offensive", at: [6.95, 49.2], date: "1939-09-07", to: "1939-09-16" }],
    },
    {
      date: "1939-10-17",
      source: `${BORDERS}; ${SAAR_WP}`,
      front: { allies: [allies(FR_DE)], germany: [germany(FR_DE)] },
      moves: [{ force: "germany", formation: "German counter-attack in the Saar", path: [[7.05, 49.32], [7.02, 49.2]] }],
      battles: [{ name: "German counter-attack in the Saar", at: [7.0, 49.2], date: "1939-10-16", to: "1939-10-17" }],
    },
    {
      date: "1939-12-18",
      source: `${BORDERS}; the line did not move over the winter (${ELLIS}, ch. II)`,
      front: { allies: [allies(FR_DE)], germany: [germany(FR_DE)] },
      moves: [],
      battles: [{ name: "Air battle of the Heligoland Bight", kind: "air", at: [8.0, 53.85], date: "1939-12-18" }],
    },
    {
      date: "1940-01-10",
      source: `${BORDERS}; ${ELLIS}, p. 32`,
      front: { allies: [allies(FR_DE)], germany: [germany(FR_DE)] },
      moves: [],
      battles: [],
    },
    {
      date: "1940-04-09",
      source: `${BORDERS}; ${ELLIS}, ch. II`,
      front: { allies: [allies(FR_DE)], germany: [germany(FR_DE)] },
      moves: [],
      battles: [],
    },
  ],
  hqs: [
    { force: "allies", kind: "command_post", name: "General Gamelin's command post, Château de Vincennes", label: "Vincennes", at: [2.435, 48.843], from: "1939-10", to: "1940-04", source: "Wikipedia, 'Grand Quartier Général (1939–1940)' (Gamelin and his staff at Vincennes from the outbreak of war), citing Garçon, 'Travailler au Grand Quartier général des Forces Terrestres en 1939-1940', Revue historique des armées 248 (2007), pp. 71–81" },
    { force: "allies", name: "North-East Front HQ (General Georges), Château des Bondons, La Ferté-sous-Jouarre", label: "Georges", at: [3.13, 48.95], from: "1939-10", to: "1940-04", source: "Wikipedia, 'Grand Quartier Général (1939–1940)' (Georges's staff at La Ferté-sous-Jouarre from the outbreak of war, at the Château des Bondons), citing Garçon (2007)" },
    { force: "allies", name: "GQG, Château de Montry", label: "Montry", at: [2.83, 48.885], from: "1940-01-18", to: "1940-04", source: "Wikipedia, 'Grand Quartier Général (1939–1940)' (much of the reorganised GQG at the Rothschild château at Montry from 18 January 1940), citing Garçon (2007)" },
    { force: "allies", name: "BEF General Headquarters, near Arras", label: "BEF GHQ", at: [2.78, 50.29], from: "1939-10", to: "1940-04", source: `${ELLIS}, p. 17 (GHQ 'opened near Arras', its branches in villages around and in the town; the day is not given, shown from October 1939 when I Corps took over its line on the 3rd; position approximate)` },
  ],
  bases: [],
  civilians: [
    {
      kind: "evacuation",
      name: "The evacuation of the Bas-Rhin and Haut-Rhin",
      at: [[7.75, 48.58], [6.6, 47.9], [4.5, 47.0], [2.3, 46.4], [1.3, 46.0]],
      date: "1939-09-01",
      to: "1940-04-30",
      text: "Between 1 and 3 September 1939 the zone in front of the Maginot Line was emptied: about 275,000 Alsatians, Strasbourg's people among them, were sent to the south-west, most to the Dordogne (Strasbourg's to Périgueux) and the Haute-Vienne. Counts differ between sources. They were still there when this record ends; the route is schematic and runs on off the map.",
      source: "Mémorial de l'Alsace-Moselle (memorial-alsace-moselle.com), 'Evacuation'; Archives d'Alsace (Bas-Rhin), 'L'évacuation 1939–1940'",
    },
    {
      kind: "evacuation",
      name: "The evacuation of the Moselle border zone",
      at: [[6.18, 49.12], [4.5, 48.4], [2.0, 47.4], [0.34, 46.58]],
      date: "1939-09-01",
      to: "1940-04-30",
      text: "About 210,000 people of the Moselle (206,079 in the departmental archives' count, besides some 21,000 miners) were evacuated in the first days of September 1939, to the Charente-Inférieure and the Vienne. The route is schematic.",
      source: "Mémorial de l'Alsace-Moselle (memorial-alsace-moselle.com), 'Evacuation'; Département de la Moselle, 'Moselle déracinée' (moselle.fr)",
    },
  ],
};

const scene: Scene = {
  id: "phoney-war",
  kind: "operational",
  forces: recordById("phoney-war")!.forces,
  sources: [
    { title: "The War in France and Flanders 1939–1940", author: "L. F. Ellis", year: 1953, kind: "official", page: "ch. II, pp. 15–33 (GHQ near Arras and the BEF's line, p. 17; the Saar brigades, p. 20; the forced landing of 10 January, p. 32)", url: "https://www.ibiblio.org/hyperwar/UN/UK/UK-NWE-Flanders/UK-NWE-Flanders-2.html" },
    { title: "Grand Quartier Général (1939–1940); Saar Offensive; Phoney War; Battle of the Heligoland Bight (1939)", author: "Wikipedia", kind: "web", url: "https://en.wikipedia.org/wiki/Phoney_War" },
    { title: "Evacuation: Phony war and collapse, May–June 1940", author: "Mémorial de l'Alsace-Moselle", kind: "web", url: "https://www.memorial-alsace-moselle.com/?p=2145" },
  ],
  summary:
    "The months after France and Britain declared war on Germany on 3 September 1939, when little fighting happened in the west: after a brief French advance into the Saar, the armies faced each other across the Maginot Line and the West Wall through the winter, while the BEF dug in along the Belgian border.",
  outcome:
    "No decision. Germany used the winter to recast its plan of attack after its first orders fell into Belgian hands on 10 January 1940; the war in the west began in earnest in Norway on 9 April and in France and the Low Countries on 10 May 1940.",
  aftermath: "The German offensive of 10 May 1940 (Fall Gelb) broke through the Ardennes; France was defeated within six weeks.",
  civilians:
    "In the first days of September 1939 the French government evacuated the border zone in front of the Maginot Line: about 275,000 people from Alsace and 210,000 from the Moselle were sent to the south-west (Mémorial de l'Alsace-Moselle; counts differ by source). On the German side the Red Zone along the border was also cleared of its people. The map shows the French evacuation routes, schematically.",
  phases: [
    { date: "1939-10-01", title: "In the Saar", text: "French troops still hold the strip of the Saar they took between 7 and 12 September, a few kilometres deep, in front of Saarbrücken. Gamelin has ordered them back to the Maginot Line; the BEF takes over its first sector on the Belgian border on 3 October." },
    { date: "1939-10-17", title: "Back to the Maginot Line", text: "The last French troops leave German soil by 17 October as German troops retake the ground; the front settles on the border. The BEF's II Corps moves into the line on 12 October, east of Lille." },
    { date: "1939-12-18", title: "The winter", text: "Under arrangements made in November, British brigades take turns under French command in front of the Maginot forts in the Saar. Over the Heligoland Bight, German fighters shoot down more than half of a force of Wellington bombers sent against the German fleet." },
    { date: "1940-01-10", title: "The plans fall into Belgian hands", text: "A German aircraft lands by mistake in Belgium carrying orders for the offensive across Belgium; Hitler postpones the attack on 13 January, and over the following weeks the plan is recast to strike through the Ardennes." },
    { date: "1940-04-09", title: "The war moves north", text: "Germany invades Denmark and Norway (off this map). On the French border nothing has moved since October. By the end of April the BEF numbers 394,165 men, and by early May it has ten divisions in the field." },
  ],
  data,
};

export default scene;
