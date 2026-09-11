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

function getMemberOrgUnits(userId) {
  return db
    .prepare(
      `SELECT mou.rank_title, mou.joined_at, ou.id, ou.name, ou.slug, ou.unit_type, ou.banner_color
       FROM member_org_units mou JOIN org_units ou ON ou.id = mou.org_unit_id
       WHERE mou.user_id = ? ORDER BY mou.joined_at ASC`
    )
    .all(userId)
    .map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      unitType: r.unit_type,
      bannerColor: r.banner_color,
      rankTitle: r.rank_title,
      joinedAt: r.joined_at
    }));
}

function getMemberMedals(userId) {
  return db
    .prepare(
      `SELECT mm.id, mm.note, mm.awarded_at, m.name, m.description, m.icon, m.color
       FROM member_medals mm JOIN medals m ON m.id = mm.medal_id
       WHERE mm.user_id = ? ORDER BY mm.awarded_at DESC`
    )
    .all(userId);
}

function getMemberStats(userId) {
  const row = db.prepare("SELECT * FROM member_stats WHERE user_id = ?").get(userId);
  if (!row) return { kills: 0, deaths: 0, assists: 0, wins: 0, losses: 0, playtimeMinutes: 0, updatedAt: null };
  return {
    kills: row.kills,
    deaths: row.deaths,
    assists: row.assists,
    wins: row.wins,
    losses: row.losses,
    playtimeMinutes: row.playtime_minutes,
    updatedAt: row.updated_at
  };
}

function getMemberWarnings(userId) {
  return db
    .prepare(
      `SELECT mw.id, mw.reason, mw.created_at, u.display_name AS issued_by_name
       FROM member_warnings mw LEFT JOIN users u ON u.id = mw.issued_by
       WHERE mw.user_id = ? ORDER BY mw.created_at DESC`
    )
    .all(userId);
}

function getMemberOrgHistory(userId) {
  return db
    .prepare(
      `SELECT moh.id, moh.event_type, moh.note, moh.created_at, moh.org_unit_name_snapshot,
              u.display_name AS recorded_by_name
       FROM member_org_history moh LEFT JOIN users u ON u.id = moh.recorded_by
       WHERE moh.user_id = ? ORDER BY moh.created_at DESC`
    )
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
    theme: user.theme || "dark",
    joinedAt: user.created_at,
    roles: getUserRoles(userId).map((r) => ({ id: r.id, name: r.name, color: r.color })),
    permissions: getUserPermissions(userId),
    linkedAccounts: getLinkedAccounts(userId).map((a) => ({
      id: a.id,
      provider: a.provider,
      username: a.username,
      avatarUrl: a.avatar_url,
      label: a.label,
      linkedAt: a.linked_at
    })),
    orgUnits: getMemberOrgUnits(userId),
    medals: getMemberMedals(userId),
    stats: getMemberStats(userId)
  };
}

module.exports = {
  getUserRoles,
  getUserPermissions,
  userHasPermission,
  getLinkedAccounts,
  getMemberOrgUnits,
  getMemberMedals,
  getMemberStats,
  getMemberWarnings,
  getMemberOrgHistory,
  publicUser
};
