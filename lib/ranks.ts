import "server-only";
import { fail } from "./action";
import { one, query } from "./db";

export type Rank = {
  id: number;
  name: string;
  rank_order: number;
  /** The insignia picture (public bucket), if one was uploaded in the ladder editor. */
  insignia: { id: number; key: string; width: number; height: number } | null;
};

/** The top-level unit (faction) that holds `unitId`, or null if the unit doesn't exist. */
export async function factionIdOf(unitId: number): Promise<number | null> {
  const row = await one<{ id: number }>(
    `WITH RECURSIVE up AS (
       SELECT id, parent_id FROM org_units WHERE id = $1
       UNION ALL
       SELECT o.id, o.parent_id FROM org_units o JOIN up ON o.id = up.parent_id
     )
     SELECT id FROM up WHERE parent_id IS NULL`,
    [unitId]
  );
  return row?.id ?? null;
}

/** A faction's ladder, highest rank first. */
export async function ranksFor(factionId: number): Promise<Rank[]> {
  return query<Rank>(
    `SELECT r.id, r.name, r.rank_order,
            CASE WHEN m.id IS NULL THEN NULL ELSE json_build_object('id', m.id, 'key', m.key, 'width', m.width, 'height', m.height) END AS insignia
     FROM faction_ranks r LEFT JOIN media m ON m.id = r.insignia_media_id AND m.bucket = 'media'
     WHERE r.faction_unit_id = $1 ORDER BY r.rank_order DESC`,
    [factionId]
  );
}

/** The faction's ladder for any unit inside it. */
export async function ranksForUnit(unitId: number): Promise<Rank[]> {
  const f = await factionIdOf(unitId);
  return f === null ? [] : ranksFor(f);
}

/** A rank must come from the ladder of the faction the member's unit sits in. Returns the rank, or fails with a message. */
export async function rankForUnit(unitId: number, rankId: number): Promise<Omit<Rank, "insignia">> {
  const faction = await factionIdOf(unitId);
  const rank = await one<Omit<Rank, "insignia"> & { faction_unit_id: number }>(
    "SELECT id, name, rank_order, faction_unit_id FROM faction_ranks WHERE id = $1",
    [rankId]
  );
  if (!rank) fail("That rank no longer exists.");
  if (faction === null || rank.faction_unit_id !== faction) fail("That rank belongs to a different faction's ladder.");
  return rank;
}
