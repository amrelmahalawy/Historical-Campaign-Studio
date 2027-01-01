/**
 * Plain-language names for audit log actions, and the groups the log can be
 * filtered by. Shared by the dashboard overview, the log page and its export.
 */

export const ACTION_LABELS: Record<string, string> = {
  "account.link": "Linked an account",
  "account.profile": "Edited their profile",
  "account.rename": "Changed their name",
  "account.unlink": "Unlinked an account",
  "announcement.create": "Posted an announcement",
  "announcement.delete": "Deleted an announcement",
  "announcement.update": "Edited an announcement",
  "apikey.create": "Created a Roblox API key",
  "apikey.revoke": "Revoked a Roblox API key",
  "apikey.update": "Changed a Roblox API key's request limit",
  "application.form.create": "Created an application form",
  "application.form.delete": "Deleted an application form",
  "application.form.update": "Edited an application form",
  "application.submit": "Sent an application",
  "application.withdraw": "Withdrew an application",
  "application.accepted": "Accepted an application",
  "application.rejected": "Turned down an application",
  "auth.login": "Signed in",
  "auth.signup": "Joined the site",
  "career.medal.award": "Awarded a medal",
  "career.medal.create": "Created a medal",
  "career.medal.delete": "Deleted a medal",
  "career.medal.restore": "Brought a retired medal back into use",
  "career.medal.retire": "Retired a medal",
  "career.medal.revoke": "Revoked a medal",
  "career.medal.update": "Edited a medal",
  "career.warning.issue": "Issued a warning",
  "career.warning.remove": "Removed a warning",
  "comment.delete": "Deleted their comment",
  "comment.remove": "Removed a member's comment",
  "forum.category.create": "Created a forum category",
  "forum.category.delete": "Deleted a forum category",
  "forum.category.update": "Edited a forum category",
  "forum.post.delete": "Deleted a forum post",
  "forum.post.edit": "Edited a forum post",
  "forum.thread.delete": "Deleted a thread",
  "forum.thread.moderate": "Moderated a thread",
  "game.create": "Added a game",
  "game.delete": "Deleted a game",
  "game.news.create": "Posted game news",
  "game.news.delete": "Deleted game news",
  "game.news.update": "Edited game news",
  "game.update": "Edited a game",
  "logs.export": "Downloaded the audit log",
  "member.banner.clear": "Cleared a member's profile banner",
  "member.rename": "Renamed a member",
  "member.roles": "Changed a member's roles",
  "member.roles.bulk": "Changed roles for several members",
  "member.sessions.revoke": "Signed a member out everywhere",
  "org.member.add": "Added a member to a unit",
  "org.member.rank": "Changed a member's rank",
  "org.member.remove": "Removed a member from a unit",
  "org.rank.add": "Added a rank",
  "org.rank.delete": "Deleted a rank",
  "org.rank.insignia": "Changed a rank's insignia",
  "org.rank.move": "Moved a rank",
  "org.rank.rename": "Renamed a rank",
  "org.staff.remove": "Removed unit staff",
  "org.staff.set": "Set unit staff",
  "org.unit.create": "Created a unit",
  "org.unit.delete": "Deleted a unit",
  "org.unit.update": "Edited a unit",
  "page.create": "Created a page",
  "page.delete": "Deleted a page",
  "page.update": "Edited a page",
  "post.delete": "Deleted their post",
  "post.remove": "Removed a member's post",
  "profile.update": "Corrected a player's game profile",
  "report.create": "Reported a post or comment",
  "report.dismiss": "Dismissed reports",
  "role.create": "Created a role",
  "role.delete": "Deleted a role",
  "role.update": "Edited a role",
  "settings.footer": "Edited the footer",
  "settings.update": "Changed site settings",
  "task.comment": "Commented on a task",
  "task.create": "Created a task",
  "task.hand": "Handed a task on",
  "task.signoff": "Signed off a task",
  "task.split": "Split a task",
  "task.status": "Moved a task",
  "task.update": "Edited a task",
  "title.create": "Created a title",
  "title.earned": "A member earned a title",
  "title.grant": "Granted a title",
  "title.restore": "Brought a retired title back into use",
  "title.retire": "Retired a title",
  "title.revoke": "Took back a title",
  "title.update": "Edited a title",
  "tab.create": "Added a navigation tab",
  "tab.delete": "Removed a navigation tab",
  "tab.update": "Edited a navigation tab",
  // Names used before the rebuild, still in older log entries.
  "member.warn": "Issued a warning",
  "orgunit.delete": "Deleted a unit",
  "orgunit.member.add": "Added a member to a unit",
  "orgunit.staff.add": "Set unit staff"
};

export function actionLabel(action: string) {
  return ACTION_LABELS[action] ?? action.replace(/[._]/g, " ");
}

/** Log filter groups: label and the action prefixes they cover. */
export const ACTION_GROUPS = {
  signins: { label: "Sign-ins and sign-ups", prefixes: ["auth."] },
  people: { label: "Members and roles", prefixes: ["member.", "role.", "account."] },
  career: { label: "Warnings, medals and titles", prefixes: ["career.", "member.warn", "title."] },
  content: { label: "Pages, news and navigation", prefixes: ["page.", "tab.", "announcement.", "game."] },
  tasks: { label: "Tasks", prefixes: ["task."] },
  forums: { label: "Forums", prefixes: ["forum."] },
  social: { label: "Posts, comments and reports", prefixes: ["post.", "comment.", "report."] },
  applications: { label: "Applications", prefixes: ["application."] },
  factions: { label: "Factions and units", prefixes: ["org.", "orgunit."] },
  settings: { label: "Site settings and exports", prefixes: ["settings.", "logs."] },
  gameApi: { label: "API keys and player profiles", prefixes: ["apikey.", "profile."] }
} as const;

export type ActionGroup = keyof typeof ACTION_GROUPS;

export function isActionGroup(v: unknown): v is ActionGroup {
  return typeof v === "string" && v in ACTION_GROUPS;
}

/** One-line summary of an audit entry's details for people, not machines. */
export function detailSummary(details: unknown): string {
  if (!details || typeof details !== "object") return "";
  return Object.entries(details as Record<string, unknown>)
    .filter(([, v]) => v !== null && v !== "" && !(Array.isArray(v) && v.length === 0))
    .map(([k, v]) => `${k.replace(/_/g, " ")}: ${Array.isArray(v) ? v.join(", ") : typeof v === "object" ? JSON.stringify(v) : String(v)}`)
    .join(" · ");
}
