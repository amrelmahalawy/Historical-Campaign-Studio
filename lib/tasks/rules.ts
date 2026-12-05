import type { Area } from "./status";

/*
  Who may hand work to whom, and who may sign it off. Pure functions over a
  snapshot of the org tree so the rules can be tested without a database.
*/

export type OrgSnapshot = {
  units: { id: number; parentId: number | null }[];
  members: { userId: number; unitId: number; rankOrder: number | null }[];
  command: { userId: number; unitId: number }[];
};

export type Assignee = { kind: "user"; id: number } | { kind: "unit"; id: number };

function parentMap(snap: OrgSnapshot) {
  return new Map(snap.units.map((u) => [u.id, u.parentId]));
}

/** Strict descendants of a unit. */
export function beneath(snap: OrgSnapshot, unitId: number): Set<number> {
  const children = new Map<number, number[]>();
  for (const u of snap.units) {
    if (u.parentId !== null) children.set(u.parentId, [...(children.get(u.parentId) ?? []), u.id]);
  }
  const out = new Set<number>();
  const stack = [...(children.get(unitId) ?? [])];
  while (stack.length) {
    const id = stack.pop()!;
    if (out.has(id)) continue;
    out.add(id);
    stack.push(...(children.get(id) ?? []));
  }
  return out;
}

/** The top-level unit (faction) a unit belongs to. */
export function factionOf(snap: OrgSnapshot, unitId: number): number {
  const parents = parentMap(snap);
  const seen = new Set<number>();
  let cur = unitId;
  while (!seen.has(cur)) {
    seen.add(cur);
    const p = parents.get(cur);
    if (p === null || p === undefined) break;
    cur = p;
  }
  return cur;
}

/** Is the user the assignee, or command staff of the assigned unit? */
export function holds(snap: OrgSnapshot, userId: number, a: Assignee): boolean {
  if (a.kind === "user") return a.id === userId;
  return snap.command.some((c) => c.userId === userId && c.unitId === a.id);
}

/** A unit and everything beneath it. */
function withBeneath(snap: OrgSnapshot, unitIds: Iterable<number>): Set<number> {
  const out = new Set<number>();
  for (const id of unitIds) {
    out.add(id);
    for (const d of beneath(snap, id)) out.add(d);
  }
  return out;
}

/**
 * Faction-area hand-off. The actor must hold the task, and the target must be:
 *  1. a unit beneath a unit the actor commands, or beneath the holding unit;
 *  2. anyone in, or beneath, a unit the actor commands, whatever their rank;
 *  3. anyone of lower rank in the actor's own unit or beneath it.
 * Never the actor, never up the tree, never a sideways branch.
 */
export function canHandFaction(snap: OrgSnapshot, actorId: number, holder: Assignee, target: Assignee): boolean {
  if (!holds(snap, actorId, holder)) return false;
  if (target.kind === "user" && target.id === actorId) return false;

  const commanded = snap.command.filter((c) => c.userId === actorId).map((c) => c.unitId);
  // A unit the actor holds counts as one they command, but only if they are its command staff (holds ensures it).
  const commandScope = withBeneath(snap, commanded);

  if (target.kind === "unit") {
    const roots = holder.kind === "unit" ? [...commanded, holder.id] : commanded;
    for (const r of roots) if (beneath(snap, r).has(target.id)) return true;
    return false;
  }

  // Route 2: in or beneath a unit they command.
  const inCommandScope =
    snap.members.some((m) => m.userId === target.id && commandScope.has(m.unitId)) ||
    snap.command.some((c) => c.userId === target.id && commandScope.has(c.unitId));
  if (inCommandScope) return true;

  // Route 3: lower rank, in the actor's own unit or beneath it.
  for (const mine of snap.members) {
    if (mine.userId !== actorId || mine.rankOrder === null) continue;
    const scope = withBeneath(snap, [mine.unitId]);
    const myFaction = factionOf(snap, mine.unitId);
    const ok = snap.members.some(
      (t) =>
        t.userId === target.id &&
        scope.has(t.unitId) &&
        factionOf(snap, t.unitId) === myFaction &&
        t.rankOrder !== null &&
        t.rankOrder < mine.rankOrder!
    );
    if (ok) return true;
  }
  return false;
}

