const PERMISSIONS = {
  DASHBOARD_ACCESS: "dashboard.access",
  ROLES_MANAGE: "roles.manage",
  USERS_MANAGE: "users.manage",
  TABS_MANAGE: "tabs.manage",
  ANNOUNCEMENTS_MANAGE: "announcements.manage",
  FORUMS_MANAGE: "forums.manage",
  APPLICATIONS_MANAGE: "applications.manage",
  APPLICATIONS_REVIEW: "applications.review"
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
  [PERMISSIONS.APPLICATIONS_REVIEW]: "Review and decide on submitted applications"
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
