/**
 * The Carpatho-Ukraine map (22–24.8°E, 47.8–49.2°N): all land. Hungary and
 * Ukraine merged from Natural Earth 1:50m (public domain, via the world-atlas package), simplified to about 1 km, then cut by
 * two lines drawn by hand (approximate, about 5–10 km):
 * - the Carpathian main ridge, the Czechoslovak–Polish border of 1938, from
 *   the Uzhok Pass by the Veretskyi and Yablunytskyi passes to the Romanian
 *   border at Chornohora; the ground north-east of it (Galicia) is left out;
 * - the border of the First Vienna Award (2 November 1938), which gave
 *   Hungary Uzhhorod, Mukachevo and Berehove and left Khust and Vynohradiv
 *   to Carpatho-Ukraine.
 * Slovakia's own ground in the map's south-west corner is not shaded.
 */
import type { LonLat } from "../../types";

export const CU_LAND: LonLat[][] = [
  [[24.8,49.2],[24.8,47.8],[22,47.8],[22,49.2]],
];

/** Carpatho-Ukraine, 14 March 1939. */
export const CARPATHO_UKRAINE_1939: LonLat[] = [[22.961,47.975],[22.96,47.98],[22.96,48.12],[22.98,48.25],[22.92,48.38],[22.8,48.5],[22.6,48.55],[22.4,48.68],[22.3,48.691],[22.39,48.874],[22.524,49.031],[22.538,49.072],[22.581,49.077],[22.808,49.02],[22.821,49.028],[22.87,48.99],[23,48.9],[23.13,48.82],[23.4,48.7],[23.68,48.62],[24,48.45],[24.3,48.35],[24.47,48.3],[24.55,48.12],[24.62,47.97],[24.64,47.891],[24.579,47.932],[24.486,47.947],[24.176,47.906],[24.061,47.946],[24.003,47.935],[23.668,47.992],[23.409,47.991],[23.204,48.084],[23.139,48.088],[23.056,48.006]];

/** Hungary (with the Vienna Award ground), 14 March 1939. */
export const HUNGARY_1939: LonLat[] = [[22.3,48.691],[22.4,48.68],[22.6,48.55],[22.8,48.5],[22.92,48.38],[22.98,48.25],[22.96,48.12],[22.96,47.98],[22.961,47.975],[22.876,47.947],[22.679,47.8],[22,47.8],[22,48.376],[22.131,48.406],[22.142,48.569],[22.297,48.685]];

/** Hungary with all of Carpatho-Ukraine, 18 March 1939. */
export const HUNGARY_WITH_CU: LonLat[] = [[22.821,49.028],[22.87,48.99],[23,48.9],[23.13,48.82],[23.4,48.7],[23.68,48.62],[24,48.45],[24.3,48.35],[24.47,48.3],[24.55,48.12],[24.62,47.97],[24.64,47.891],[24.579,47.932],[24.486,47.947],[24.176,47.906],[24.061,47.946],[24.003,47.935],[23.668,47.992],[23.409,47.991],[23.204,48.084],[23.139,48.088],[23.056,48.006],[22.876,47.947],[22.679,47.8],[22,47.8],[22,48.376],[22.131,48.406],[22.142,48.569],[22.297,48.685],[22.39,48.874],[22.524,49.031],[22.538,49.072],[22.581,49.077],[22.808,49.02]];
