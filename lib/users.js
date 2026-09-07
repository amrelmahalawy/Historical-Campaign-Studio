const db = require("../db");
const { mergePermissions } = require("./permissions");

function getUserRoles(userId) {
  return db
    .prepare(
      `SELECT roles.* FROM roles
       JOIN user_roles ON user_roles.role_id = roles.id
       WHERE user_roles.user_id = ?
       ORDER BY roles.position DESC`
    )
    .all(userId);
}

function getUserPermissions(userId) {
  const user = db.prepare("SELECT is_owner FROM users WHERE id = ?").get(userId);
  if (!user) return [];
  if (user.is_owner) return ["*"]; // owner bypasses checks entirely
  return mergePermissions(getUserRoles(userId));
}

function userHasPermission(userId, permission) {
  const perms = getUserPermissions(userId);
  return perms.includes("*") || perms.includes(permission);
}

function getLinkedAccounts(userId) {
  return db
    .prepare("SELECT * FROM linked_accounts WHERE user_id = ? ORDER BY linked_at ASC")
    .all(userId);
}

function publicUser(userId) {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(userId);
  if (!user) return null;
  return {
    id: user.id,
    displayName: user.display_name,
    avatarUrl: user.avatar_url,
    isOwner: !!user.is_owner,
    roles: getUserRoles(userId).map((r) => ({ id: r.id, name: r.name, color: r.color })),
    permissions: getUserPermissions(userId),
    linkedAccounts: getLinkedAccounts(userId).map((a) => ({
      id: a.id,
      provider: a.provider,
      username: a.username,
      avatarUrl: a.avatar_url,
      label: a.label,
      linkedAt: a.linked_at
    }))
  };
}

module.exports = {
  getUserRoles,
  getUserPermissions,
  userHasPermission,
  getLinkedAccounts,
  publicUser
};
