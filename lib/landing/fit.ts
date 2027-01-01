import type { Fit } from "@/lib/campaigns";

/** A campaign's battle area in map units (`projector(c).box`). */
export type Box = { x0: number; x1: number; y0: number; y1: number };

/**
 * Scale and offset that fit the battle area into the War room's map, edge to
 * edge with a small margin. Kept free of imports and closures: the landing
 * page also inlines its source into a script that sets the map's CSS
 * variables before the first paint (see `fitScript`), so the poster is in
 * place before any JavaScript bundle arrives.
 */
export function warFit(W: number, H: number, box: Box): Fit {
  const wide = W >= 1024;
  const left = wide ? 40 : 10;
  const right = W - (wide ? 40 : 10);
  const top = wide ? 36 : 10;
  const bottom = H - (wide ? 36 : 10);
  const s = Math.min((right - left) / (box.x1 - box.x0), (bottom - top) / (box.y1 - box.y0));
  return { s: s, tx: (left + right) / 2 - ((box.x0 + box.x1) / 2) * s, ty: (top + bottom) / 2 - ((box.y0 + box.y1) / 2) * s };
}

/** Writes a fit onto the stage as the CSS variables campaign-map.tsx and theatre.ts read. */
export function applyFit(stage: HTMLElement, f: Fit) {
  stage.style.setProperty("--map-s", f.s.toFixed(3));
  stage.style.setProperty("--map-tx", f.tx.toFixed(2));
  stage.style.setProperty("--map-ty", f.ty.toFixed(2));
}

/** Inline script source: fits the stage with id `stageId` as soon as the browser has parsed it. */
export function fitScript(stageId: string, box: Box): string {
  return `(function(){var e=document.getElementById(${JSON.stringify(stageId)});if(!e)return;var f=(${warFit.toString()})(e.clientWidth,e.clientHeight,${JSON.stringify(box)});e.style.setProperty("--map-s",f.s.toFixed(3));e.style.setProperty("--map-tx",f.tx.toFixed(2));e.style.setProperty("--map-ty",f.ty.toFixed(2));})()`;
}

/** Element id of a War room scene (one campaign's map); scene 0 is the one the server draws. */
export function warSceneId(key: number): string {
  return `war-scene-${key}`;
}
