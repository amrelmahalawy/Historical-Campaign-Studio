/**
 * Rivers, cities and labels of the Poland 1939 maps (batch 8f). The Vistula,
 * the Oder, the Neman and the Pripyat are the eastern-europe.ts lines; the
 * Bug, the San and the Narew are drawn by hand to agree with Kennedy, The
 * German Campaign in Poland (DA Pam 20-255, 1956), map 1 (General Reference
 * Map, facing p. 1), generalised to about 10 km; the Bzura, not on that map,
 * is approximate.
 */
import type { LonLat, MapLabel } from "../../types";

export const POLAND_RIVERS: LonLat[][] = [
  // Vistula
  [[18.9, 49.6], [19.94, 50.06], [20.9, 50.3], [21.75, 50.68], [21.85, 51.1], [21.95, 51.42], [21.4, 51.8], [21.02, 52.23], [20.7, 52.43], [19.7, 52.55], [18.6, 53.01], [18.75, 53.48], [18.95, 54.35]],
  // Oder
  [[18.3, 49.83], [17.92, 50.67], [17.03, 51.11], [16.08, 51.66], [15.3, 51.95], [14.55, 52.35], [14.65, 52.58], [14.3, 53.1], [14.55, 53.43], [14.3, 53.75]],
  // Neman
  [[27.0, 53.6], [25.5, 53.6], [23.83, 53.68], [23.97, 54.0], [24.05, 54.4], [23.9, 54.9], [22.8, 55.05], [21.87, 55.08], [21.25, 55.3]],
  // Pripyat
  [[24.0, 51.6], [26.1, 52.1], [27.73, 52.07], [29.25, 52.05]],
  // Bug
  [[24.6, 49.85], [24.3, 50.4], [24.05, 50.85], [23.65, 51.4], [23.6, 51.75], [23.65, 52.08], [23.15, 52.3], [22.6, 52.5], [22.0, 52.6], [21.4, 52.55], [20.95, 52.45], [20.7, 52.43]],
  // San
  [[22.9, 49.15], [22.55, 49.45], [22.75, 49.8], [22.75, 50.05], [22.3, 50.35], [21.8, 50.7]],
  // Narew
  [[23.8, 52.95], [23.2, 53.0], [22.55, 53.2], [22.1, 53.15], [21.6, 53.05], [21.1, 52.75], [20.95, 52.45]],
  // Bzura
  [[19.45, 51.9], [19.35, 52.1], [19.6, 52.25], [19.95, 52.1], [20.15, 52.3], [20.3, 52.4]],
  // Warta
  [[19.25, 50.5], [18.75, 51.3], [18.5, 51.95], [17.5, 52.1], [16.93, 52.41], [16.0, 52.7], [15.2, 52.6], [14.65, 52.58]],
  // Dniester
  [[23.2, 49.5], [24.7, 49.12], [25.6, 48.75], [26.5, 48.6], [27.8, 48.45]],
];

export const POLAND_CITIES: { name: string; at: LonLat; capital?: boolean }[] = [
  { name: "Warsaw", at: [21.01, 52.23], capital: true },
  { name: "Kraków", at: [19.94, 50.06] },
  { name: "Łódź", at: [19.46, 51.76] },
  { name: "Poznań", at: [16.93, 52.41] },
  { name: "Gdynia", at: [18.53, 54.52] },
  { name: "Danzig", at: [18.65, 54.35] },
  { name: "Bydgoszcz", at: [18.0, 53.12] },
  { name: "Lublin", at: [22.57, 51.25] },
  { name: "Lwów", at: [24.03, 49.84] },
  { name: "Wilno", at: [25.28, 54.69] },
  { name: "Brześć", at: [23.69, 52.1] },
  { name: "Białystok", at: [23.16, 53.13] },
  { name: "Grodno", at: [23.83, 53.68] },
  { name: "Królewiec (Königsberg)", at: [20.51, 54.71] },
  { name: "Breslau", at: [17.03, 51.11] },
  { name: "Katowice", at: [19.02, 50.26] },
  { name: "Kutno", at: [19.36, 52.23] },
  { name: "Równe", at: [26.25, 50.62] },
  { name: "Tarnopol", at: [25.6, 49.55] },
  { name: "Pińsk", at: [26.1, 52.12] },
];

export const POLAND_LABELS: MapLabel[] = [
  { text: "Baltic Sea", at: [17.2, 55.2], kind: "sea" },
  { text: "Poland", at: [21.6, 51.8], kind: "country" },
  { text: "East Prussia", at: [21.0, 54.15], kind: "region" },
  { text: "Germany", at: [14.6, 52.0], kind: "country" },
  { text: "Slovakia", at: [20.3, 48.85], kind: "country" },
  { text: "Lithuania", at: [24.1, 55.3], kind: "country" },
  { text: "Pomerania", at: [16.4, 53.9], kind: "region" },
  { text: "Silesia", at: [17.4, 50.9], kind: "region" },
  { text: "Volhynia", at: [25.3, 51.0], kind: "region" },
  { text: "Polesie", at: [26.0, 52.4], kind: "region" },
];
