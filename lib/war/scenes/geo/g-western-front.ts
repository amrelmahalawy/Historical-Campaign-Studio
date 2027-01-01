/**
 * Shared pieces for the Western Front records of batch 8g (Phoney War,
 * Battle of France, Northern France, Southern France, Central Europe,
 * Western Front 1944–45): the 1939 borders, the main rivers, towns and
 * labels, and two helpers.
 *
 * Borders and rivers are traced by hand at about 10 km from the Natural
 * Earth 1:50m sheets and the Times Atlas, generalised; they are a map's
 * base, not a survey. The land itself is `WESTERN_LAND` (geo/western-europe.ts).
 */
import type { LonLat, MapLabel, Region } from "../../types";

/** Joins line pieces into one ring, dropping a point repeated where two pieces meet and a last point that closes on the first. */
export function ring(...parts: LonLat[][]): LonLat[] {
  const out: LonLat[] = [];
  for (const part of parts)
    for (const p of part) {
      const last = out[out.length - 1];
      if (!last || last[0] !== p[0] || last[1] !== p[1]) out.push(p);
    }
  const [a, z] = [out[0], out[out.length - 1]];
  if (out.length > 1 && a[0] === z[0] && a[1] === z[1]) out.pop();
  return out;
}

/** A line run backwards. */
export const rev = (line: LonLat[]): LonLat[] => [...line].reverse();

const inside = (p: LonLat, r: Region) => p[0] >= r.lon0 && p[0] <= r.lon1 && p[1] >= r.lat0 && p[1] <= r.lat1;

/** The items whose point lies in the box. */
export function inBox<T extends { at: LonLat }>(list: readonly T[], box: Region): T[] {
  return list.filter((x) => inside(x.at, box));
}

/* ------------------------------------------------------- 1939 borders */

/** France–Belgium, from the coast at Bray-Dunes to the Luxembourg tripoint near Longwy. */
export const FR_BE: LonLat[] = [[2.55, 51.09], [2.6, 50.95], [2.65, 50.82], [2.88, 50.7], [3.13, 50.78], [3.25, 50.7], [3.26, 50.61], [3.43, 50.5], [3.6, 50.45], [3.68, 50.4], [4.0, 50.33], [4.15, 50.27], [4.15, 50.13], [4.25, 49.98], [4.45, 49.94], [4.67, 49.98], [4.83, 50.15], [4.88, 50.1], [4.85, 49.93], [5.07, 49.79], [5.4, 49.62], [5.8, 49.54]];
/** France–Luxembourg, Longwy to Schengen. */
export const FR_LU: LonLat[] = [[5.8, 49.54], [5.98, 49.46], [6.37, 49.47]];
/** France–Germany, Schengen to Basel: the Saar border, the Lauter, then the Rhine. */
export const FR_DE: LonLat[] = [[6.37, 49.47], [6.55, 49.4], [6.72, 49.22], [6.9, 49.19], [7.0, 49.13], [7.07, 49.11], [7.42, 49.1], [7.6, 49.07], [7.95, 49.04], [8.2, 48.97], [8.0, 48.8], [7.8, 48.58], [7.7, 48.3], [7.58, 48.03], [7.55, 47.8], [7.58, 47.58]];
/** France–Switzerland, Basel to Mont Dolent (the Jura, Geneva, the Chablais). */
export const FR_CH: LonLat[] = [[7.58, 47.58], [7.0, 47.45], [6.95, 47.3], [6.45, 46.95], [6.1, 46.45], [5.97, 46.2], [6.15, 46.15], [6.8, 46.4], [7.04, 45.92]];
/** France–Italy, Mont Dolent to Menton. */
export const FR_IT: LonLat[] = [[7.04, 45.92], [6.88, 45.68], [7.1, 45.25], [6.72, 44.93], [6.9, 44.42], [7.65, 44.15], [7.53, 43.78]];
/** Germany (with Austria from 1938) and Switzerland, Basel east to the Reschen pass. */
export const DE_CH: LonLat[] = [[7.58, 47.58], [8.2, 47.6], [8.6, 47.65], [9.2, 47.65], [9.55, 47.55], [9.6, 47.05], [10.1, 46.85], [10.45, 46.85]];
/** Austria's southern border, Reschen to Radkersburg (Italy, then Yugoslavia). */
export const AT_SOUTH: LonLat[] = [[10.45, 46.85], [11.0, 46.77], [11.5, 47.0], [12.2, 47.0], [12.4, 46.7], [13.0, 46.6], [13.7, 46.52], [14.55, 46.42], [15.0, 46.65], [16.0, 46.7]];
/** Germany–Luxembourg, Schengen to Ouren. */
export const DE_LU: LonLat[] = [[6.37, 49.47], [6.5, 49.71], [6.42, 49.81], [6.2, 49.93], [6.13, 50.13]];
/** Germany–Belgium (the 1920 border, Eupen–Malmédy Belgian), Ouren to Vaals. */
export const DE_BE: LonLat[] = [[6.13, 50.13], [6.4, 50.33], [6.35, 50.48], [6.2, 50.55], [6.02, 50.75]];
/** Germany–Netherlands, Vaals to the Dollart. */
export const DE_NL: LonLat[] = [[6.02, 50.75], [6.08, 50.92], [5.9, 51.05], [6.17, 51.17], [6.22, 51.36], [6.1, 51.5], [6.05, 51.7], [5.95, 51.8], [6.17, 51.86], [6.4, 51.83], [6.7, 51.9], [6.82, 52.12], [7.05, 52.25], [7.07, 52.6], [7.2, 52.95], [7.2, 53.25]];
/** The Pyrenees and the Bay of Biscay coast (offshore), Mediterranean to Brittany, as on SHAEF's map. */
export const PYRENEES_BISCAY: LonLat[] = [[3.2, 42.5], [1.5, 42.5], [0.7, 42.65], [0.0, 42.7], [-0.7, 42.85], [-1.4, 43.05], [-1.78, 43.37], [-2.0, 44.5], [-2.6, 46.5], [-3.5, 47.3]];

