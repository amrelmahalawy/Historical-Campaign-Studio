"use server";

import { z } from "zod";
import { actor } from "@/lib/auth";
import { canAssignRole, canEditRole, holdsAll, outranks, type RoleRow } from "@/lib/access";
import { fail, run, type ActionState } from "@/lib/action";
import { one, query, transaction } from "@/lib/db";
import { audit, notify } from "@/lib/events";
import { ALL_PERMISSIONS, PERMISSIONS, parsePermissions, type Permission } from "@/lib/permissions";
import { refreshAll } from "@/lib/refresh";
import { formObject, hexColor, id, optionalId, text } from "@/lib/validate";

async function loadRole(roleId: number): Promise<RoleRow | null> {
  const r = await one<Omit<RoleRow, "permissions"> & { permissions: unknown }>(
    "SELECT id, name, color, position, permissions, scope_org_unit_id, is_system FROM roles WHERE id = $1",
    [roleId]
  );
  return r ? { ...r, permissions: parsePermissions(JSON.stringify(r.permissions)) } : null;
}

const RoleInput = z.object({
  id: z.union([z.literal(""), id]).default(""),
  name: text(40, "Role name"),
  color: hexColor,
  position: z.coerce.number().int().min(0).max(254),
  scopeOrgUnitId: optionalId.default(null),
  permissions: z.array(z.enum(ALL_PERMISSIONS as [Permission, ...Permission[]])).default([])
});

export async function saveRole(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.ROLES_MANAGE);
    const input = RoleInput.parse(formObject(fd));
    let perms = [...new Set(input.permissions)];

    if (input.id) {
      const role = await loadRole(input.id);
      if (!role) fail("That role no longer exists.");
      if (!canEditRole(me, role)) fail("You can only edit roles ranked below your own.");
      if (role.is_system) {
        // The Owner role keeps every permission and its top position.
        await query("UPDATE roles SET name = $1, color = $2 WHERE id = $3", [input.name, input.color, role.id]);
        await audit(me.id, "role.update", "role", role.id, { name: input.name });
        refreshAll();
        return "Role saved.";
      }
      if (!me.isOwner && input.position >= me.rank) fail("A role's rank must stay below your own.");
      // Permissions the editor doesn't hold can't be added or removed: keep them as they were.
      const kept = role.permissions.filter((p) => !holdsAll(me, [p]));
      const submitted = perms.filter((p) => holdsAll(me, [p]));
      if (submitted.length !== perms.length) fail("You can only give a role permissions you hold yourself.");
      perms = [...new Set([...submitted, ...kept])];
      await query(
        "UPDATE roles SET name = $1, color = $2, position = $3, scope_org_unit_id = $4, permissions = $5 WHERE id = $6",
        [input.name, input.color, input.position, input.scopeOrgUnitId, JSON.stringify(perms), role.id]
      );
      await audit(me.id, "role.update", "role", role.id, {
        name: input.name,
        position: input.position,
        added: perms.filter((p) => !role.permissions.includes(p)),
        removed: role.permissions.filter((p) => !perms.includes(p))
      });
      refreshAll();
      return "Role saved.";
    }

    if (!me.isOwner && input.position >= me.rank) fail("New roles must rank below your own.");
    if (!holdsAll(me, perms)) fail("You can only give a role permissions you hold yourself.");
    const row = await one<{ id: number }>(
      "INSERT INTO roles (name, color, position, scope_org_unit_id, permissions) VALUES ($1, $2, $3, $4, $5) RETURNING id",
      [input.name, input.color, input.position, input.scopeOrgUnitId, JSON.stringify(perms)]
    );
    await audit(me.id, "role.create", "role", row!.id, { name: input.name, position: input.position, permissions: perms });
    refreshAll();
    return "Role created.";
  });
}

export async function deleteRole(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.ROLES_MANAGE);
    const role = await loadRole(id.parse(fd.get("id")));
    if (!role) fail("That role no longer exists.");
    if (role.is_system) fail("The built-in Owner role can't be deleted.");
    if (!canEditRole(me, role)) fail("You can only delete roles ranked below your own.");
    await query("DELETE FROM roles WHERE id = $1", [role.id]);
    await audit(me.id, "role.delete", "role", role.id, { name: role.name });
    refreshAll();
    return "Role deleted.";
  });
}

