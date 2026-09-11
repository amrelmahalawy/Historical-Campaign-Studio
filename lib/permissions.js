const PERMISSIONS = {
  DASHBOARD_ACCESS: "dashboard.access",
  ROLES_MANAGE: "roles.manage",
  USERS_MANAGE: "users.manage",
  TABS_MANAGE: "tabs.manage",
  ANNOUNCEMENTS_MANAGE: "announcements.manage",
  FORUMS_MANAGE: "forums.manage",
  APPLICATIONS_MANAGE: "applications.manage",
  APPLICATIONS_REVIEW: "applications.review",
  PAGES_MANAGE: "pages.manage",
  SETTINGS_MANAGE: "settings.manage",
  GAMES_MANAGE: "games.manage",
  LOGS_VIEW: "logs.view",
  // Can be global (role.scope_org_unit_id = null) or scoped to one org
  // unit + its descendants (role.scope_org_unit_id = that unit's id).
  ORG_MANAGE: "org.manage",
  // Warnings, medals, org history — a member's service record.
  CAREER_MANAGE: "career.manage"
};

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

const PERMISSION_LABELS = {
  [PERMISSIONS.DASHBOARD_ACCESS]: "Open the dashboard",
  [PERMISSIONS.ROLES_MANAGE]: "Create and edit roles",
  [PERMISSIONS.USERS_MANAGE]: "Manage members and their roles",
  [PERMISSIONS.TABS_MANAGE]: "Manage site tabs and content",
  [PERMISSIONS.ANNOUNCEMENTS_MANAGE]: "Post and edit announcements",
  [PERMISSIONS.FORUMS_MANAGE]: "Moderate forums (pin, lock, delete)",
  [PERMISSIONS.APPLICATIONS_MANAGE]: "Create and edit application forms",
  [PERMISSIONS.APPLICATIONS_REVIEW]: "Review and decide on submitted applications",
  [PERMISSIONS.PAGES_MANAGE]: "Edit site pages (Home, Rules, custom pages)",
  [PERMISSIONS.SETTINGS_MANAGE]: "Edit site settings and footer",
  [PERMISSIONS.GAMES_MANAGE]: "Manage published games and their news",
  [PERMISSIONS.LOGS_VIEW]: "View the audit log",
  [PERMISSIONS.ORG_MANAGE]: "Manage factions/nations/divisions (staff, description, applications) — set a scope below to limit this to one branch of the tree",
  [PERMISSIONS.CAREER_MANAGE]: "Issue warnings and medals, edit service records"
};

/**
 * Merge permissions across every role a user holds. Owners bypass this
 * entirely (see requirePermission in middleware/auth.js).
 */
function mergePermissions(roles) {
  const set = new Set();
  for (const role of roles) {
    let perms = [];
    try {
      perms = JSON.parse(role.permissions || "[]");
    } catch {
      perms = [];
    }
    perms.forEach((p) => set.add(p));
  }
  return [...set];
}

module.exports = { PERMISSIONS, ALL_PERMISSIONS, PERMISSION_LABELS, mergePermissions };
