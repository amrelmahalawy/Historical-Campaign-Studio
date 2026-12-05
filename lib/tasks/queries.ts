import "server-only";
import { can, type CurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { listGames, timeline } from "@/lib/games/data";
import type { GameStatus, ReleaseKind } from "@/lib/games/labels";
import type { MediaRow } from "@/lib/media/rules";
import { PERMISSIONS } from "@/lib/permissions";
import { loadOrgSnapshot, plannerPeople, ranksOf } from "./org";
import { allowedTargets, canHandStaff, canSignOff, canViewTask, holds, type Assignee, type OrgSnapshot } from "./rules";
import { MANAGEMENT_AREAS, type Area, type Priority, type TaskStatus } from "./status";

export type TaskRow = {
  id: number;
  system: "planner" | "management";
  area: Area;
  game_id: number | null;
  game_title: string | null;
  game_slug: string | null;
  parent_id: number | null;
  title: string;
  body: string;
  status: TaskStatus;
  priority: Priority;
  due_at: string | null;
  assignee_user_id: number | null;
  assignee_unit_id: number | null;
  assignee_name: string | null;
  created_by: number | null;
  creator_name: string | null;
  review_requested_by: number | null;
  signed_off_by: number | null;
  release_id: number | null;
  created_at: Date;
  updated_at: Date;
  child_total: number;
  child_done: number;
  parent_created_by: number | null;
  parent_user: number | null;
  parent_unit: number | null;
};

const SELECT = `SELECT t.id, t.system, t.area, t.game_id, g.title AS game_title, g.slug AS game_slug, t.parent_id,
    t.title, t.body, t.status, t.priority, to_char(t.due_at, 'YYYY-MM-DD') AS due_at,
    t.assignee_user_id, t.assignee_unit_id, COALESCE(au.display_name, an.name) AS assignee_name,
    t.created_by, cu.display_name AS creator_name, t.review_requested_by, t.signed_off_by, t.release_id,
    t.created_at, t.updated_at,
    (SELECT COUNT(*)::int FROM tasks c WHERE c.parent_id = t.id) AS child_total,
    (SELECT COUNT(*)::int FROM tasks c WHERE c.parent_id = t.id AND c.status = 'done') AS child_done,
    p.created_by AS parent_created_by, p.assignee_user_id AS parent_user, p.assignee_unit_id AS parent_unit
  FROM tasks t
  LEFT JOIN games g ON g.id = t.game_id
  LEFT JOIN users au ON au.id = t.assignee_user_id
  LEFT JOIN org_units an ON an.id = t.assignee_unit_id
  LEFT JOIN users cu ON cu.id = t.created_by
  LEFT JOIN tasks p ON p.id = t.parent_id`;

export const assigneeOf = (t: Pick<TaskRow, "assignee_user_id" | "assignee_unit_id">): Assignee =>
  t.assignee_user_id !== null ? { kind: "user", id: t.assignee_user_id } : { kind: "unit", id: t.assignee_unit_id! };

export async function taskById(id: number): Promise<TaskRow | null> {
  const rows = await query<TaskRow>(`${SELECT} WHERE t.id = $1`, [id]);
  return rows[0] ?? null;
}

export async function childrenOf(id: number): Promise<TaskRow[]> {
  return query<TaskRow>(`${SELECT} WHERE t.parent_id = $1 ORDER BY t.id`, [id]);
}

export async function boardFor(gameId: number): Promise<TaskRow[]> {
  return query<TaskRow>(
    `${SELECT} WHERE t.system = 'planner' AND t.game_id = $1
     ORDER BY CASE t.priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, t.id`,
    [gameId]
  );
}

/** Who sees which tasks: the pure rule in rules.ts, applied to a row. */
function visibility(me: CurrentUser, snap: OrgSnapshot) {
  const viewer = { id: me.id, hasPlanner: can(me, PERMISSIONS.PLANNER_USE), hasManage: can(me, PERMISSIONS.TASKS_MANAGE) };
  return (t: TaskRow): boolean =>
    canViewTask(snap, viewer, {
      system: t.system,
      area: t.area,
      createdBy: t.created_by,
      assigneeUser: t.assignee_user_id,
      assigneeUnit: t.assignee_unit_id,
      parentCreatedBy: t.parent_created_by,
      parentUser: t.parent_user,
      parentUnit: t.parent_unit,
      hasParent: t.parent_id !== null
    });
}

/** The same rule for a list of rows. */
export function filterVisible(me: CurrentUser, snap: OrgSnapshot, rows: TaskRow[]): TaskRow[] {
  return rows.filter(visibility(me, snap));
}

export type TaskFilters = { system?: "planner" | "management"; area?: Area; gameId?: number; status?: TaskStatus; open?: boolean };

export async function tasksVisibleTo(me: CurrentUser, filters: TaskFilters = {}): Promise<TaskRow[]> {
  const where: string[] = [];
  const params: (string | number)[] = [];
  const add = (sql: string, v: string | number) => {
    params.push(v);
    where.push(sql.replace("?", `$${params.length}`));
  };
  if (filters.system) add("t.system = ?", filters.system);
  if (filters.area) add("t.area = ?", filters.area);
  if (filters.gameId) add("t.game_id = ?", filters.gameId);
  if (filters.status) add("t.status = ?", filters.status);
  if (filters.open) where.push("t.status <> 'done'");
  const rows = await query<TaskRow>(
    `${SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY t.id DESC`,
    params
  );
  const visible = visibility(me, await loadOrgSnapshot());
  return rows.filter(visible);
}

export type SignOffContextTask = Pick<TaskRow, "system" | "area" | "review_requested_by" | "created_by" | "assignee_user_id">;

/** Can `me` sign this task off, given who asked for the review? */
export async function canSignOffTask(
  me: CurrentUser,
  t: SignOffContextTask,
  snap?: OrgSnapshot,
  ranks?: Map<number, number>
): Promise<boolean> {
  if (t.system === "planner" && t.assignee_user_id === me.id) return false;
  const s = snap ?? (await loadOrgSnapshot());
  const creator = t.created_by;
  const r = ranks ?? (await ranksOf(creator === null ? [] : [creator]));
  return canSignOff({
    system: t.system,
    area: t.area,
    reviewRequestedBy: t.review_requested_by,
    // A giver who has since left: nobody "gave" it, so only rank can approve.
    createdBy: creator ?? -1,
    actorId: me.id,
    actorHasPlanner: can(me, PERMISSIONS.PLANNER_USE),
    actorRank: me.rank,
    creatorRank: creator === null ? -1 : (r.get(creator) ?? -1),
    snap: s
  });
}

export type TaskAccess = { view: boolean; move: boolean; edit: boolean; hand: boolean; signOff: boolean; holder: boolean };

export async function taskAccess(me: CurrentUser, t: TaskRow): Promise<TaskAccess> {
  const snap = await loadOrgSnapshot();
  const view = visibility(me, snap)(t);
  const holder = holds(snap, me.id, assigneeOf(t));
  if (!view) return { view, move: false, edit: false, hand: false, signOff: false, holder };
  const signOff = await canSignOffTask(me, t, snap);
  if (t.system === "planner") {
    const planner = can(me, PERMISSIONS.PLANNER_USE);
    return { view, move: planner, edit: planner, hand: planner, signOff, holder };
  }
  // Someone who could sign it off may also send it back.
  const eligible = await canSignOffTask(me, { ...t, review_requested_by: null }, snap);
  const giver = t.created_by === me.id;
  return { view, move: holder || giver || eligible, edit: holder || giver, hand: holder, signOff, holder };
}

export type HandCandidates = { users: { id: number; name: string }[]; units: { id: number; name: string }[] };

/** Everyone `me` may pass this task to, according to the rules for its area. */
export async function handCandidates(me: CurrentUser, t: TaskRow): Promise<HandCandidates> {
  const current = assigneeOf(t);
  const notCurrent = (a: Assignee) => !(a.kind === current.kind && a.id === current.id);
  if (t.system === "planner") {
    const people = await plannerPeople();
    return { users: people.filter((p) => notCurrent({ kind: "user", id: p.id })), units: [] };
  }
  if (t.area !== "faction") {
    const all = await query<{ id: number; name: string }>("SELECT id, display_name AS name FROM users ORDER BY display_name");
    const ranks = await ranksOf(all.map((u) => u.id));
    return {
      users: all.filter((u) => notCurrent({ kind: "user", id: u.id }) && canHandStaff(me.rank, ranks.get(u.id) ?? -1)),
      units: []
    };
  }
  const snap = await loadOrgSnapshot();
  const [units, users] = await Promise.all([
    query<{ id: number; name: string }>("SELECT id, name FROM org_units ORDER BY name"),
    query<{ id: number; name: string }>("SELECT id, display_name AS name FROM users ORDER BY display_name")
  ]);
  const ok = allowedTargets(snap, me.id, current, users);
  return {
    units: units.filter((u) => ok.units.includes(u.id)),
    users: users.filter((u) => ok.users.includes(u.id))
  };
}

export type NewTaskOptions = {
  areas: Exclude<Area, "dev">[];
  byArea: Partial<Record<Area, HandCandidates>>;
};

/** Which Management areas `me` may start a task in, and who each one can go to. */
export async function newTaskOptions(me: CurrentUser): Promise<NewTaskOptions> {
  const snap = await loadOrgSnapshot();
  const areas: NewTaskOptions["areas"] = [];
  const byArea: NewTaskOptions["byArea"] = {};
  const everyone = await query<{ id: number; name: string }>("SELECT id, display_name AS name FROM users ORDER BY display_name");
  if (can(me, PERMISSIONS.TASKS_MANAGE)) {
    const ranks = await ranksOf(everyone.map((u) => u.id));
    // You may keep a Staff, Moderation or Events task yourself, or give it to someone ranked below you.
    const pool = everyone.filter((u) => u.id === me.id || canHandStaff(me.rank, ranks.get(u.id) ?? -1));
    for (const a of ["staff", "moderation", "events"] as const) {
      areas.push(a);
      byArea[a] = { units: [], users: pool };
    }
  }
  if (snap.command.some((c) => c.userId === me.id)) {
    const units = await query<{ id: number; name: string }>("SELECT id, name FROM org_units ORDER BY name");
    const ok = allowedTargets(snap, me.id, { kind: "user", id: me.id }, everyone);
    areas.push("faction");
    byArea.faction = {
      units: units.filter((u) => ok.units.includes(u.id)),
      users: everyone.filter((u) => ok.users.includes(u.id))
    };
  }
  return { areas, byArea };
}

export type GameAtAGlance = {
  id: number;
  title: string;
  slug: string;
  status: GameStatus;
  /** The newest published release or hotfix with a version; devlogs carry none. */
  version: string | null;
  versionKind: ReleaseKind | null;
  versionAt: Date | null;
};

export type MyWork = {
  assigned: TaskRow[];
  waiting: TaskRow[];
  given: TaskRow[];
  games: GameAtAGlance[];
};

const PRIORITY_ORDER: Record<Priority, number> = { urgent: 0, high: 1, medium: 2, low: 3 };

/** Most urgent first, then the nearest due date, then the oldest. */
function byUrgency(a: TaskRow, b: TaskRow) {
  return (
    PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] ||
    (a.due_at ?? "9999").localeCompare(b.due_at ?? "9999") ||
    a.id - b.id
  );
}