/* ------------------------------------------------------------- rivers */

export const WF_RIVERS: LonLat[][] = [
  // Rhine, Lake Constance to the Hook of Holland (Waal)
  [[8.86, 47.66], [8.63, 47.7], [8.21, 47.62], [7.59, 47.56], [7.58, 48.03], [7.8, 48.58], [8.18, 48.97], [8.33, 49.03], [8.44, 49.32], [8.46, 49.49], [8.37, 49.63], [8.36, 49.86], [8.27, 50.0], [7.9, 49.97], [7.77, 50.06], [7.6, 50.36], [7.23, 50.58], [7.1, 50.74], [6.96, 50.94], [6.77, 51.23], [6.73, 51.43], [6.62, 51.66], [6.25, 51.83], [6.1, 51.86], [5.86, 51.85], [5.3, 51.82], [4.97, 51.83], [4.5, 51.9], [4.12, 51.98]],
  // Neder Rijn and Lek
  [[6.1, 51.86], [5.9, 51.98], [5.66, 51.96], [5.3, 51.95], [4.85, 51.93], [4.5, 51.9]],
  // Meuse (Maas)
  [[5.6, 47.95], [5.7, 48.36], [5.59, 48.76], [5.54, 48.89], [5.38, 49.16], [5.19, 49.49], [4.94, 49.7], [4.72, 49.77], [4.74, 49.88], [4.83, 50.14], [4.91, 50.26], [4.87, 50.47], [5.24, 50.52], [5.58, 50.64], [5.69, 50.85], [5.98, 51.19], [6.17, 51.37], [5.97, 51.7], [5.74, 51.76], [5.3, 51.75], [4.9, 51.73], [4.5, 51.7]],
  // Moselle
  [[6.9, 47.9], [6.45, 48.17], [5.89, 48.68], [6.06, 48.9], [6.18, 49.12], [6.17, 49.36], [6.37, 49.47], [6.64, 49.75], [7.07, 49.92], [7.17, 50.15], [7.6, 50.36]],
  // Seine
  [[4.72, 47.48], [4.57, 47.86], [4.08, 48.3], [3.5, 48.49], [2.95, 48.38], [2.66, 48.54], [2.35, 48.86], [2.2, 48.9], [2.05, 48.93], [1.72, 48.99], [1.48, 49.09], [1.41, 49.25], [1.0, 49.29], [1.09, 49.44], [0.75, 49.43], [0.2, 49.45]],
  // Marne
  [[5.14, 48.11], [4.95, 48.64], [4.36, 48.96], [3.95, 49.05], [3.4, 49.05], [2.88, 48.96], [2.42, 48.82]],
  // Oise and Aisne
  [[4.08, 49.92], [3.63, 49.9], [3.22, 49.62], [2.83, 49.42], [2.47, 49.26], [2.1, 48.99]],
  [[4.9, 49.15], [4.7, 49.4], [4.37, 49.51], [3.32, 49.38], [2.83, 49.42]],
  // Somme
  [[3.3, 49.85], [3.07, 49.75], [2.93, 49.93], [2.3, 49.89], [1.83, 50.11], [1.63, 50.18]],
  // Scheldt (Escaut)
  [[3.24, 50.17], [3.52, 50.36], [3.39, 50.6], [3.6, 50.85], [3.73, 51.05], [4.4, 51.22], [4.0, 51.4], [3.57, 51.44]],
  // Loire
  [[4.07, 46.04], [3.98, 46.48], [3.46, 46.83], [3.16, 46.99], [3.02, 47.18], [2.63, 47.69], [1.91, 47.9], [1.33, 47.59], [0.69, 47.39], [-0.08, 47.26], [-0.55, 47.42], [-1.55, 47.21], [-2.2, 47.28]],
  // Saône and Rhône
  [[6.18, 48.08], [5.59, 47.44], [5.39, 47.19], [4.85, 46.78], [4.83, 46.31], [4.83, 45.76]],
  [[6.15, 46.2], [5.83, 46.11], [5.6, 45.75], [4.83, 45.76], [4.87, 45.52], [4.89, 44.93], [4.75, 44.56], [4.81, 43.95], [4.63, 43.68], [4.75, 43.35]],
  // Durance and Isère
  [[6.64, 44.9], [6.5, 44.56], [5.94, 44.2], [5.85, 43.8], [5.5, 43.68], [5.04, 43.84], [4.81, 43.95]],
  [[6.39, 45.68], [5.72, 45.19], [5.05, 45.04], [4.85, 44.98]],
  // Elbe and Mulde
  [[13.74, 51.05], [13.3, 51.3], [13.0, 51.56], [12.65, 51.87], [12.25, 51.86], [11.64, 52.13], [11.97, 52.54], [11.75, 53.0], [11.25, 53.14], [10.56, 53.37], [9.99, 53.55], [8.7, 53.87]],
  [[12.85, 50.83], [12.8, 50.98], [12.72, 51.24], [12.74, 51.37], [12.63, 51.46], [12.32, 51.62], [12.25, 51.86]],
  // Danube
  [[8.5, 47.95], [9.2, 48.1], [9.99, 48.4], [10.78, 48.72], [11.42, 48.76], [12.1, 49.01], [12.57, 48.88], [13.46, 48.57], [14.29, 48.31], [15.0, 48.2], [15.6, 48.41], [16.0, 48.3]],
  // Oder and Neisse
  [[15.0, 51.15], [14.65, 51.73], [14.72, 51.95], [14.55, 52.35], [14.65, 52.58], [14.4, 53.0], [14.55, 53.43]],
];

