import { test } from "node:test";
import assert from "node:assert/strict";
import {
  beneath,
  canHandFaction,
  allowedTargets,
  canHandStaff,
  canSignOff,
  canViewTask,
  factionOf,
  holds,
  type OrgSnapshot
} from "@/lib/tasks/rules";

// Faction A (1) -> nation A1 (2) -> division A1a (3). Faction B (4) -> nation B1 (5).
// Ranks in faction A: Private 1, Sergeant 2, Captain 3, General 4.
const snap: OrgSnapshot = {
  units: [
    { id: 1, parentId: null },
    { id: 2, parentId: 1 },
    { id: 3, parentId: 2 },
    { id: 4, parentId: null },
    { id: 5, parentId: 4 }
  ],
  members: [
    { userId: 10, unitId: 2, rankOrder: 3 }, // Captain in 2
    { userId: 11, unitId: 2, rankOrder: 2 }, // Sergeant in 2
    { userId: 12, unitId: 3, rankOrder: 2 }, // Sergeant in 3
    { userId: 13, unitId: 3, rankOrder: 4 }, // General in 3
    { userId: 14, unitId: 3, rankOrder: 1 }, // Private in 3
    { userId: 15, unitId: 5, rankOrder: 2 }, // Sergeant in 5
    { userId: 16, unitId: 5, rankOrder: 1 }, // member of 5
    { userId: 17, unitId: 2, rankOrder: 3 } // Captain in 2, equal to 10
  ],
  command: [{ userId: 20, unitId: 2 }]
};
const user = (id: number) => ({ kind: "user", id }) as const;
const unit = (id: number) => ({ kind: "unit", id }) as const;

test("tree helpers", () => {
  assert.deepEqual([...beneath(snap, 1)].sort(), [2, 3]);
  assert.deepEqual([...beneath(snap, 3)], []);
  assert.equal(factionOf(snap, 3), 1);
  assert.equal(factionOf(snap, 5), 4);
  assert.equal(holds(snap, 20, unit(2)), true);
  assert.equal(holds(snap, 20, unit(3)), false);
  assert.equal(holds(snap, 10, user(10)), true);
  assert.equal(holds(snap, 10, unit(2)), false);
});

test("refuses sideways hand-off", () => {
  const holder = unit(2);
  assert.equal(canHandFaction(snap, 20, holder, unit(5)), false);
  assert.equal(canHandFaction(snap, 20, holder, user(15)), false);
  assert.equal(canHandFaction(snap, 20, holder, user(16)), false);
  assert.equal(canHandFaction(snap, 20, holder, unit(4)), false);
  assert.equal(canHandFaction(snap, 20, holder, unit(1)), false);
  assert.equal(canHandFaction(snap, 20, holder, unit(2)), false);
});

test("command route reaches units and people beneath, whatever their rank", () => {
  const holder = unit(2);
  assert.equal(canHandFaction(snap, 20, holder, unit(3)), true);
  assert.equal(canHandFaction(snap, 20, holder, user(13)), true);
  assert.equal(canHandFaction(snap, 20, holder, user(14)), true);
  assert.equal(canHandFaction(snap, 20, holder, user(10)), true);
  assert.equal(canHandFaction(snap, 20, holder, user(20)), false); // never themself
});

test("rank route: lower rank in own unit or beneath, same faction only", () => {
  const holder = user(10);
  assert.equal(canHandFaction(snap, 10, holder, user(11)), true);
  assert.equal(canHandFaction(snap, 10, holder, user(12)), true);
  assert.equal(canHandFaction(snap, 10, holder, user(14)), true);
  assert.equal(canHandFaction(snap, 10, holder, user(13)), false); // General
  assert.equal(canHandFaction(snap, 10, holder, user(17)), false); // equal rank
  assert.equal(canHandFaction(snap, 10, holder, user(15)), false); // other faction
  assert.equal(canHandFaction(snap, 10, holder, user(10)), false);
  assert.equal(canHandFaction(snap, 10, holder, unit(3)), false); // rank alone does not task units
});

test("cannot hand up", () => {
  assert.equal(canHandFaction(snap, 12, user(12), unit(2)), false);
  assert.equal(canHandFaction(snap, 12, user(12), user(10)), false);
  assert.equal(canHandFaction(snap, 12, user(12), user(11)), false); // 11 is in 2, above 12's unit
});

test("the actor must hold the task", () => {
  assert.equal(canHandFaction(snap, 20, unit(3), unit(3)), false);
  assert.equal(canHandFaction(snap, 10, user(11), user(14)), false);
});

test("staff areas hand down by role position", () => {
  assert.equal(canHandStaff(50, 49), true);
  assert.equal(canHandStaff(50, 50), false);
  assert.equal(canHandStaff(50, 51), false);
});

