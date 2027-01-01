/**
 * Ground held by the Allies in South-East Asia, January–February 1942, for
 * the ABDA Command map (and the opening phases of the South-East Asian
 * Theatre and Pacific War maps): Burma, Malaya, the Netherlands Indies, the
 * Philippines and north-west Australia.
 *
 * Traced by hand from the dates in Morton, Strategy and Command (CMH
 * 1962), ch. 7, and the CMH Chronology 1941–1945 (1960), pp. 11–28, on
 * Natural Earth coasts; the rings run over the sea, where nothing is drawn
 * (fills are clipped to the land), and closely only where they cross land.
 * Where the Japanese held only the coast and the ports (Borneo, Celebes),
 * the island is dropped whole once its ports were lost, and a port lost
 * earlier is a hole. Every line is approximate, to some 20–50 km.
 */
import type { LonLat } from "../../types";
import { INDIA_BURMA, BURMA_CHINA, BURMA_LAOS, THAI_BURMA, BURMA_SEA } from "./j-borders";
import { box, ring } from "./j-shapes";

/* ------------------------------------------------------------------ Burma */

/** All Burma (Victoria Point, abandoned in December 1941, is not cut out). */
export const BURMA_ALL: LonLat[] = ring(INDIA_BURMA, BURMA_CHINA, BURMA_LAOS, THAI_BURMA, BURMA_SEA);
const THAI_BURMA_NORTH = (lat: number) => THAI_BURMA.filter(([, y]) => y > lat);
/** Burma north of Tavoy: Tavoy fell on 19 January 1942 and Mergui was given up (Chronology, p. 16). */
export const BURMA_TAVOY: LonLat[] = ring(INDIA_BURMA, BURMA_CHINA, BURMA_LAOS, THAI_BURMA_NORTH(15.0), [[98.69, 14.6], [97.0, 14.6], [96.0, 15.4]], BURMA_SEA.slice(3));
/** Burma behind the Bilin river: Moulmein was lost on 31 January and Thaton on 15 February (Chronology, pp. 21, 24). */
export const BURMA_BILIN: LonLat[] = ring(INDIA_BURMA, BURMA_CHINA, BURMA_LAOS, THAI_BURMA_NORTH(17.85), [[97.5, 17.3], [97.05, 17.2], [96.75, 16.5], [96.0, 15.4]], BURMA_SEA.slice(3));

/* ----------------------------------------------------------------- Malaya */

/** Johore and the south of Negri Sembilan and Malacca: the Muar–Gemas–Endau line of mid-January 1942 (Chronology, pp. 14–15). */
export const MALAYA_JAN15: LonLat[] = [[102.4, 2.1], [102.6, 2.6], [103.2, 2.75], [103.8, 2.75], [104.6, 1.6], [104.3, 1.21], [103.3, 1.21]];
/** Southern Johore, behind the Batu Pahat–Ayer Hitam–Mersing line of 23 January (Chronology, p. 17). */
export const MALAYA_JAN24: LonLat[] = [[102.9, 1.85], [103.3, 2.0], [103.8, 2.45], [104.2, 2.3], [104.6, 1.6], [104.3, 1.21], [103.3, 1.21]];

/* ------------------------------------------------------ the Netherlands Indies */