/* ------------------------------------------------------ towns, labels */

const C: Record<string, { at: LonLat; capital?: boolean }> = {
  London: { at: [-0.13, 51.51], capital: true },
  Paris: { at: [2.35, 48.86], capital: true },
  Brussels: { at: [4.35, 50.85], capital: true },
  Amsterdam: { at: [4.9, 52.37], capital: true },
  Luxembourg: { at: [6.13, 49.61], capital: true },
  Berlin: { at: [13.4, 52.52], capital: true },
  Prague: { at: [14.42, 50.08], capital: true },
  Bern: { at: [7.45, 46.95], capital: true },
  Rotterdam: { at: [4.48, 51.92] },
  Antwerp: { at: [4.4, 51.22] },
  Lille: { at: [3.06, 50.63] },
  Dunkirk: { at: [2.37, 51.03] },
  Calais: { at: [1.85, 50.95] },
  Arras: { at: [2.78, 50.29] },
  Amiens: { at: [2.3, 49.89] },
  Abbeville: { at: [1.83, 50.11] },
  Sedan: { at: [4.94, 49.7] },
  Liège: { at: [5.58, 50.64] },
  Metz: { at: [6.18, 49.12] },
  Nancy: { at: [6.18, 48.69] },
  Strasbourg: { at: [7.75, 48.58] },
  Reims: { at: [4.03, 49.26] },
  Rouen: { at: [1.09, 49.44] },
  "Le Havre": { at: [0.1, 49.49] },
  Cherbourg: { at: [-1.62, 49.64] },
  Caen: { at: [-0.37, 49.18] },
  Rennes: { at: [-1.68, 48.11] },
  Brest: { at: [-4.49, 48.39] },
  Lorient: { at: [-3.37, 47.75] },
  "St-Malo": { at: [-2.01, 48.65] },
  "St-Nazaire": { at: [-2.21, 47.28] },
  Compiègne: { at: [2.83, 49.42] },
  Nantes: { at: [-1.55, 47.22] },
  Orléans: { at: [1.91, 47.9] },
  Tours: { at: [0.69, 47.39] },
  "Le Mans": { at: [0.2, 48.0] },
  Chartres: { at: [1.49, 48.45] },
  Troyes: { at: [4.08, 48.3] },
  Dijon: { at: [5.04, 47.32] },
  Besançon: { at: [6.02, 47.24] },
  Lyon: { at: [4.84, 45.76] },
  Grenoble: { at: [5.72, 45.19] },
  Marseille: { at: [5.37, 43.3] },
  Toulon: { at: [5.93, 43.12] },
  Nice: { at: [7.27, 43.7] },
  Avignon: { at: [4.81, 43.95] },
  Montélimar: { at: [4.75, 44.56] },
  Bordeaux: { at: [-0.58, 44.84] },
  Toulouse: { at: [1.44, 43.6] },
  Vichy: { at: [3.43, 46.13] },
  Limoges: { at: [1.26, 45.83] },
  Saarbrücken: { at: [7.0, 49.23] },
  Koblenz: { at: [7.6, 50.36] },
  Cologne: { at: [6.96, 50.94] },
  Aachen: { at: [6.08, 50.78] },
  Frankfurt: { at: [8.68, 50.11] },
  Stuttgart: { at: [9.18, 48.78] },
  Munich: { at: [11.58, 48.14] },
  Nuremberg: { at: [11.08, 49.45] },
  Leipzig: { at: [12.37, 51.34] },
  Magdeburg: { at: [11.64, 52.13] },
  Hamburg: { at: [9.99, 53.55] },
  Bremen: { at: [8.8, 53.08] },
  Hanover: { at: [9.73, 52.37] },
  Dresden: { at: [13.74, 51.05] },
  Essen: { at: [7.01, 51.46] },
  Kassel: { at: [9.5, 51.31] },
  Torgau: { at: [13.0, 51.56] },
  Arnhem: { at: [5.9, 51.98] },
  Bastogne: { at: [5.72, 50.0] },
  Remagen: { at: [7.23, 50.58] },
  Vienna: { at: [16.37, 48.21], capital: true },
};