test("blocks self sign-off", () => {
  const base = {
    system: "management" as const,
    area: "staff" as const,
    reviewRequestedBy: 7,
    createdBy: 7,
    actorId: 7,
    actorHasPlanner: true,
    actorRank: 256,
    creatorRank: 10,
    snap
  };
  assert.equal(canSignOff(base), false);
  assert.equal(canSignOff({ ...base, system: "planner", area: "dev" }), false);
  assert.equal(canSignOff({ ...base, area: "faction" }), false);
  // someone else may
  assert.equal(canSignOff({ ...base, actorId: 8, createdBy: 8 }), true);
  assert.equal(canSignOff({ ...base, actorId: 8, createdBy: 9, actorRank: 60, creatorRank: 50 }), true);
  assert.equal(canSignOff({ ...base, actorId: 8, createdBy: 9, actorRank: 50, creatorRank: 50 }), false);
});

test("planner sign-off needs planner access; faction sign-off needs to outrank the giver", () => {
  const p = { system: "planner" as const, area: "dev" as const, reviewRequestedBy: 1, createdBy: 2, actorId: 3, actorHasPlanner: true, actorRank: 0, creatorRank: 0, snap };
  assert.equal(canSignOff(p), true);
  assert.equal(canSignOff({ ...p, actorHasPlanner: false }), false);
  const f = { system: "management" as const, area: "faction" as const, reviewRequestedBy: 14, createdBy: 11, actorId: 20, actorHasPlanner: false, actorRank: 0, creatorRank: 0, snap };
  assert.equal(canSignOff(f), true); // 20 commands unit 2, 11 is in 2
  assert.equal(canSignOff({ ...f, actorId: 12 }), false);
  assert.equal(canSignOff({ ...f, actorId: 11, createdBy: 11, reviewRequestedBy: 14 }), true); // the giver
});

const base = {
  system: "management" as const,
  area: "moderation" as const,
  createdBy: 99,
  assigneeUser: null,
  assigneeUnit: null,
  parentCreatedBy: null,
  parentUser: null,
  parentUnit: null,
  hasParent: false
};
const viewer = (id: number, hasManage = false) => ({ id, hasPlanner: false, hasManage });

test("a faction commander cannot see a Moderation task held by a member of their unit", () => {
  const t = { ...base, assigneeUser: 11 }; // 11 is in unit 2, commanded by 20
  assert.equal(canViewTask(snap, viewer(20), t), false);
  assert.equal(canViewTask(snap, viewer(20), { ...t, area: "staff" }), false);
  assert.equal(canViewTask(snap, viewer(20), { ...t, area: "events" }), false);
  assert.equal(canViewTask(snap, viewer(11), t), true); // the holder
  assert.equal(canViewTask(snap, viewer(99), t), true); // the giver
});

test("tasks.manage sees every Staff, Moderation and Events task, but not Faction ones", () => {
  for (const area of ["staff", "moderation", "events"] as const) {
    assert.equal(canViewTask(snap, viewer(50, true), { ...base, area, assigneeUser: 11 }), true);
  }
  assert.equal(canViewTask(snap, viewer(50, true), { ...base, area: "faction", assigneeUser: 11 }), false);
});

test("the giver and holder of a task see its sub-tasks", () => {
  const sub = { ...base, area: "staff" as const, createdBy: 77, assigneeUser: 88, hasParent: true, parentCreatedBy: 5, parentUser: 6 };
  assert.equal(canViewTask(snap, viewer(5), sub), true);
  assert.equal(canViewTask(snap, viewer(6), sub), true);
  assert.equal(canViewTask(snap, viewer(7), sub), false);
});

test("a faction commander sees a Faction task held by a unit or person beneath them", () => {
  const f = { ...base, area: "faction" as const };
  assert.equal(canViewTask(snap, viewer(20), { ...f, assigneeUnit: 3 }), true);
  assert.equal(canViewTask(snap, viewer(20), { ...f, assigneeUser: 14 }), true);
  assert.equal(canViewTask(snap, viewer(20), { ...f, assigneeUnit: 5 }), false);
  assert.equal(canViewTask(snap, viewer(20), { ...f, assigneeUser: 15 }), false);
  assert.equal(canViewTask(snap, viewer(12), { ...f, assigneeUnit: 2 }), false); // not up the tree
});

test("allowedTargets lists what the commander of unit 2 may hand to", () => {
  const people = [10, 11, 12, 13, 14, 15, 16, 17, 20].map((id) => ({ id, name: `u${id}` }));
  const out = allowedTargets(snap, 20, unit(2), people);
  assert.deepEqual(out.units, [3]);
  assert.deepEqual([...out.users].sort((a, b) => a - b), [10, 11, 12, 13, 14, 17]);
});
