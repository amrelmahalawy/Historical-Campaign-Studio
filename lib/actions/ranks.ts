"use server";

import { z } from "zod";
import { canManageUnit } from "@/lib/access";
import { fail, run, type ActionState } from "@/lib/action";
import { actor, type CurrentUser } from "@/lib/auth";
import { one, query, transaction } from "@/lib/db";
import { audit, notify } from "@/lib/events";
import { publicPicture } from "@/lib/media/art";
import { PERMISSIONS } from "@/lib/permissions";
import { rankForUnit } from "@/lib/ranks";
import { refreshAll } from "@/lib/refresh";
import { formObject, id, optionalId, text } from "@/lib/validate";

/*
  Rank ladders belong to a faction (a top-level unit). Higher rank_order is a higher rank.
  Editing a ladder needs org.manage over the faction itself, so a manager scoped to a
  nation or division can't change the faction's ladder; they can still set member ranks
  inside their own scope.
*/

const rankName = text(40, "The rank name");

async function ownFaction(me: CurrentUser, factionId: number) {
  const f = await one<{ id: number; name: string; parent_id: number | null }>("SELECT id, name, parent_id FROM org_units WHERE id = $1", [factionId]);
  if (!f) fail("That faction no longer exists.");
  if (f.parent_id !== null) fail("Ranks belong to a whole faction, not a unit inside it.");
  if (!(await canManageUnit(me, f.id))) fail("You can't edit this faction's ranks.");
  return f;
}

async function ladderRank(me: CurrentUser, rankId: number) {
  const rank = await one<{ id: number; name: string; faction_unit_id: number; rank_order: number }>(
    "SELECT id, name, faction_unit_id, rank_order FROM faction_ranks WHERE id = $1",
    [rankId]
  );
  if (!rank) fail("That rank no longer exists.");
  const faction = await ownFaction(me, rank.faction_unit_id);
  return { rank, faction };
}

/** Add a rank at the top of the ladder (or rename one, when `rankId` is given). */
export async function saveRank(factionId: number, name: string, order?: number | null, rankId?: number | null): Promise<ActionState> {
  return run(async () => {
    const me = await actor(PERMISSIONS.ORG_MANAGE);
    const clean = rankName.parse(name);
    const faction = await ownFaction(me, id.parse(factionId));
    const clash = await one<{ id: number }>("SELECT id FROM faction_ranks WHERE faction_unit_id = $1 AND lower(name) = lower($2)", [faction.id, clean]);

    if (rankId) {
      const { rank } = await ladderRank(me, rankId);
      if (rank.faction_unit_id !== faction.id) fail("That rank belongs to a different faction.");
      if (clash && clash.id !== rank.id) fail("That faction already has a rank with that name.");
      await query("UPDATE faction_ranks SET name = $1 WHERE id = $2", [clean, rank.id]);
      await audit(me.id, "org.rank.rename", "org_unit", faction.id, { from: rank.name, to: clean });
      refreshAll();
      return "Rank renamed.";
    }

    if (clash) fail("That faction already has a rank with that name.");
    const top = await one<{ n: number }>("SELECT COALESCE(MAX(rank_order), 0)::int AS n FROM faction_ranks WHERE faction_unit_id = $1", [faction.id]);
    const next = order && order > 0 ? order : top!.n + 1;
    const taken = await one("SELECT 1 FROM faction_ranks WHERE faction_unit_id = $1 AND rank_order = $2", [faction.id, next]);
    if (taken) fail("Another rank already sits at that position.");
    await query("INSERT INTO faction_ranks (faction_unit_id, name, rank_order) VALUES ($1, $2, $3)", [faction.id, clean, next]);
    await audit(me.id, "org.rank.add", "org_unit", faction.id, { name: clean });
    refreshAll();
    return "Rank added.";
  });
}

export async function deleteRank(rankId: number): Promise<ActionState> {
  return run(async () => {
    const me = await actor(PERMISSIONS.ORG_MANAGE);
    const { rank, faction } = await ladderRank(me, id.parse(rankId));
    const held = await one<{ n: number }>("SELECT COUNT(*)::int AS n FROM member_org_units WHERE rank_id = $1", [rank.id]);
    await query("DELETE FROM faction_ranks WHERE id = $1", [rank.id]);
    await audit(me.id, "org.rank.delete", "org_unit", faction.id, { name: rank.name, membersWithoutRank: held!.n });
    refreshAll();
    return held!.n ? `Rank deleted. ${held!.n} member${held!.n === 1 ? " now has" : "s now have"} no rank.` : "Rank deleted.";
  });
}

