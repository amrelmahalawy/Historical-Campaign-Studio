import { test } from "node:test";
import assert from "node:assert/strict";
import { decideConsoleAccess, sectionsFor, tasksUserMayOpen, type ConsoleFacts, type SectionFlags } from "@/lib/console-access";

const nobody: ConsoleFacts = { isOwner: false, hasDashboardAccess: false, isCommandStaff: false, holdsOpenTask: false };

test("console access: full, tasks or none", () => {
  assert.equal(decideConsoleAccess({ ...nobody, isOwner: true }), "full");
  assert.equal(decideConsoleAccess({ ...nobody, hasDashboardAccess: true }), "full");
  assert.equal(decideConsoleAccess({ ...nobody, hasDashboardAccess: true, isCommandStaff: true }), "full");
  assert.equal(decideConsoleAccess({ ...nobody, isCommandStaff: true }), "tasks");
  assert.equal(decideConsoleAccess({ ...nobody, holdsOpenTask: true }), "tasks");
  assert.equal(decideConsoleAccess(nobody), "none");
});

const everything: SectionFlags = {
  planner: true,
  releases: true,
  tasks: true,
  applications: true,
  reports: true,
  factions: true,
  members: true,
  medals: true,
  titles: true,
  forums: true,
  announcements: true,
  profiles: true,
  games: true,
  apiKeys: true,
  roles: true,
  logs: true,
  settings: true
};

test("a tasks-only user sees only My work and Tasks, plus Medals when they command a unit", () => {
  const none = Object.fromEntries(Object.keys(everything).map((k) => [k, false])) as SectionFlags;
  assert.deepEqual(
    sectionsFor("tasks", none).map((s) => s.href),
    ["/dashboard", "/dashboard/tasks"]
  );
  assert.deepEqual(sectionsFor("tasks").map((s) => s.label), ["My work", "Tasks"]);
  // Every other flag is ignored for them; only medals counts.
  const sections = sectionsFor("tasks", everything);
  assert.deepEqual(
    sections.map((s) => s.label),
    ["My work", "Tasks", "Medals"]
  );
  assert.deepEqual(
    sections.map((s) => s.href),
    ["/dashboard", "/dashboard/tasks", "/dashboard/medals"]
  );
});

test("no access means no sections", () => {
  assert.deepEqual(sectionsFor("none", everything), []);
});

test("full access follows the design's groups and order", () => {
  const sections = sectionsFor("full", everything);
  const groups = [...new Set(sections.map((s) => s.group))];
  assert.deepEqual(groups, ["", "Planner", "Management", "Community", "Admin"]);
  assert.deepEqual(
    sections.map((s) => s.label),
    ["My work", "Boards", "Releases", "Tasks", "Applications", "Reports", "Factions", "Members", "Medals", "Titles", "Forums", "Announcements", "Player profiles", "Games", "API keys", "Roles", "Audit log", "Settings"]
  );
});

test("full access hides sections the person can't open", () => {
  const none = Object.fromEntries(Object.keys(everything).map((k) => [k, false])) as SectionFlags;
  assert.deepEqual(sectionsFor("full", none).map((s) => s.label), ["My work"]);
  assert.deepEqual(sectionsFor("full", { ...none, settings: true, games: true }).map((s) => s.label), ["My work", "Games", "Settings"]);
});

test("a tasks-only user may open My work, the Tasks pages and Medals, nothing else", () => {
  for (const ok of ["/dashboard", "/dashboard/tasks", "/dashboard/tasks/new", "/dashboard/tasks/42", "/dashboard/medals"]) {
    assert.equal(tasksUserMayOpen(ok), true, ok);
  }
  for (const no of [
    "/dashboard/planner",
    "/dashboard/planner/the-pacific-war",
    "/dashboard/releases",
    "/dashboard/applications",
    "/dashboard/applications/new",
    "/dashboard/factions",
    "/dashboard/factions/3",
    "/dashboard/members",
    "/dashboard/settings",
    "/dashboard/logs",
    "/dashboard/api-keys",
    "/dashboard/profiles",
    "/dashboard/profiles/3/1",
    "/dashboard/tasksx",
    "/dashboard/medalsx",
    "/dashboard/medals/1",
    "/dashboard/career",
    "/dashboard/taskboard"
  ]) {
    assert.equal(tasksUserMayOpen(no), false, no);
  }
});
