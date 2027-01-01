/**
 * The dated fronts of Poland 1939, shared by the invasion-of-poland and
 * soviet-invasion-of-poland scenes (batch 8f). Each line runs north to south
 * with the German side to its west. Traced by hand from Kennedy, The German
 * Campaign in Poland (DA Pam 20-255, 1956), maps 8 ('Army Group North,
 * 3 September 1939'), 9 ('Army Group South, 6 September 1939') and 10
 * ('German Situation, 17 September 1939'), and from the text (pp. 93–119);
 * generalised to about 20–30 km. Where a line is drawn for a day the maps
 * do not show (9 and 28 September, 6 October), the source text says so.
 */
import type { LonLat } from "../../types";
import { PL_DE_WEST, PL_EP, PL_HU, PL_LT, PL_RO, PL_SU, ring } from "./f-shapes";

/** 9 September: the Corridor closed, the Narew crossed, the Poznań salient still held, the Germans at Warsaw's edge and on the Vistula and the San. */
export const FRONT_09_09: LonLat[] = [
  ...PL_EP.slice(0, 3),
  [22.3, 53.35], [22.45, 53.1], [22.0, 52.95], [21.6, 52.75], [21.3, 52.6], [20.85, 52.55], [20.3, 52.62], [19.7, 52.6], [19.2, 52.75], [18.7, 52.95], [18.0, 52.95], [17.3, 52.95],
  ...PL_DE_WEST.slice(6, 12),
  [16.8, 51.8], [17.3, 51.85], [18.1, 51.75], [18.8, 51.8], [19.4, 51.85], [19.9, 51.95], [20.5, 52.1], [20.88, 52.15], [21.2, 51.95], [21.45, 51.75], [21.9, 51.45], [21.85, 51.1], [21.75, 50.68], [22.3, 50.35], [22.35, 50.05], [22.6, 49.75], [22.45, 49.45], [22.9, 48.95],
];

/** 17 September: the German line east of the Vistula, from East Prussia by Białystok and Brześć to the ring round Lwów. */
export const FRONT_09_17: LonLat[] = [
  [22.8, 54.38], [23.1, 53.9], [22.95, 53.45], [23.5, 53.2], [23.6, 52.65], [24.0, 52.2], [23.75, 51.95], [23.5, 51.88], [23.0, 51.9], [22.4, 51.88], [21.9, 51.7], [22.15, 51.35], [22.3, 51.05], [22.35, 50.8], [22.75, 50.6], [23.2, 50.35], [23.6, 50.15], [23.85, 50.0], [23.85, 49.7], [23.6, 49.4], [23.9, 49.05], [23.75, 48.55],
];

/** The line agreed on 22 September (the Pisa, the Narew, the Vistula and the San), to which the armies were moving on 28 September. */
export const LINE_09_22: LonLat[] = [[21.8, 53.45], [21.88, 53.23], [21.57, 53.08], [21.1, 52.75], [20.95, 52.45], [20.7, 52.43], [21.02, 52.23], [21.4, 51.8], [21.95, 51.42], [21.85, 51.1], [21.75, 50.68], [22.3, 50.35], [22.75, 50.05], [22.75, 49.8], [22.55, 49.45], [22.9, 49.15], [22.9, 48.95]];

/** The line of the German–Soviet treaty of 28 September (the Pisa, the Narew, the Bug and the San), taken up from 1 October. */
export const LINE_BUG: LonLat[] = [[21.8, 53.45], [21.88, 53.23], [21.57, 53.08], [22.0, 52.72], [22.6, 52.5], [23.15, 52.3], [23.65, 52.08], [23.6, 51.75], [23.65, 51.4], [24.05, 50.85], [24.2, 50.45], [23.6, 50.2], [22.75, 49.8], [22.55, 49.45], [22.9, 49.15], [22.9, 48.95]];

// The rest of Poland's frontier, from the Hungarian border round the east to East Prussia.
const PL_HU_FROM = (p: LonLat): LonLat[] => PL_HU.slice(PL_HU.findIndex((q) => q[0] === p[0] && q[1] === p[1]));
const EAST_EDGE: LonLat[] = [...PL_RO, ...PL_SU, ...PL_LT];
// The Soviet Union beyond the Riga border, to the map's east: the Daugava and the Dniester.
export const SU_BEYOND: LonLat[] = [[28.2, 56.2], [29.5, 56.2], [29.5, 48.3], [27.8, 48.45]];
/** The Soviet Union in its borders of 1939, as far as these maps show it. */
export const USSR_1939: LonLat[] = ring(PL_SU, SU_BEYOND);

/** Polish ground east of a German line that ends on the Hungarian border. */
export const polishEastOf = (line: LonLat[]): LonLat[] => ring(line, PL_HU_FROM(line[line.length - 1]), EAST_EDGE);
/** Soviet ground east of a German–Soviet line from East Prussia to the Hungarian border. */
export const sovietEastOf = (line: LonLat[]): LonLat[] => ring(line, PL_HU_FROM(line[line.length - 1]), PL_RO, [[26.35, 48.55]], [...SU_BEYOND].reverse(), PL_LT, PL_EP.slice(1, 5));

/* Pockets (Polish ground inside the German or Soviet ground around them). */
export const WARSAW_POCKET: LonLat[] = [[20.3, 52.45], [20.75, 52.5], [21.15, 52.35], [21.15, 52.15], [20.95, 52.1], [20.7, 52.2], [20.35, 52.3]];
export const MODLIN_POCKET: LonLat[] = [[20.45, 52.36], [20.52, 52.46], [20.68, 52.46], [20.68, 52.37], [20.55, 52.33]];
/** Gdynia, the Oksywie heights and the Hel peninsula (the Land Coastal Defence). */
export const COAST_POCKET: LonLat[] = [[18.55, 54.47], [18.85, 54.55], [18.9, 54.85], [18.3, 54.85], [18.2, 54.62], [18.35, 54.48]];
export const HEL_POCKET: LonLat[] = [[18.4, 54.76], [18.55, 54.7], [18.8, 54.58], [18.87, 54.63], [18.6, 54.8], [18.42, 54.82]];
/** Independent Operational Group Polesie (Kleeberg) between the Bug and the Vistula, late September. */
export const POLESIE_POCKET: LonLat[] = [[22.3, 51.5], [22.35, 51.78], [22.9, 51.82], [23.35, 51.75], [23.3, 51.45], [22.8, 51.38]];
export const KOCK_POCKET: LonLat[] = [[22.35, 51.57], [22.38, 51.72], [22.6, 51.72], [22.6, 51.57]];
/** The German sea edge round the coastal pocket, from Danzig to the Pomeranian coast. */
export const GERMAN_BAY: LonLat[] = [[18.4, 54.4], [18.15, 54.55], [18.1, 54.75]];
