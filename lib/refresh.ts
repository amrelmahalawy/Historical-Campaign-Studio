import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";

/** Every page reads the session, so after a change re-render everything. */
export function refreshAll() {
  revalidatePath("/", "layout");
}

/** A game's public pages and lists changed: its cached timeline, the games list, and the layout. */
export function refreshGame(gameId: number) {
  revalidateTag("games", "max");
  revalidateTag(`game:${gameId}`, "max");
  refreshAll();
}