/** Every game's label and its latest version, from the published timeline only (drafts never appear). */
async function gamesAtAGlance(): Promise<GameAtAGlance[]> {
  return Promise.all(
    (await listGames()).map(async (g) => {
      const latest = (await timeline(g.id)).find((r) => r.version);
      return {
        id: g.id,
        title: g.title,
        slug: g.slug,
        status: g.status,
        version: latest?.version ?? null,
        versionKind: latest?.kind ?? null,
        versionAt: latest?.published_at ?? null
      };
    })
  );
}

/** My work: what is mine (or my units'), what waits for my sign-off, the orders I gave, and every game. */
export async function myWork(me: CurrentUser): Promise<MyWork> {
  const [snap, rows, games] = await Promise.all([loadOrgSnapshot(), tasksVisibleTo(me), gamesAtAGlance()]);
  const open = rows.filter((t) => t.status !== "done");
  const assigned = open.filter((t) => holds(snap, me.id, assigneeOf(t))).sort(byUrgency);
  const reviewing = open.filter((t) => t.status === "in_review");
  const ranks = await ranksOf(reviewing.map((t) => t.created_by).filter((x): x is number => x !== null));
  const waiting: TaskRow[] = [];
  for (const t of reviewing) if (await canSignOffTask(me, t, snap, ranks)) waiting.push(t);
  waiting.sort(byUrgency);
  const given = open.filter((t) => t.created_by === me.id && t.system === "management" && t.parent_id === null).sort(byUrgency);
  return { assigned, waiting, given, games };
}

