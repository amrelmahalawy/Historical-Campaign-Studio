export const PERMISSIONS = {
  DASHBOARD_ACCESS: "dashboard.access",
  ROLES_MANAGE: "roles.manage",
  USERS_MANAGE: "users.manage",
  ANNOUNCEMENTS_MANAGE: "announcements.manage",
  FORUMS_MANAGE: "forums.manage",
  APPLICATIONS_MANAGE: "applications.manage",
  APPLICATIONS_REVIEW: "applications.review",
  GAMES_MANAGE: "games.manage",
  ORG_MANAGE: "org.manage",
  CAREER_MANAGE: "career.manage",
  LOGS_VIEW: "logs.view",
  SETTINGS_MANAGE: "settings.manage",
  PLANNER_USE: "planner.use",
  RELEASES_PUBLISH: "releases.publish",
  TASKS_MANAGE: "tasks.manage",
  APIKEYS_MANAGE: "apikeys.manage",
  PROFILES_MANAGE: "profiles.manage",
  POSTS_MODERATE: "posts.moderate"
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSIONS = Object.values(PERMISSIONS) as Permission[];

export const PERMISSION_LABELS: Record<Permission, string> = {
  "dashboard.access": "Open the staff dashboard",
  "roles.manage": "Create and edit roles below their own",
  "users.manage": "Give and take roles below their own",
  "announcements.manage": "Post and edit announcements",
  "forums.manage": "Moderate forums (pin, lock, delete) and manage categories",
  "applications.manage": "Build and edit application forms",
  "applications.review": "Read and decide on every application",
  "games.manage": "Create and edit games",
  "org.manage": "Manage factions and units — can be limited to one branch",
  "career.manage": "Issue warnings and medals, see service history",
  "logs.view": "Read the audit log",
  "settings.manage": "Edit site settings, the footer and the Rules, Privacy and Terms pages",
  "planner.use": "Use the Planner",
  "releases.publish": "Publish releases and set game labels",
  "tasks.manage": "Create Staff, Moderation and Events tasks",
  "apikeys.manage": "Create and revoke Roblox API keys",
  "profiles.manage": "View and correct players' game profiles",
  "posts.moderate": "Handle reports and remove members' posts and comments"
};

export function isPermission(value: unknown): value is Permission {
  return typeof value === "string" && (ALL_PERMISSIONS as string[]).includes(value);
}

export function parsePermissions(json: string | null | undefined): Permission[] {
  try {
    const parsed = JSON.parse(json || "[]");
    return Array.isArray(parsed) ? parsed.filter(isPermission) : [];
  } catch {
    return [];
  }
}