/** Replace a member's roles. Roles the actor can't hand out are left exactly as they were. */
export async function setMemberRoles(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.USERS_MANAGE);
    const input = z.object({ userId: id, roleIds: z.array(id).default([]) }).parse(formObject(fd));
    if (!(await outranks(me, input.userId))) {
      fail(input.userId === me.id ? "You can't change your own roles." : "You can only change roles for members ranked below you.");
    }

    const allRoles = await query<{ id: number }>("SELECT id FROM roles");
    const wanted = new Set(input.roleIds);
    const current = new Set((await query<{ role_id: number }>("SELECT role_id FROM user_roles WHERE user_id = $1", [input.userId])).map((r) => r.role_id));

    const add: RoleRow[] = [];
    const remove: RoleRow[] = [];
    for (const { id: roleId } of allRoles) {
      if (wanted.has(roleId) === current.has(roleId)) continue;
      const role = (await loadRole(roleId))!;
      if (!canAssignRole(me, role)) fail(`You can't ${wanted.has(roleId) ? "give" : "take away"} the “${role.name}” role.`);
      (wanted.has(roleId) ? add : remove).push(role);
    }
    if (!add.length && !remove.length) return "No changes.";

    await transaction(async (tx) => {
      for (const r of add) await tx.query("INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [input.userId, r.id]);
      for (const r of remove) await tx.query("DELETE FROM user_roles WHERE user_id = $1 AND role_id = $2", [input.userId, r.id]);
    });
    await audit(me.id, "member.roles", "user", input.userId, { added: add.map((r) => r.name), removed: remove.map((r) => r.name) });
    if (add.length) await notify(input.userId, "roles.changed", `You were given: ${add.map((r) => r.name).join(", ")}`, null, `/profile/${input.userId}`);
    refreshAll();
    return "Roles updated.";
  });
}

export async function renameMember(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.USERS_MANAGE);
    const input = z.object({ userId: id, displayName: text(40, "Display name") }).parse(formObject(fd));
    if (input.userId !== me.id && !(await outranks(me, input.userId))) fail("You can only rename members ranked below you.");
    await query("UPDATE users SET display_name = $1 WHERE id = $2", [input.displayName, input.userId]);
    await audit(me.id, "member.rename", "user", input.userId, { name: input.displayName });
    refreshAll();
    return "Name updated.";
  });
}

/** Owners only: sign a member out everywhere (e.g. a compromised Discord account). */
export async function revokeSessions(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.USERS_MANAGE);
    const userId = id.parse(fd.get("userId"));
    if (!(await outranks(me, userId))) fail("You can only do this for members ranked below you.");
    await query("DELETE FROM auth_sessions WHERE user_id = $1", [userId]);
    await audit(me.id, "member.sessions.revoke", "user", userId);
    return "Signed out of every device.";
  });
}

/** Give or take one role from several members at once. Members ranked at or above the actor are skipped. */
export async function bulkMemberRole(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.USERS_MANAGE);
    const input = z
      .object({
        userIds: z.array(id).min(1, "Tick at least one member.").max(200, "Change up to 200 members at a time."),
        roleId: id,
        mode: z.enum(["add", "remove"])
      })
      .parse(formObject(fd));
    const role = await loadRole(input.roleId);
    if (!role) fail("That role no longer exists.");
    if (!canAssignRole(me, role)) fail(`You can't ${input.mode === "add" ? "give" : "take away"} the “${role.name}” role.`);

    const ids = [...new Set(input.userIds)];
    const allowed: number[] = [];
    for (const uid of ids) if (await outranks(me, uid)) allowed.push(uid);
    const skipped = ids.length - allowed.length;
    if (!allowed.length) fail("You can only change roles for members ranked below you.");

    const changed =
      input.mode === "add"
        ? await query<{ user_id: number }>(
            "INSERT INTO user_roles (user_id, role_id) SELECT unnest($1::int[]), $2 ON CONFLICT DO NOTHING RETURNING user_id",
            [allowed, role.id]
          )
        : await query<{ user_id: number }>("DELETE FROM user_roles WHERE user_id = ANY($1) AND role_id = $2 RETURNING user_id", [allowed, role.id]);

    await audit(me.id, "member.roles.bulk", "role", role.id, { role: role.name, mode: input.mode, members: changed.length, skipped });
    if (input.mode === "add") for (const r of changed) await notify(r.user_id, "roles.changed", `You were given: ${role.name}`, null, `/profile/${r.user_id}`);
    refreshAll();
    const verb = input.mode === "add" ? "Gave" : "Took";
    const prep = input.mode === "add" ? "to" : "from";
    const n = changed.length;
    return `${verb} “${role.name}” ${prep} ${n} member${n === 1 ? "" : "s"}${skipped ? `; skipped ${skipped} ranked at or above you` : ""}.`;
  });
}