export type TaskEvent = { id: number; kind: string; actor: string | null; detail: Record<string, unknown> | null; created_at: Date };
export type TaskComment = { id: number; author: string | null; body: string; created_at: Date };

export async function eventsFor(id: number) {
  return query<TaskEvent>(
    `SELECT e.id, e.kind, u.display_name AS actor, e.detail, e.created_at
     FROM task_events e LEFT JOIN users u ON u.id = e.actor_user_id WHERE e.task_id = $1 ORDER BY e.id`,
    [id]
  );
}

export async function commentsFor(id: number) {
  return query<TaskComment>(
    `SELECT c.id, u.display_name AS author, c.body, c.created_at
     FROM task_comments c LEFT JOIN users u ON u.id = c.author WHERE c.task_id = $1 ORDER BY c.id`,
    [id]
  );
}

export async function mediaFor(id: number): Promise<MediaRow[]> {
  return query<MediaRow>(
    `SELECT m.id, m.bucket, m.key, m.width, m.height, m.bytes
     FROM task_media tm JOIN media m ON m.id = tm.media_id WHERE tm.task_id = $1 ORDER BY tm.position`,
    [id]
  );
}

const FREE_DONE = `FROM tasks t WHERE t.system = 'planner' AND t.game_id = $1 AND t.status = 'done' AND t.release_id IS NULL
    AND NOT EXISTS (SELECT 1 FROM release_tasks rt WHERE rt.task_id = t.id)`;

/** Done Planner tasks for a game that no release (draft or published) has picked up yet. */
export async function unreleasedDone(gameId: number): Promise<number> {
  const rows = await query<{ n: number }>(`SELECT COUNT(*)::int AS n ${FREE_DONE}`, [gameId]);
  return rows[0].n;
}

/** The same tasks with titles, oldest finished first, for starting a release's notes. */
export async function unreleasedDoneTasks(gameId: number): Promise<{ id: number; title: string; area: string }[]> {
  return query<{ id: number; title: string; area: string }>(
    `SELECT t.id, t.title, t.area ${FREE_DONE} ORDER BY t.done_at NULLS FIRST, t.id`,
    [gameId]
  );
}

export const isManagementArea = (a: string): a is (typeof MANAGEMENT_AREAS)[number] =>
  (MANAGEMENT_AREAS as readonly string[]).includes(a);
