"use client";

/*
  The next scene's map, drawn in the browser when the War room shuffles to
  it (the first one comes from the server). Loaded on demand, in a deferred
  chunk with the battle engine; each scene's data is its own chunk again
  (lib/war/load.ts), fetched only when the shuffle picks it.
*/
import { memo, useEffect } from "react";
import type { Campaign } from "@/lib/campaigns";
import { sceneMeta, type SceneMeta, type WarFaction } from "@/lib/landing/scene-meta";
import { loadTactical } from "@/lib/war/load";
import { CampaignMap } from "./campaign-map";

/** Scenes fetched so far, by record id. */
const loaded = new Map<string, Campaign>();

/** Fetches a scene and describes it for the War room. Rejects if it can't load, so the War room stays where it is. */
export async function prepareScene(id: string, factions: readonly WarFaction[]): Promise<SceneMeta> {
  const c = loaded.get(id) ?? (await loadTactical(id));
  if (!c) throw new Error(`No battle scene for ${id}`);
  loaded.set(id, c);
  return sceneMeta(id, c, factions);
}

function WarRoomMap({ id, onReady }: { id: string; onReady: () => void }) {
  const c = loaded.get(id);
  useEffect(() => {
    if (c) onReady();
  }, [c, onReady]);
  return c ? <CampaignMap campaign={c} /> : null;
}

// Drawn again only when its scene changes, not with each battle report (war-room.tsx).
export default memo(WarRoomMap);
