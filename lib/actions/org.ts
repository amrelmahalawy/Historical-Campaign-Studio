"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { actor } from "@/lib/auth";
import { canManageUnit, hasGlobalOrgManage, wouldCreateCycle } from "@/lib/access";
import { fail, run, type ActionState } from "@/lib/action";
import { one, query, transaction } from "@/lib/db";
import { audit, notify, postWebhook } from "@/lib/events";
import { PERMISSIONS } from "@/lib/permissions";
import { TAG_STYLES } from "@/lib/dogtags";
import { factionIdOf, rankForUnit } from "@/lib/ranks";
import { returnTasksFromUnit } from "@/lib/tasks/reassign";
import { refreshAll } from "@/lib/refresh";
import { formObject, hexColor, id, optionalId, optionalSafeUrl, optionalText, position, slug, text } from "@/lib/validate";

/*
  Who can do what with factions/units:
  - Global org managers (org.manage with no scope) can do anything.
  - Scoped managers (org.manage on a role scoped to unit X) manage X and
    everything beneath it: edit, add sub-units, members, staff.
  - Creating a top-level unit, or moving a unit, needs rights over the
    destination parent (top level = global only).
  - Deleting a unit needs rights over its parent, so scoped managers can't
    delete the unit their own scope hangs from.
*/

async function requireParentRights(me: Awaited<ReturnType<typeof actor>>, parentId: number | null) {
  if (parentId === null) {
    if (!hasGlobalOrgManage(me)) fail("Only global faction managers can create or move top-level factions.");
  } else if (!(await canManageUnit(me, parentId))) {
    fail("You can't place units under that parent.");
  }
}

const UnitInput = z.object({
  id: z.union([z.literal(""), id]).default(""),
  parentId: optionalId.default(null),
  name: text(80, "Name"),
  slug,
  unitType: text(40, "Type"),
  description: optionalText(4000).default(null),
  robloxGroupUrl: optionalSafeUrl.default(null),
  bannerColor: hexColor,
  position,
  tagStyle: z
    .union([z.literal(""), z.enum(TAG_STYLES, { message: "Pick a dog tag style from the list." })])
    .default("")
    .transform((v) => (v === "" ? null : v))
});

