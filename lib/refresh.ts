import "server-only";
import { revalidatePath, revalidateTag, updateTag } from "next/cache";

/**
 * Every page reads the session, so after a change re-render everything, with fresh settings and
 * factions (lib/data.ts caches both). Server Actions only: updateTag throws anywhere else.
 */
export function refreshAll() {
  updateTag("settings");
  updateTag("units");
  revalidatePath("/", "layout");
}

/** A game's public pages and lists changed: its cached timeline, the games list, and the layout. */
export function refreshGame(gameId: number) {
  revalidateTag("games", "max");
  revalidateTag(`game:${gameId}`, "max");
  refreshAll();
}