/** Move a rank one place up (toward higher rank) or down. */
export async function moveRank(rankId: number, dir: "up" | "down"): Promise<ActionState> {
  return run(async () => {
    const me = await actor(PERMISSIONS.ORG_MANAGE);
    const way = z.enum(["up", "down"]).parse(dir);
    const { rank, faction } = await ladderRank(me, id.parse(rankId));
    const swapped = await transaction(async (c) => {
      const cur = (await c.query<{ rank_order: number }>("SELECT rank_order FROM faction_ranks WHERE id = $1 FOR UPDATE", [rank.id])).rows[0];
      if (!cur) fail("That rank no longer exists.");
      const other = (
        await c.query<{ id: number; rank_order: number }>(
          way === "up"
            ? "SELECT id, rank_order FROM faction_ranks WHERE faction_unit_id = $1 AND rank_order > $2 ORDER BY rank_order LIMIT 1 FOR UPDATE"
            : "SELECT id, rank_order FROM faction_ranks WHERE faction_unit_id = $1 AND rank_order < $2 ORDER BY rank_order DESC LIMIT 1 FOR UPDATE",
          [faction.id, cur.rank_order]
        )
      ).rows[0];
      if (!other) return false;
      // The pair is unique, so park one of them out of the way while they trade places.
      await c.query("UPDATE faction_ranks SET rank_order = -1 WHERE id = $1", [rank.id]);
      await c.query("UPDATE faction_ranks SET rank_order = $1 WHERE id = $2", [cur.rank_order, other.id]);
      await c.query("UPDATE faction_ranks SET rank_order = $1 WHERE id = $2", [other.rank_order, rank.id]);
      return true;
    });
    if (!swapped) return way === "up" ? "Already the highest rank." : "Already the lowest rank.";
    await audit(me.id, "org.rank.move", "org_unit", faction.id, { name: rank.name, dir: way });
    refreshAll();
    return "Rank moved.";
  });
}

/** Give a member of a unit a rank from their faction's ladder, or none. */
export async function setMemberRank(userId: number, unitId: number, rankId: number | null): Promise<ActionState> {
  return run(async () => {
    const me = await actor(PERMISSIONS.ORG_MANAGE);
    const uid = id.parse(userId);
    const unit = await one<{ id: number; name: string }>("SELECT id, name FROM org_units WHERE id = $1", [id.parse(unitId)]);
    if (!unit) fail("That unit no longer exists.");
    if (!(await canManageUnit(me, unit.id))) fail("You can't manage this unit.");
    const prev = await one<{ rank_id: number | null; rank: string | null }>(
      `SELECT m.rank_id, r.name AS rank FROM member_org_units m LEFT JOIN faction_ranks r ON r.id = m.rank_id
       WHERE m.user_id = $1 AND m.org_unit_id = $2`,
      [uid, unit.id]
    );
    if (!prev) fail("That member isn't in this unit any more.");
    const next = rankId === null ? null : await rankForUnit(unit.id, id.parse(rankId));
    if ((prev.rank_id ?? null) === (next?.id ?? null)) return "No change.";
    await transaction(async (c) => {
      await c.query("UPDATE member_org_units SET rank_id = $1 WHERE user_id = $2 AND org_unit_id = $3", [next?.id ?? null, uid, unit.id]);
      await c.query(
        `INSERT INTO member_org_history (user_id, org_unit_id, org_unit_name_snapshot, event_type, note, recorded_by)
         VALUES ($1, $2, $3, 'rank_change', $4, $5)`,
        [uid, unit.id, unit.name, `${prev.rank || "No rank"} to ${next?.name || "No rank"}`, me.id]
      );
    });
    await audit(me.id, "org.member.rank", "org_unit", unit.id, { user: uid, from: prev.rank, to: next?.name ?? null });
    await notify(uid, "org.rank", `Your rank in ${unit.name} changed`, next?.name || "No rank", `/profile/${uid}`);
    refreshAll();
    return "Rank updated.";
  });
}

/**
 * The insignia picture for a rank, shown next to the rank on profiles (design section 13).
 * Only a picture the actor uploaded, the current one, or one already shown publicly (§12's rule).
 */
export async function setRankInsignia(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.ORG_MANAGE);
    const input = z.object({ rankId: id, insignia: optionalId.default(null) }).parse(formObject(fd));
    const { rank, faction } = await ladderRank(me, input.rankId);
    const cur = await one<{ insignia_media_id: number | null }>("SELECT insignia_media_id FROM faction_ranks WHERE id = $1", [rank.id]);
    const current = cur?.insignia_media_id ?? null;
    const picture = await publicPicture(me.id, input.insignia, current, "insignia");
    if (picture === current) return "No change.";
    await query("UPDATE faction_ranks SET insignia_media_id = $1 WHERE id = $2", [picture, rank.id]);
    await audit(me.id, "org.rank.insignia", "org_unit", faction.id, { rank: rank.name, insignia: picture ? "set" : "removed" });
    refreshAll();
    return picture ? "Insignia saved." : "Insignia removed.";
  });
}

// ---- Form wrappers ----------------------------------------------------------

function unwrap(result: ActionState): string {
  if (!result?.ok) fail(result?.error || "That didn't work.");
  return result.message || "Saved.";
}

export async function saveRankForm(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const i = z.object({ factionId: id, name: z.string(), rankId: optionalId.default(null) }).parse(formObject(fd));
    return unwrap(await saveRank(i.factionId, i.name, null, i.rankId));
  });
}

export async function deleteRankForm(_prev: ActionState, fd: FormData) {
  return run(async () => unwrap(await deleteRank(id.parse(fd.get("rankId")))));
}

export async function moveRankForm(_prev: ActionState, fd: FormData) {
  return run(async () => unwrap(await moveRank(id.parse(fd.get("rankId")), z.enum(["up", "down"]).parse(fd.get("dir")))));
}

export async function setMemberRankForm(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const i = z.object({ userId: id, unitId: id, rankId: optionalId.default(null) }).parse(formObject(fd));
    return unwrap(await setMemberRank(i.userId, i.unitId, i.rankId));
  });
}
