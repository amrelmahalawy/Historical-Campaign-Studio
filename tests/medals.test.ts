import { test } from "node:test";
import assert from "node:assert/strict";
import type { OrgSnapshot } from "@/lib/tasks/rules";
import {
  awardRoute,
  canAward,
  canManageMedal,
  canRevoke,
  imageAllowed,
  medalActor,
  rackRibbons,
  rackRows,
  wearOrder,
  type MedalActor
} from "@/lib/medals/rules";

// Faction A (1) -> nation A1 (2) -> division A1a (3); nation A2 (6) is A1's sibling.
// Faction B (4) -> nation B1 (5).
const snap: OrgSnapshot = {
  units: [
    { id: 1, parentId: null },
    { id: 2, parentId: 1 },
    { id: 3, parentId: 2 },
    { id: 4, parentId: null },
    { id: 5, parentId: 4 },
    { id: 6, parentId: 1 }
  ],
  members: [
    { userId: 30, unitId: 3, rankOrder: 1 }, // division A1a
    { userId: 31, unitId: 6, rankOrder: 1 }, // sibling nation A2
    { userId: 32, unitId: 5, rankOrder: 1 }, // faction B
    { userId: 33, unitId: 2, rankOrder: 2 } // nation A1 itself
  ],
  command: [
    { userId: 20, unitId: 2 }, // nation A1 commander
    { userId: 21, unitId: 1 }, // faction A commander
    { userId: 22, unitId: 3 } // division A1a commander
  ]
};

const plain = (id: number): MedalActor => ({ id, isOwner: false, careerScopes: [] });
const nationCO = plain(20);
const factionCO = plain(21);
const divisionCO = plain(22);
const globalCareer: MedalActor = { id: 40, isOwner: false, careerScopes: [null] };
const branchCareer: MedalActor = { id: 41, isOwner: false, careerScopes: [2] }; // career.manage scoped to nation A1
const owner: MedalActor = { id: 1, isOwner: true, careerScopes: [] };

const general = { unitId: null, retired: false };
const factionMedal = { unitId: 1, retired: false };
const nationMedal = { unitId: 2, retired: false };
const siblingMedal = { unitId: 6, retired: false };
const otherFactionMedal = { unitId: 5, retired: false };

test("a nation commander creates and awards their nation's medal to a member of a division beneath", () => {
  assert.equal(canManageMedal(snap, nationCO, nationMedal), true);
  assert.equal(canManageMedal(snap, nationCO, { unitId: 3 }), true); // and the division's
  assert.equal(canAward(snap, nationCO, nationMedal, 30), true);
  assert.equal(canAward(snap, nationCO, nationMedal, 33), true); // a member of the nation itself
  assert.equal(awardRoute(snap, nationCO, nationMedal, 30), "command");
});

test("a nation commander can't award their medal to a member of a sibling nation or another faction", () => {
  assert.equal(canAward(snap, nationCO, nationMedal, 31), false);
  assert.equal(canAward(snap, nationCO, nationMedal, 32), false);
  assert.equal(canAward(snap, nationCO, siblingMedal, 31), false);
  assert.equal(canManageMedal(snap, nationCO, siblingMedal), false);
});

test("a nation commander can't edit or award the faction's medal", () => {
  assert.equal(canManageMedal(snap, nationCO, factionMedal), false);
  assert.equal(canAward(snap, nationCO, factionMedal, 30), false);
});

test("a faction commander can edit the nation's medal and award it beneath", () => {
  assert.equal(canManageMedal(snap, factionCO, nationMedal), true);
  assert.equal(canManageMedal(snap, factionCO, factionMedal), true);
  assert.equal(canAward(snap, factionCO, nationMedal, 30), true);
  assert.equal(canAward(snap, factionCO, factionMedal, 31), true);
  assert.equal(canManageMedal(snap, factionCO, otherFactionMedal), false);
});

test("a division commander can't edit the nation's medal above them", () => {
  assert.equal(canManageMedal(snap, divisionCO, nationMedal), false);
  assert.equal(canAward(snap, divisionCO, nationMedal, 30), false);
});

