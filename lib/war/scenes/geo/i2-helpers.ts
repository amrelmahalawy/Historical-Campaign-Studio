/**
 * Helpers for the batch 8i2 maps (Sicily, Italy, the Italian Civil War,
 * Corsica, the Dodecanese, the Alpes-Maritimes). Fronts are built as in the
 * other operational scenes: line pieces joined into rings, each force's
 * ground on one side of a shared line, so neighbours meet without gaps. A
 * ring may run over the sea; the renderer clips the fills to the land.
 */
import type { LonLat } from "../../types";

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
