import "server-only";
import { fail } from "./action";
import { one, query } from "./db";

export type Rank = { id: number; name: string; rank_order: number };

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
  return query<Rank>("SELECT id, name, rank_order FROM faction_ranks WHERE faction_unit_id = $1 ORDER BY rank_order DESC", [factionId]);
}

/** The faction's ladder for any unit inside it. */
export async function ranksForUnit(unitId: number): Promise<Rank[]> {
  const f = await factionIdOf(unitId);
  return f === null ? [] : ranksFor(f);
}

/** A rank must come from the ladder of the faction the member's unit sits in. Returns the rank, or fails with a message. */
export async function rankForUnit(unitId: number, rankId: number): Promise<Rank> {
  const faction = await factionIdOf(unitId);
  const rank = await one<Rank & { faction_unit_id: number }>(
    "SELECT id, name, rank_order, faction_unit_id FROM faction_ranks WHERE id = $1",
    [rankId]
  );
  if (!rank) fail("That rank no longer exists.");
  if (faction === null || rank.faction_unit_id !== faction) fail("That rank belongs to a different faction's ladder.");
  return rank;
}