test("a career.manage holder scoped to one branch can't edit another branch's medal", () => {
  assert.equal(canManageMedal(snap, branchCareer, nationMedal), true);
  assert.equal(canManageMedal(snap, branchCareer, { unitId: 3 }), true);
  assert.equal(canManageMedal(snap, branchCareer, siblingMedal), false);
  assert.equal(canManageMedal(snap, branchCareer, factionMedal), false);
  assert.equal(canManageMedal(snap, branchCareer, otherFactionMedal), false);
  assert.equal(canAward(snap, branchCareer, nationMedal, 30), true);
  assert.equal(awardRoute(snap, branchCareer, nationMedal, 30), "career");
  assert.equal(canAward(snap, branchCareer, siblingMedal, 31), false);
});

test("general medals need career.manage with no scope", () => {
  assert.equal(canManageMedal(snap, globalCareer, general), true);
  assert.equal(canManageMedal(snap, owner, general), true);
  assert.equal(canManageMedal(snap, factionCO, general), false);
  assert.equal(canManageMedal(snap, branchCareer, general), false);
  assert.equal(canAward(snap, globalCareer, general, 32), true);
  assert.equal(canAward(snap, factionCO, general, 30), false);
  assert.equal(canAward(snap, branchCareer, general, 30), false);
  // Site-wide career.manage covers every unit's medals too.
  assert.equal(canManageMedal(snap, globalCareer, otherFactionMedal), true);
  assert.equal(canAward(snap, globalCareer, nationMedal, 30), true);
});

test("a unit medal only goes to members of that unit or beneath, even for site-wide career staff", () => {
  assert.equal(canAward(snap, globalCareer, nationMedal, 31), false);
  assert.equal(canAward(snap, globalCareer, nationMedal, 32), false);
  // Command staff of a unit beneath count as being in it.
  assert.equal(canAward(snap, factionCO, nationMedal, 22), true);
});

test("retired medals can't be awarded, but their awards can still be revoked", () => {
  const retired = { unitId: 2, retired: true };
  assert.equal(canAward(snap, nationCO, retired, 30), false);
  assert.equal(canAward(snap, globalCareer, { unitId: null, retired: true }, 30), false);
  assert.equal(canManageMedal(snap, nationCO, retired), true);
  assert.equal(canRevoke(snap, nationCO, retired, 30) !== null, true);
});

test("nobody but an owner awards or revokes their own medal", () => {
  assert.equal(canAward(snap, nationCO, nationMedal, 20), false);
  assert.equal(canAward(snap, globalCareer, general, 40), false);
  assert.equal(canRevoke(snap, nationCO, nationMedal, 20), null);
  assert.equal(canAward(snap, owner, general, 1), true);
});

test("revoking through command needs the member still in the medal unit's tree", () => {
  assert.equal(canRevoke(snap, nationCO, nationMedal, 30), "command");
  assert.equal(canRevoke(snap, nationCO, nationMedal, 31), null); // has since moved to the sibling nation
  assert.equal(canRevoke(snap, nationCO, nationMedal, 32), null);
  assert.equal(canRevoke(snap, divisionCO, nationMedal, 30), null);
  // career.manage covering the medal still reaches a member who moved (rank is checked in the action).
  assert.equal(canRevoke(snap, globalCareer, nationMedal, 31), "career");
  assert.equal(canRevoke(snap, globalCareer, nationMedal, 30), "career");
  assert.equal(canRevoke(snap, branchCareer, general, 30), null);
});

test("revoking through command never reaches command staff of a unit above the actor", () => {
  // The faction commander (21) also serves in division 3, so they're in the nation's tree.
  const s2: OrgSnapshot = { ...snap, members: [...snap.members, { userId: 21, unitId: 3, rankOrder: 1 }] };
  assert.equal(awardRoute(s2, nationCO, nationMedal, 21), "command");
  assert.equal(canRevoke(s2, nationCO, nationMedal, 21), null); // but they command unit 1, above the actor
  // A fellow commander of the same nation isn't above the actor.
  const s3: OrgSnapshot = { ...snap, command: [...snap.command, { userId: 24, unitId: 2 }] };
  assert.equal(canRevoke(s3, nationCO, nationMedal, 24), "command");
  // A division commander sits beneath: the nation commander may revoke their nation medal.
  assert.equal(canRevoke(snap, nationCO, nationMedal, 22), "command");
  // The other way round is refused: the division commander can't revoke from the nation commander.
  const divisionMedal = { unitId: 3, retired: false };
  assert.equal(canRevoke(snap, divisionCO, divisionMedal, 20), null);
});

