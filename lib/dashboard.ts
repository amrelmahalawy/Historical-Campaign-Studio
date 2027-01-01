import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { manageableUnitIds } from "./access";
import { can, requireUserPage, type CurrentUser } from "./auth";
import { decideConsoleAccess, sectionsFor, tasksUserMayOpen, type ConsoleAccess, type DashSection } from "./console-access";
import { query } from "./db";
import { PERMISSIONS, type Permission } from "./permissions";

export type { ConsoleAccess, DashSection } from "./console-access";

/** Command staff of any unit, and whether they hold a task that isn't Done. Cached per request. */
const taskFacts = cache(async (userId: number) => {
  const rows = await query<{ command: boolean; holds: boolean }>(
    `SELECT EXISTS (SELECT 1 FROM org_unit_staff WHERE user_id = $1) AS command,
            EXISTS (
              SELECT 1 FROM tasks t
              WHERE t.status <> 'done'
                AND (t.assignee_user_id = $1
                     OR t.assignee_unit_id IN (SELECT org_unit_id FROM org_unit_staff WHERE user_id = $1))
            ) AS holds`,
    [userId]
  );
  return { isCommandStaff: rows[0].command, holdsOpenTask: rows[0].holds };
});

/** Who may open the console: "full", "tasks" (My work and Tasks only) or "none". */
export async function consoleAccess(me: CurrentUser): Promise<ConsoleAccess> {
  const base = { isOwner: me.isOwner, hasDashboardAccess: can(me, PERMISSIONS.DASHBOARD_ACCESS) };
  // Full access needs no database round trip.
  if (decideConsoleAccess({ ...base, isCommandStaff: false, holdsOpenTask: false }) === "full") return "full";
  return decideConsoleAccess({ ...base, ...(await taskFacts(me.id)) });
}

/** Which dashboard sections this person can open. Cached per request (the layout and My work both ask). */
export const dashboardSections = cache(async (me: CurrentUser): Promise<DashSection[]> => {
  const access = await consoleAccess(me);
  if (access === "none") return [];
  // Command staff get Medals for their own units' medals, whatever their console tier.
  if (access === "tasks") return sectionsFor(access, { medals: (await taskFacts(me.id)).isCommandStaff });
  const P = PERMISSIONS;
  const units = await manageableUnitIds(me);
  const [counts] = await query<{ forms: number; tasks: number; command: boolean }>(
    `SELECT (SELECT COUNT(*) FROM application_forms WHERE org_unit_id = ANY($2))::int AS forms,
            EXISTS (SELECT 1 FROM org_unit_staff WHERE user_id = $1) AS command,
            ((SELECT COUNT(*) FROM org_unit_staff WHERE user_id = $1)
              + (SELECT COUNT(*) FROM tasks WHERE system = 'management' AND (assignee_user_id = $1 OR created_by = $1)))::int AS tasks`,
    [me.id, [...units]]
  );
  return sectionsFor(access, {
    planner: can(me, P.PLANNER_USE),
    releases: can(me, P.RELEASES_PUBLISH),
    tasks: can(me, P.TASKS_MANAGE) || counts.tasks > 0,
    applications: can(me, P.APPLICATIONS_MANAGE) || can(me, P.APPLICATIONS_REVIEW) || units.size > 0 || counts.forms > 0,
    reports: can(me, P.POSTS_MODERATE),
    factions: units.size > 0,
    members: can(me, P.USERS_MANAGE) || can(me, P.CAREER_MANAGE),
    medals: can(me, P.CAREER_MANAGE) || counts.command,
    titles: can(me, P.CAREER_MANAGE),
    forums: can(me, P.FORUMS_MANAGE),
    announcements: can(me, P.ANNOUNCEMENTS_MANAGE),
    profiles: can(me, P.PROFILES_MANAGE),
    games: can(me, P.GAMES_MANAGE),
    apiKeys: can(me, P.APIKEYS_MANAGE),
    roles: can(me, P.ROLES_MANAGE),
    logs: can(me, P.LOGS_VIEW),
    settings: can(me, P.SETTINGS_MANAGE)
  });
});

/**
 * For dashboard pages: signed in, allowed into the console, and holding
 * `permission` (or any of several). People with "tasks" access may open only
 * My work and the Tasks pages; anyone else is turned away here, whatever the
 * sidebar shows.
 */
export async function staffPage(path: string, ...permissions: Permission[]): Promise<CurrentUser> {
  const me = await requireUserPage(path);
  const access = await consoleAccess(me);
  if (access === "none") redirect("/?denied=1");
  if (access === "tasks" && !tasksUserMayOpen(path)) redirect("/dashboard?denied=1");
  if (permissions.length && !permissions.some((p) => can(me, p))) redirect("/dashboard?denied=1");
  return me;
}
