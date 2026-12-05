import "server-only";
import { one, query } from "./db";
import { can, loadRoles, rankOf, type CurrentUser } from "./auth";
import { PERMISSIONS, type Permission } from "./permissions";

/*
  The rules that stop staff from promoting themselves:

  - Rank is your highest role position (owners are above everyone).
  - You can only edit, delete, or hand out roles ranked strictly below you.
  - You can only put permissions on a role, or hand out a role, if you
    hold every one of those permissions yourself.
  - You can only change roles on, warn, or award people ranked below you
    (which includes never yourself).
  - The built-in Owner role can only be given by an owner.
*/

export type RoleRow = {
  id: number;
  name: string;
  color: string;
  position: number;
  permissions: Permission[];
  scope_org_unit_id: number | null;
  is_system: boolean;
};

export function holdsAll(me: CurrentUser, permissions: Permission[]) {
  return me.isOwner || permissions.every((p) => me.permissions.has(p));
}

export function canEditRole(me: CurrentUser, role: Pick<RoleRow, "position" | "is_system">) {
  if (me.isOwner) return true;
  return can(me, PERMISSIONS.ROLES_MANAGE) && !role.is_system && role.position < me.rank;
}

export function canAssignRole(me: CurrentUser, role: Pick<RoleRow, "position" | "is_system" | "permissions">) {
  if (me.isOwner) return true;
  return (
    can(me, PERMISSIONS.USERS_MANAGE) && !role.is_system && role.position < me.rank && holdsAll(me, role.permissions)
  );
}

export async function rankOfUser(userId: number) {
  const u = await one<{ is_owner: boolean }>("SELECT is_owner FROM users WHERE id = $1", [userId]);
  if (!u) return null;
  return rankOf(u.is_owner, await loadRoles(userId));
}

/** True if `me` outranks the target member (never true for yourself). */
export async function outranks(me: CurrentUser, targetUserId: number) {
  if (me.id === targetUserId) return me.isOwner;
  if (me.isOwner) return true;
  const target = await rankOfUser(targetUserId);
  return target !== null && target < me.rank;
}

// ---- Org-unit scoping --------------------------------------------------

type UnitLink = { id: number; parent_id: number | null };

async function unitLinks(): Promise<UnitLink[]> {
  return query<UnitLink>("SELECT id, parent_id FROM org_units");
}

function ancestorsOf(id: number, links: UnitLink[]) {
  const byId = new Map(links.map((l) => [l.id, l.parent_id]));
  const out: number[] = [];
  let cur: number | null | undefined = id;
  const seen = new Set<number>();
  while (cur && !seen.has(cur)) {
    seen.add(cur);
    out.push(cur);
    cur = byId.get(cur);
  }
  return out; // the unit itself, then each parent up to the root
}

function orgRoles(me: CurrentUser) {
  return me.roles.filter((r) => r.permissions.includes(PERMISSIONS.ORG_MANAGE));
}

export function hasGlobalOrgManage(me: CurrentUser) {
  return me.isOwner || orgRoles(me).some((r) => !r.scopeOrgUnitId);
}

/** Unit ids this person can manage (the scoped unit and everything under it). */
export async function manageableUnitIds(me: CurrentUser): Promise<Set<number>> {
  const links = await unitLinks();
  if (hasGlobalOrgManage(me)) return new Set(links.map((l) => l.id));
  const roots = orgRoles(me)
    .map((r) => r.scopeOrgUnitId)
    .filter((x): x is number => !!x);
  if (roots.length === 0) return new Set();
  return new Set(links.filter((l) => ancestorsOf(l.id, links).some((a) => roots.includes(a))).map((l) => l.id));
}

export async function canManageUnit(me: CurrentUser, unitId: number) {
  return (await manageableUnitIds(me)).has(unitId);
}

/** Would making `parentId` the parent of `unitId` create a loop? */
export async function wouldCreateCycle(unitId: number, parentId: number) {
  const links = await unitLinks();
  return ancestorsOf(parentId, links).includes(unitId);
}

// ---- Applications ---------------------------------------------------------

/** Reviewers: global applications.review, or managers of the form's unit. */
export async function canReviewForm(me: CurrentUser, form: { org_unit_id: number | null }) {
  if (can(me, PERMISSIONS.APPLICATIONS_REVIEW)) return true;
  return form.org_unit_id !== null && (await canManageUnit(me, form.org_unit_id));
}

/** Form builders: global applications.manage, or managers of the unit the form belongs to. */
export async function canEditForm(me: CurrentUser, orgUnitId: number | null) {
  if (can(me, PERMISSIONS.APPLICATIONS_MANAGE)) return true;
  return orgUnitId !== null && (await canManageUnit(me, orgUnitId));
}