test("owners can always revoke", () => {
  assert.equal(canRevoke(snap, owner, nationMedal, 31), "career");
  assert.equal(canRevoke(snap, owner, general, 1), "career");
});

test("a medal may only use public images its editor uploaded, or the one it already has", () => {
  const img = (id: number, ownerUserId: number | null, bucket = "media") => ({ id, ownerUserId, bucket });
  assert.equal(imageAllowed(img(7, 20), 20, null), true);
  assert.equal(imageAllowed(img(8, 99), 20, null), false); // someone else's upload, e.g. a draft release screenshot
  assert.equal(imageAllowed(img(8, 99), 20, 8), true); // unchanged picture on save
  assert.equal(imageAllowed(img(9, null), 20, null), false);
  assert.equal(imageAllowed(img(7, 20, "uploads"), 20, null), false); // private bucket never
  assert.equal(imageAllowed(img(7, 20, "uploads"), 20, 7), false);
  assert.equal(imageAllowed(null, 20, null), false);
  assert.equal(imageAllowed({ ...img(8, 99), medalArt: true }, 20, null), true); // already public medal art
  assert.equal(imageAllowed({ ...img(8, 99, "uploads"), medalArt: true }, 20, null), false);
});

test("medalActor reads career.manage scopes from roles", () => {
  const a = medalActor({
    id: 9,
    isOwner: false,
    roles: [
      { permissions: ["career.manage"], scopeOrgUnitId: 2 },
      { permissions: ["org.manage"], scopeOrgUnitId: null },
      { permissions: ["career.manage", "users.manage"], scopeOrgUnitId: null }
    ]
  });
  assert.deepEqual(a, { id: 9, isOwner: false, careerScopes: [2, null] });
  assert.deepEqual(medalActor({ id: 3, isOwner: false, roles: [] }).careerScopes, []);
});

test("wearOrder: general first by precedence then name, then the faction's before the nation's", () => {
  const a = (medalId: number, unitId: number | null, precedence: number, name: string, day = 1) => ({
    medalId,
    unitId,
    precedence,
    name,
    awardedAt: new Date(Date.UTC(2026, 0, day))
  });
  const awards = [
    a(1, 3, 1, "Division star"),
    a(2, 2, 5, "Nation cross"),
    a(3, null, 20, "Long service"),
    a(4, 1, 50, "Faction medal"),
    a(5, null, 10, "Valour"),
    a(6, 2, 1, "Nation star"),
    a(7, null, 10, "Bravery")
  ];
  assert.deepEqual(
    wearOrder(awards, snap).map((x) => x.name),
    ["Bravery", "Valour", "Long service", "Faction medal", "Nation star", "Nation cross", "Division star"]
  );
  // Doesn't mutate its input.
  assert.equal(awards[0].name, "Division star");
});

test("rack rows: full rows of three or four, the short row on top", () => {
  const n = (k: number) => Array.from({ length: k }, (_, i) => i);
  assert.deepEqual(rackRows(n(0), 3), []);
  assert.deepEqual(rackRows(n(2), 3), [[0, 1]]);
  assert.deepEqual(rackRows(n(3), 3), [[0, 1, 2]]);
  assert.deepEqual(rackRows(n(7), 3), [[0], [1, 2, 3], [4, 5, 6]]);
  assert.deepEqual(rackRows(n(6), 4), [[0, 1], [2, 3, 4, 5]]);
});

test("rack ribbons: one ribbon per medal, counting repeat awards, in wear order", () => {
  const worn = [
    { medalId: 5, name: "Valour" },
    { medalId: 2, name: "Cross" },
    { medalId: 5, name: "Valour" }
  ];
  assert.deepEqual(
    rackRibbons(worn).map((r) => [r.medalId, r.count]),
    [
      [5, 2],
      [2, 1]
    ]
  );
});