/** The named towns, in the order given. */
export function cities(...names: string[]): { name: string; at: LonLat; capital?: boolean }[] {
  return names.map((name) => {
    const c = C[name];
    if (!c) throw new Error(`no town ${name}`);
    return c.capital ? { name, at: c.at, capital: true } : { name, at: c.at };
  });
}

const L: Record<string, MapLabel> = {
  channel: { text: "English Channel", at: [-2.6, 50.0], kind: "sea" },
  north: { text: "North Sea", at: [3.4, 53.6], kind: "sea" },
  biscay: { text: "Bay of Biscay", at: [-4.0, 45.6], kind: "sea" },
  med: { text: "Mediterranean", at: [5.6, 42.8], kind: "sea" },
  baltic: { text: "Baltic Sea", at: [12.8, 54.75], kind: "sea" },
  england: { text: "England", at: [-1.4, 52.4], kind: "country" },
  france: { text: "France", at: [2.3, 46.8], kind: "country" },
  belgium: { text: "Belgium", at: [4.7, 50.55], kind: "country" },
  netherlands: { text: "Netherlands", at: [5.6, 52.4], kind: "country" },
  germany: { text: "Germany", at: [10.0, 51.0], kind: "country" },
  switzerland: { text: "Switzerland", at: [8.2, 46.75], kind: "country" },
  italy: { text: "Italy", at: [9.0, 45.4], kind: "country" },
  spain: { text: "Spain", at: [-1.0, 42.75], kind: "country" },
  austria: { text: "Austria", at: [14.3, 47.4], kind: "country" },
  czech: { text: "Bohemia", at: [14.6, 49.6], kind: "country" },
  denmark: { text: "Denmark", at: [9.3, 54.85], kind: "country" },
  normandy: { text: "Normandy", at: [-0.6, 48.8], kind: "region" },
  brittany: { text: "Brittany", at: [-3.2, 48.1], kind: "region" },
  ardennes: { text: "Ardennes", at: [5.6, 50.1], kind: "region" },
  alsace: { text: "Alsace", at: [7.4, 48.3], kind: "region" },
  saar: { text: "Saar", at: [6.95, 49.4], kind: "region" },
  provence: { text: "Provence", at: [6.1, 43.75], kind: "region" },
  alps: { text: "Alps", at: [6.5, 45.4], kind: "region" },
  burgundy: { text: "Burgundy", at: [4.4, 47.2], kind: "region" },
  ruhr: { text: "Ruhr", at: [7.4, 51.55], kind: "region" },
  bavaria: { text: "Bavaria", at: [11.6, 48.7], kind: "region" },
  flanders: { text: "Flanders", at: [3.0, 50.9], kind: "region" },
};

/** The named labels. */
export function labels(...keys: string[]): MapLabel[] {
  return keys.map((k) => {
    const l = L[k];
    if (!l) throw new Error(`no label ${k}`);
    return l;
  });
}