/** Sumatra, Bangka, Belitung, Java, Bali and the Lesser Sundas to Timor. */
export const SUMATRA_JAVA: LonLat[] = [[94.5, 6.0], [97.5, 5.5], [100.0, 3.6], [101.3, 2.2], [102.2, 1.6], [103.3, 1.12], [104.3, 1.12], [105.5, 1.8], [108.55, 1.8], [108.55, -3.6], [110.0, -4.0], [114.0, -4.75], [117.5, -4.65], [119.0, -7.0], [123.0, -7.4], [127.5, -7.4], [127.5, -10.8], [115.0, -11.0], [105.0, -8.0], [101.0, -5.5], [97.0, -0.5], [95.0, 2.0]];
/** Central and northern Sumatra, after the Japanese took southern Sumatra (by 17 February: Morton, p. 175). */
export const NORTH_SUMATRA_FEB21: LonLat[] = [[94.5, 6.0], [97.5, 5.5], [100.0, 3.6], [101.3, 2.2], [102.2, 1.6], [103.3, 1.12], [104.3, 1.12], [104.6, 0.2], [103.8, -1.0], [102.5, -2.3], [101.2, -3.4], [100.0, -3.0], [97.0, -0.5], [95.0, 2.0]];
/** Java and Madura, after the Japanese took Bali (18–19 February: Chronology, p. 24). */
export const JAVA_FEB21: LonLat[] = [[106.1, -5.75], [109.0, -5.0], [114.0, -5.4], [114.45, -7.0], [114.45, -9.0], [105.0, -8.0], [104.8, -6.8], [105.6, -6.2]];
/** Lombok, Sumbawa, Flores and Sumba: not yet invaded on 21 February (Timor and Bali were). */
export const LESSER_SUNDAS_FEB21: LonLat[] = [[115.85, -7.6], [119.0, -7.6], [123.4, -7.9], [123.4, -10.6], [119.0, -10.6], [115.85, -9.2]];
/** Dutch Borneo, south of the border with British Borneo (in Japanese hands by mid-January). */
export const BORNEO: LonLat[] = [[108.7, 1.95], [109.65, 2.0], [109.6, 1.5], [110.5, 0.95], [111.8, 1.0], [112.5, 1.5], [113.6, 1.3], [114.6, 2.3], [115.0, 3.3], [115.6, 4.2], [116.0, 4.3], [117.6, 4.25], [118.6, 4.2], [118.6, 1.0], [118.2, -2.5], [117.5, -4.5], [114.0, -4.6], [110.0, -3.85], [108.7, -3.45]];
/** Celebes, less the Minahasa peninsula (Menado and Kema, taken on 11 January: Chronology, p. 14). */
export const CELEBES: LonLat[] = [[118.75, 1.3], [124.2, 1.3], [124.2, 0.2], [124.0, -0.6], [124.0, -2.2], [123.6, -4.0], [123.6, -6.0], [120.8, -6.6], [118.6, -5.6], [118.45, -2.5]];
/** The Moluccas, Ambon, Aru, Kai and Tanimbar, and Dutch New Guinea to 141°E. */
export const EAST_INDIES: LonLat[] = [[125.6, 0.6], [126.0, 3.0], [131.5, 1.5], [141.0, 0.0], [141.0, -9.3], [133.0, -8.8], [128.2, -8.6], [128.2, -7.0], [124.4, -6.2], [124.4, -2.4], [124.6, -0.5]];
/** Ports lost early, as holes: Tarakan (11 January), Balikpapan and Kendari (24 January), Ambon (30 January–3 February). */
export const TARAKAN: LonLat[] = box(117.35, 3.1, 117.8, 3.55);
export const BALIKPAPAN: LonLat[] = box(116.5, -1.6, 117.2, -0.9);
export const KENDARI: LonLat[] = box(122.2, -4.3, 122.9, -3.7);
export const AMBON: LonLat[] = box(127.85, -3.85, 128.45, -3.48);

/* ----------------------------------------------------------- the Philippines */

/** Bataan and Corregidor behind the Abucay–Mauban line (to 23–26 January 1942: Chronology, p. 17). */
export const BATAAN_ABUCAY: LonLat[] = box(120.15, 14.3, 120.65, 14.72);
/** Bataan behind the Orion–Bagac line (from 26 January: Chronology, p. 18). */
export const BATAAN_ORION: LonLat[] = box(120.15, 14.3, 120.65, 14.6);
/** The Visayas, Palawan and Mindanao, less Davao and Jolo (Japanese bases by January 1942: Chronology, p. 14). */
export const SOUTHERN_PHILIPPINES: LonLat[] = [[119.5, 13.6], [121.5, 13.6], [122.3, 12.6], [123.8, 11.9], [124.6, 12.75], [125.6, 12.75], [126.6, 9.0], [126.6, 7.5], [125.9, 7.4], [125.3, 7.3], [125.3, 5.5], [122.4, 6.3], [121.8, 6.9], [117.0, 8.0], [116.8, 10.5]];

/* --------------------------------------------------------------- Australia */

/** The Darwin area, added to ABDA on 24 January 1942 (Chronology, p. 18); its inland extent is ours. */
export const DARWIN_AREA: LonLat[] = [[122.0, -14.0], [126.0, -12.9], [129.0, -11.4], [132.0, -10.95], [137.0, -11.0], [138.0, -16.0], [138.0, -19.0], [122.0, -19.0]];