/** Everyone and every unit a faction-area holder may hand work to, for pickers. Built on canHandFaction. */
export function allowedTargets(
  snap: OrgSnapshot,
  actorId: number,
  holder: Assignee,
  people: { id: number; name: string }[]
): { units: number[]; users: number[] } {
  return {
    units: snap.units.filter((u) => canHandFaction(snap, actorId, holder, { kind: "unit", id: u.id })).map((u) => u.id),
    users: people.filter((p) => canHandFaction(snap, actorId, holder, { kind: "user", id: p.id })).map((p) => p.id)
  };
}

/** Staff, Moderation and Events: "below" means a lower role position. */
export function canHandStaff(actorRank: number, targetRank: number): boolean {
  return targetRank < actorRank;
}

export type SignOffContext = {
  system: "planner" | "management";
  area: Area;
  reviewRequestedBy: number | null;
  createdBy: number;
  actorId: number;
  actorHasPlanner: boolean;
  actorRank: number;
  creatorRank: number;
  snap: OrgSnapshot;
};

/** Never the person who asked for the review; otherwise by system and area. */
export function canSignOff(ctx: SignOffContext): boolean {
  if (ctx.reviewRequestedBy !== null && ctx.actorId === ctx.reviewRequestedBy) return false;
  if (ctx.system === "planner") return ctx.actorHasPlanner;
  if (ctx.area === "faction") {
    if (ctx.actorId === ctx.createdBy) return true;
    return canHandFaction(
      ctx.snap,
      ctx.actorId,
      { kind: "user", id: ctx.actorId },
      { kind: "user", id: ctx.createdBy }
    );
  }
  return ctx.actorId === ctx.createdBy || ctx.actorRank > ctx.creatorRank;
}

export type ViewTask = {
  system: "planner" | "management";
  area: Area;
  createdBy: number | null;
  assigneeUser: number | null;
  assigneeUnit: number | null;
  /** The parent task's giver and holder, for sub-tasks. */
  parentCreatedBy: number | null;
  parentUser: number | null;
  parentUnit: number | null;
  hasParent: boolean;
};

export type Viewer = { id: number; hasPlanner: boolean; hasManage: boolean };

/**
 * Who sees a task. Planner: anyone with planner.use. Staff, Moderation and Events have no tree:
 * tasks.manage, the giver, the holder (or their unit's command staff), and sub-tasks of tasks the
 * viewer gave or holds. Faction tasks add the tree: tasks held by anyone in, or any unit within,
 * a unit the viewer commands.
 */
export function canViewTask(snap: OrgSnapshot, viewer: Viewer, t: ViewTask): boolean {
  if (t.system === "planner") return viewer.hasPlanner;
  if (t.area !== "faction" && viewer.hasManage) return true;
  if (t.createdBy === viewer.id || t.assigneeUser === viewer.id) return true;
  const commanded = new Set(snap.command.filter((c) => c.userId === viewer.id).map((c) => c.unitId));
  if (t.assigneeUnit !== null && holds(snap, viewer.id, { kind: "unit", id: t.assigneeUnit })) return true;
  if (t.hasParent) {
    if (t.parentCreatedBy === viewer.id || t.parentUser === viewer.id) return true;
    if (t.parentUnit !== null && commanded.has(t.parentUnit)) return true;
  }
  if (t.area !== "faction") return false;
  const scope = withBeneath(snap, commanded);
  if (t.assigneeUnit !== null && scope.has(t.assigneeUnit)) return true;
  if (t.assigneeUser !== null) {
    const who = t.assigneeUser;
    if (snap.members.some((m) => m.userId === who && scope.has(m.unitId))) return true;
    if (snap.command.some((c) => c.userId === who && scope.has(c.unitId))) return true;
  }
  return false;
}
