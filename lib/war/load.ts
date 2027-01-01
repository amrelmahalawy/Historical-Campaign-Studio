/**
 * Loads a record's scene. Each scene is its own module (lib/war/scenes), and
 * the generated index maps record ids to an import() of it, so a page pays
 * for a scene only when it shows one. Import this module only from server
 * code or from code that is itself loaded on demand (next/dynamic), never
 * from a page's first-load bundle.
 */
import { SCENE_INDEX } from "./scenes/index.generated";
import type { Kind, Scene, TacticalData } from "./types";

/** Record ids that have a scene. */
export function sceneIds(): string[] {
  return Object.keys(SCENE_INDEX);
}

export function hasScene(id: string): boolean {
  return Object.hasOwn(SCENE_INDEX, id);
}

/** The kind of a record's scene, without loading it. */
export function sceneKind(id: string): Kind | null {
  return hasScene(id) ? SCENE_INDEX[id].kind : null;
}

/** Record ids whose scene the battle engine plays (the War room's shuffle draws from these). */
export function tacticalSceneIds(): string[] {
  return sceneIds().filter((id) => SCENE_INDEX[id].kind === "tactical");
}

export async function loadScene(id: string): Promise<Scene | null> {
  if (!hasScene(id)) return null;
  return (await SCENE_INDEX[id].load()).default;
}

/** A tactical scene's battlefield, or null when the record has none. */
export async function loadTactical(id: string): Promise<TacticalData | null> {
  const s = await loadScene(id);
  return s?.kind === "tactical" ? (s.data as TacticalData) : null;
}
