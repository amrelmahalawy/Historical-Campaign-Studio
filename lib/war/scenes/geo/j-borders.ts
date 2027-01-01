/**
 * Borders of Burma, Thailand, French Indochina and China for the batch 8j
 * maps, traced by hand and generalised to some 20–40 km: a line for a
 * theatre map, not a survey. Burma's borders follow the maps in Romanus
 * and Sunderland, Stilwell's Mission to China (CMH 1953), maps 3 and 4,
 * and Stilwell's Command Problems (1956), map 10, read on HyperWar; the
 * Thai and Indochinese borders are generalised from the Natural Earth
 * boundaries of today, which follow the colonial lines there except for
 * the provinces Thailand annexed from 1941 (not drawn). Approximate.
 */
import type { LonLat } from "../../types";

// India (Assam and Manipur) against Burma, from the coast near the Naf river north to the Tibetan border.
export const INDIA_BURMA: LonLat[] = [[92.27, 20.72], [92.6, 21.4], [92.85, 22.0], [93.2, 22.5], [93.35, 23.2], [93.4, 24.0], [94.15, 23.85], [94.3, 24.2], [94.6, 25.0], [94.75, 25.5], [95.1, 26.0], [95.2, 26.6], [95.9, 27.2], [96.9, 27.3], [97.3, 27.9], [97.6, 28.45]];
// Burma against China (Yunnan), north to south, to the Mekong.
export const BURMA_CHINA: LonLat[] = [[97.6, 28.45], [98.3, 27.6], [98.7, 26.8], [98.6, 25.9], [97.85, 25.3], [97.6, 24.75], [97.55, 24.05], [98.1, 24.1], [98.9, 23.2], [99.5, 22.9], [99.3, 22.1], [100.1, 21.7], [101.15, 21.55]];
// Burma against Laos on the Mekong.
export const BURMA_LAOS: LonLat[] = [[101.15, 21.55], [100.7, 21.1], [100.3, 20.75], [100.1, 20.35]];
// Thailand against Burma, north to south, to the Pakchan estuary.
export const THAI_BURMA: LonLat[] = [[100.1, 20.35], [99.55, 20.15], [98.95, 19.75], [98.2, 19.7], [97.8, 19.4], [97.75, 18.6], [97.6, 18.35], [97.75, 17.9], [98.3, 17.15], [98.6, 16.5], [98.65, 16.1], [98.4, 15.6], [98.25, 15.25], [98.9, 14.3], [99.1, 13.6], [99.2, 12.8], [99.5, 12.2], [99.7, 11.8], [99.25, 10.9], [98.75, 10.3], [98.55, 9.95]];
// Thailand against French Indochina (Laos and Cambodia), north to the Gulf of Siam.
export const THAI_INDOCHINA: LonLat[] = [[100.1, 20.35], [100.55, 20.15], [101.15, 19.55], [101.05, 18.45], [101.6, 17.85], [102.6, 17.95], [103.4, 18.4], [104.1, 17.6], [104.75, 16.9], [104.75, 16.1], [105.5, 15.6], [105.5, 14.4], [104.5, 14.35], [103.2, 14.35], [102.4, 13.7], [102.5, 12.7], [102.9, 11.75]];
// China against French Indochina (Tonkin and Laos), east to west, to the Mekong.
export const CHINA_INDOCHINA: LonLat[] = [[108.0, 21.55], [107.35, 21.6], [106.7, 22.0], [106.6, 22.9], [105.85, 22.95], [105.3, 23.3], [104.6, 22.85], [104.0, 22.55], [103.3, 22.8], [102.7, 22.6], [102.2, 22.4], [101.7, 21.2], [101.15, 21.55]];
// Burma's coast from the Pakchan estuary round the Irrawaddy delta and up Arakan to the Naf, drawn over the sea.
export const BURMA_SEA: LonLat[] = [[97.8, 9.6], [97.3, 13.5], [96.0, 15.4], [94.0, 15.6], [93.5, 18.0], [92.6, 20.0]];
