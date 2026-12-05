/*
  Who may open the staff console, and which sections they see. Pure, so it can
  be tested without a database; lib/dashboard.ts reads the facts and calls it.

  - "full": holds dashboard.access, or owns the site.
  - "tasks": command staff of any unit, or holds an open task (assigned to
    them, or to a unit whose command staff they sit on). They get a reduced
    console: My work and Tasks only.
  - "none": everyone else. They never see the console.
*/

export type ConsoleAccess = "full" | "tasks" | "none";

export type ConsoleFacts = {
  isOwner: boolean;
  hasDashboardAccess: boolean;
  /** Sits on the command staff of at least one unit. */
  isCommandStaff: boolean;
  /** Holds at least one task that isn't Done, directly or through a unit they command. */
  holdsOpenTask: boolean;
};

export function decideConsoleAccess(f: ConsoleFacts): ConsoleAccess {
  if (f.isOwner || f.hasDashboardAccess) return "full";
  if (f.isCommandStaff || f.holdsOpenTask) return "tasks";
  return "none";
}

export type DashSection = { href: string; label: string; group: string };

/** What a "full" console user may open, section by section. */
export type SectionFlags = {
  planner: boolean;
  releases: boolean;
  tasks: boolean;
  applications: boolean;
  factions: boolean;
  members: boolean;
  medals: boolean;
  forums: boolean;
  announcements: boolean;
  profiles: boolean;
  games: boolean;
  apiKeys: boolean;
  roles: boolean;
  logs: boolean;
  settings: boolean;
};

const MY_WORK: DashSection = { href: "/dashboard", label: "My work", group: "" };
const TASKS: DashSection = { href: "/dashboard/tasks", label: "Tasks", group: "Management" };

/** The sidebar, grouped as in the design: My work, Planner, Management, Community, Admin. */
export function sectionsFor(access: ConsoleAccess, flags?: SectionFlags): DashSection[] {
  if (access === "none") return [];
  if (access === "tasks") return [MY_WORK, TASKS];
  if (!flags) return [MY_WORK];
  const f = flags;
  const list: [boolean, DashSection][] = [
    [true, MY_WORK],
    [f.planner, { href: "/dashboard/planner", label: "Boards", group: "Planner" }],
    [f.releases, { href: "/dashboard/releases", label: "Releases", group: "Planner" }],
    [f.tasks, TASKS],
    [f.applications, { href: "/dashboard/applications", label: "Applications", group: "Management" }],
    [f.factions, { href: "/dashboard/factions", label: "Factions", group: "Community" }],
    [f.members, { href: "/dashboard/members", label: "Members", group: "Community" }],
    [f.medals, { href: "/dashboard/career", label: "Medals", group: "Community" }],
    [f.forums, { href: "/dashboard/forums", label: "Forums", group: "Community" }],
    [f.announcements, { href: "/dashboard/announcements", label: "Announcements", group: "Community" }],
    [f.profiles, { href: "/dashboard/profiles", label: "Player profiles", group: "Community" }],
    [f.games, { href: "/dashboard/games", label: "Games", group: "Admin" }],
    [f.apiKeys, { href: "/dashboard/api-keys", label: "API keys", group: "Admin" }],
    [f.roles, { href: "/dashboard/roles", label: "Roles", group: "Admin" }],
    [f.logs, { href: "/dashboard/logs", label: "Audit log", group: "Admin" }],
    [f.settings, { href: "/dashboard/settings", label: "Settings", group: "Admin" }]
  ];
  return list.filter(([ok]) => ok).map(([, s]) => s);
}

/** Pages a "tasks" user may open: My work and everything under Tasks. */
export function tasksUserMayOpen(path: string): boolean {
  return path === "/dashboard" || path === "/dashboard/tasks" || path.startsWith("/dashboard/tasks/");
}