export async function saveUnit(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.ORG_MANAGE);
    const u = UnitInput.parse(formObject(fd));

    const clash = await one<{ id: number }>("SELECT id FROM org_units WHERE slug = $1", [u.slug]);
    if (clash && clash.id !== u.id) fail("Another unit already uses that URL name.");

    if (u.id) {
      const existing = await one<{ parent_id: number | null }>("SELECT parent_id FROM org_units WHERE id = $1", [u.id]);
      if (!existing) fail("That unit no longer exists.");
      if (!(await canManageUnit(me, u.id))) fail("You can't edit this unit.");
      if (u.parentId !== existing.parent_id) {
        if (u.parentId === u.id || (u.parentId && (await wouldCreateCycle(u.id, u.parentId)))) {
          fail("A unit can't sit inside itself or one of its own sub-units.");
        }
        await requireParentRights(me, u.parentId);
      }
      const oldFaction = u.parentId !== existing.parent_id ? await factionIdOf(u.id) : null;
      const newFaction = u.parentId !== existing.parent_id ? (u.parentId === null ? u.id : await factionIdOf(u.parentId)) : null;
      if (u.parentId !== existing.parent_id && existing.parent_id === null && u.parentId !== null) {
        const ladder = await one("SELECT 1 FROM faction_ranks WHERE faction_unit_id = $1", [u.id]);
        if (ladder) fail("This faction has a rank ladder. Remove its ranks before placing it under another unit.");
      }
      await transaction(async (tx) => {
        await tx.query(
          `UPDATE org_units SET parent_id = $1, name = $2, slug = $3, unit_type = $4, description = $5,
             roblox_group_url = $6, banner_color = $7, position = $8, tag_style = $10 WHERE id = $9`,
          [u.parentId, u.name, u.slug, u.unitType, u.description, u.robloxGroupUrl, u.bannerColor, u.position, u.id, u.tagStyle]
        );
        // A unit's own medals point at the unit (medals.unit_id), so they move with it to the new faction,
        // and awards already given stay on members' records. Nothing to do for them here.
        // Ranks belong to a faction's ladder: members of a unit that changes faction lose the old faction's ranks.
        if (oldFaction !== newFaction) {
          await tx.query(
            `WITH RECURSIVE sub AS (
               SELECT id FROM org_units WHERE id = $1
               UNION ALL
               SELECT o.id FROM org_units o JOIN sub ON o.parent_id = sub.id
             )
             UPDATE member_org_units SET rank_id = NULL WHERE org_unit_id IN (SELECT id FROM sub) AND rank_id IS NOT NULL`,
            [u.id]
          );
        }
      });
      await audit(me.id, "org.unit.update", "org_unit", u.id, { name: u.name, parent: u.parentId, tagStyle: u.tagStyle ?? "inherit" });
      refreshAll();
      return "Unit saved.";
    }

    await requireParentRights(me, u.parentId);
    const row = await one<{ id: number }>(
      `INSERT INTO org_units (parent_id, name, slug, unit_type, description, roblox_group_url, banner_color, position, tag_style)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
      [u.parentId, u.name, u.slug, u.unitType, u.description, u.robloxGroupUrl, u.bannerColor, u.position, u.tagStyle]
    );
    await audit(me.id, "org.unit.create", "org_unit", row!.id, { name: u.name, parent: u.parentId, tagStyle: u.tagStyle ?? "inherit" });
    refreshAll();
    redirect(`/dashboard/factions/${row!.id}`);
  });
}

/**
 * Medals belong to their unit (ON DELETE RESTRICT): they must be moved, or deleted if never
 * awarded, before the unit (or any unit above it) can be deleted. Fails with the list if any.
 */
async function refuseIfOwnsMedals(unitId: number, unitName: string) {
  const medals = await query<{ name: string; unit: string }>(
    `WITH RECURSIVE sub AS (
       SELECT id FROM org_units WHERE id = $1
       UNION ALL
       SELECT o.id FROM org_units o JOIN sub ON o.parent_id = sub.id
     )
     SELECT m.name, o.name AS unit FROM medals m JOIN org_units o ON o.id = m.unit_id
     WHERE m.unit_id IN (SELECT id FROM sub) ORDER BY o.name, m.name`,
    [unitId]
  );
  if (!medals.length) return;
  const list = medals.slice(0, 3).map((m) => (m.unit === unitName ? m.name : `${m.name} (${m.unit})`)).join(", ");
  const more = medals.length > 3 ? ` and ${medals.length - 3} more` : "";
  fail(
    `${unitName} can't be deleted while it or a unit inside it owns medals: ${list}${more}. ` +
      "In Medals, move each one to another unit, or delete the ones never awarded, then try again."
  );
}

export async function deleteUnit(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.ORG_MANAGE);
    const unitId = id.parse(fd.get("id"));
    const unit = await one<{ parent_id: number | null; name: string }>("SELECT parent_id, name FROM org_units WHERE id = $1", [unitId]);
    if (!unit) fail("That unit no longer exists.");
    await requireParentRights(me, unit.parent_id);
    await refuseIfOwnsMedals(unitId, unit.name);
    let moved = 0;
    try {
      moved = await transaction(async (tx) => {
        const moved = await returnTasksFromUnit(tx, unitId, me.id);
        await tx.query("DELETE FROM org_units WHERE id = $1", [unitId]);
        return moved;
      });
    } catch (e) {
      // A medal created after the check above trips the RESTRICT foreign key: give the same message.
      const err = e as { code?: string; constraint?: string } | null;
      if ((err?.code === "23001" || err?.code === "23503") && err.constraint === "medals_unit_id_fkey") {
        await refuseIfOwnsMedals(unitId, unit.name);
        fail(`${unit.name} can't be deleted while it or a unit inside it owns medals. Move them in Medals, then try again.`);
      }
      throw e;
    }
    await audit(me.id, "org.unit.delete", "org_unit", unitId, { name: unit.name, tasksReturned: moved });
    refreshAll();
    redirect("/dashboard/factions");
  });
}

// ---- Members ----------------------------------------------------------------

