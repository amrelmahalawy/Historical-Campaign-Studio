const db = require("../db");
const { PERMISSIONS } = require("./permissions");
const { getUserRoles } = require("./users");

function getAncestorIds(orgUnitId) {
  const ids = [];
  let current = db.prepare("SELECT id, parent_id FROM org_units WHERE id = ?").get(orgUnitId);
  while (current) {
    ids.push(current.id);
    current = current.parent_id
      ? db.prepare("SELECT id, parent_id FROM org_units WHERE id = ?").get(current.parent_id)
      : null;
  }
  return ids; // includes orgUnitId itself, then each parent up to the root
}

/**
 * True if this user can manage (edit description, staff, roblox link,
 * attached applications for) the given org unit — either via a global
 * org.manage role, or a role scoped to this unit or one of its ancestors.
 */
function userCanManageOrgUnit(userId, orgUnitId) {
  const user = db.prepare("SELECT is_owner FROM users WHERE id = ?").get(userId);
  if (!user) return false;
  if (user.is_owner) return true;

  const roles = getUserRoles(userId);
  const relevant = roles.filter((r) => {
    let perms = [];
    try {
      perms = JSON.parse(r.permissions || "[]");
    } catch {
      perms = [];
    }
    return perms.includes(PERMISSIONS.ORG_MANAGE);
  });
  if (relevant.length === 0) return false;
  if (relevant.some((r) => !r.scope_org_unit_id)) return true; // global org.manage

  const ancestorIds = getAncestorIds(orgUnitId);
  return relevant.some((r) => ancestorIds.includes(r.scope_org_unit_id));
}

/** Every org unit id this user has org.manage rights over (for filtering lists). */
function manageableOrgUnitIds(userId) {
  const user = db.prepare("SELECT is_owner FROM users WHERE id = ?").get(userId);
  const allIds = db.prepare("SELECT id FROM org_units").all().map((r) => r.id);
  if (user && user.is_owner) return allIds;

  const roles = getUserRoles(userId).filter((r) => {
    let perms = [];
    try {
      perms = JSON.parse(r.permissions || "[]");
    } catch {
      perms = [];
    }
    return perms.includes(PERMISSIONS.ORG_MANAGE);
  });
  if (roles.some((r) => !r.scope_org_unit_id)) return allIds;

  const scopedRoots = roles.map((r) => r.scope_org_unit_id).filter(Boolean);
  return allIds.filter((id) => getAncestorIds(id).some((a) => scopedRoots.includes(a)));
}

function orgUnitPublic(unit) {
  return {
    id: unit.id,
    parentId: unit.parent_id,
    name: unit.name,
    slug: unit.slug,
    unitType: unit.unit_type,
    description: unit.description,
    robloxGroupUrl: unit.roblox_group_url,
    bannerColor: unit.banner_color,
    position: unit.position
  };
}

module.exports = { getAncestorIds, userCanManageOrgUnit, manageableOrgUnitIds, orgUnitPublic };