async function unitFor(me: Awaited<ReturnType<typeof actor>>, unitId: number) {
  const unit = await one<{ id: number; name: string }>("SELECT id, name FROM org_units WHERE id = $1", [unitId]);
  if (!unit) fail("That unit no longer exists.");
  if (!(await canManageUnit(me, unitId))) fail("You can't manage this unit.");
  return unit;
}

export async function addUnitMember(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.ORG_MANAGE);
    const input = z.object({ unitId: id, userId: id, rankId: optionalId.default(null) }).parse(formObject(fd));
    const unit = await unitFor(me, input.unitId);
    const rank = input.rankId ? await rankForUnit(input.unitId, input.rankId) : null;
    const user = await one<{ display_name: string }>("SELECT display_name FROM users WHERE id = $1", [input.userId]);
    if (!user) fail("Pick a member from the list.");

    const added = await transaction(async (tx) => {
      const r = await tx.query(
        `INSERT INTO member_org_units (user_id, org_unit_id, rank_id) VALUES ($1, $2, $3)
         ON CONFLICT (user_id, org_unit_id) DO NOTHING RETURNING id`,
        [input.userId, input.unitId, rank?.id ?? null]
      );
      if (!r.rowCount) return false;
      await tx.query(
        `INSERT INTO member_org_history (user_id, org_unit_id, org_unit_name_snapshot, event_type, note, recorded_by)
         VALUES ($1, $2, $3, 'joined', $4, $5)`,
        [input.userId, input.unitId, unit.name, rank ? `Rank: ${rank.name}` : null, me.id]
      );
      return true;
    });
    if (!added) fail(`${user.display_name} is already in ${unit.name}.`);

    await audit(me.id, "org.member.add", "org_unit", input.unitId, { user: input.userId, rank: rank?.name ?? null });
    await notify(input.userId, "org.joined", `You were added to ${unit.name}`, rank ? `Rank: ${rank.name}` : null, `/profile/${input.userId}`);
    postWebhook(process.env.CAREER_WEBHOOK_URL, {
      title: `${user.display_name} joined ${unit.name}`,
      description: rank ? `Rank: ${rank.name}` : undefined,
      color: 0x33704a
    });
    refreshAll();
    return `${user.display_name} added.`;
  });
}

export async function removeUnitMember(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.ORG_MANAGE);
    const input = z.object({ unitId: id, userId: id }).parse(formObject(fd));
    const unit = await unitFor(me, input.unitId);
    const res = await query("DELETE FROM member_org_units WHERE user_id = $1 AND org_unit_id = $2 RETURNING id", [
      input.userId,
      input.unitId
    ]);
    if (!res.length) fail("That member isn't in this unit any more.");
    await query(
      `INSERT INTO member_org_history (user_id, org_unit_id, org_unit_name_snapshot, event_type, recorded_by)
       VALUES ($1, $2, $3, 'left', $4)`,
      [input.userId, input.unitId, unit.name, me.id]
    );
    await audit(me.id, "org.member.remove", "org_unit", input.unitId, { user: input.userId });
    refreshAll();
    return "Member removed.";
  });
}

// ---- Staff ------------------------------------------------------------------

export async function addUnitStaff(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.ORG_MANAGE);
    const input = z.object({ unitId: id, userId: id, title: text(60, "Title"), position }).parse(formObject(fd));
    await unitFor(me, input.unitId);
    await query(
      `INSERT INTO org_unit_staff (org_unit_id, user_id, title, position) VALUES ($1, $2, $3, $4)
       ON CONFLICT (org_unit_id, user_id) DO UPDATE SET title = EXCLUDED.title, position = EXCLUDED.position`,
      [input.unitId, input.userId, input.title, input.position]
    );
    await audit(me.id, "org.staff.set", "org_unit", input.unitId, { user: input.userId, title: input.title });
    refreshAll();
    return "Staff list updated.";
  });
}

export async function removeUnitStaff(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.ORG_MANAGE);
    const input = z.object({ unitId: id, userId: id }).parse(formObject(fd));
    await unitFor(me, input.unitId);
    await query("DELETE FROM org_unit_staff WHERE org_unit_id = $1 AND user_id = $2", [input.unitId, input.userId]);
    await audit(me.id, "org.staff.remove", "org_unit", input.unitId, { user: input.userId });
    refreshAll();
    return "Removed from staff.";
  });
}
