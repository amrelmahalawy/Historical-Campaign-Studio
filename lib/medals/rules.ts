import { beneath, type OrgSnapshot } from "@/lib/tasks/rules";

/*
  Who may create, edit, award and revoke medals, and the order they're worn in.
  Pure functions over Task 3's org snapshot so they can be tested without a database.

  - General medals (no unit): owners and holders of career.manage with no org scope.
  - A unit's medals: command staff of that unit or any unit above it, and career.manage
    holders whose role scope is that unit or above it (an unscoped role covers everything).
  - A unit's medal goes only to members (or command staff) of that unit or a unit beneath.
  - Retired medals can't be awarded. Nobody but an owner awards or revokes their own medal.
  - Revoking through the chain of command needs the member still in the unit's tree and not
    commanding a unit above the actor; owners can always revoke.
*/

export type MedalActor = {
  id: number;
  isOwner: boolean;
  /** The org scope of each role granting career.manage: null means site-wide. */
  careerScopes: (number | null)[];
};

export type MedalRef = { unitId: number | null; retired?: boolean };

/** How an award or revocation is authorised: through the chain of command, or through career.manage. */
export type MedalRoute = "command" | "career";

const CAREER_MANAGE = "career.manage";

/** Build the actor from a signed-in user's roles. */
export function medalActor(u: {
  id: number;
  isOwner: boolean;
  roles: { permissions: readonly string[]; scopeOrgUnitId: number | null }[];
}): MedalActor {
  return {
    id: u.id,
    isOwner: u.isOwner,
    careerScopes: u.roles.filter((r) => r.permissions.includes(CAREER_MANAGE)).map((r) => r.scopeOrgUnitId ?? null)
  };
}

/** Is `unitId` the root itself or somewhere beneath it? */
function within(snap: OrgSnapshot, root: number, unitId: number) {
  return root === unitId || beneath(snap, root).has(unitId);
}

/** career.manage reach: site-wide covers everything, including general medals; a scoped role covers its branch. */
function careerCovers(snap: OrgSnapshot, actor: MedalActor, unitId: number | null): boolean {
  if (actor.isOwner || actor.careerScopes.includes(null)) return true;
  if (unitId === null) return false;
  return actor.careerScopes.some((root) => root !== null && within(snap, root, unitId));
}

/** Command staff of the unit or of any unit above it. */
function commandCovers(snap: OrgSnapshot, actorId: number, unitId: number): boolean {
  return snap.command.some((c) => c.userId === actorId && within(snap, c.unitId, unitId));
}

/** Is the person a member, or command staff, of the unit or of a unit beneath it? */
export function inUnitTree(snap: OrgSnapshot, userId: number, unitId: number): boolean {
  return (
    snap.members.some((m) => m.userId === userId && within(snap, unitId, m.unitId)) ||
    snap.command.some((c) => c.userId === userId && within(snap, unitId, c.unitId))
  );
}

/** Create, edit, retire or delete the medal (and create new ones for the same owner). */
export function canManageMedal(snap: OrgSnapshot, actor: MedalActor, medal: MedalRef): boolean {
  if (medal.unitId === null) return careerCovers(snap, actor, null);
  return commandCovers(snap, actor.id, medal.unitId) || careerCovers(snap, actor, medal.unitId);
}

/**
 * The route that lets `actor` give `medal` to `recipientId`, or null. Ignores whether the medal is
 * retired (see canAward). The chain of command wins when both routes apply, because career.manage
 * also needs the actor to outrank the member by role, which the server action checks.
 */
export function awardRoute(snap: OrgSnapshot, actor: MedalActor, medal: MedalRef, recipientId: number): MedalRoute | null {
  if (recipientId === actor.id && !actor.isOwner) return null;
  if (medal.unitId === null) return careerCovers(snap, actor, null) ? "career" : null;
  if (!inUnitTree(snap, recipientId, medal.unitId)) return null;
  if (commandCovers(snap, actor.id, medal.unitId)) return "command";
  if (careerCovers(snap, actor, medal.unitId)) return "career";
  return null;
}

export function canAward(snap: OrgSnapshot, actor: MedalActor, medal: MedalRef, recipientId: number): boolean {
  return !medal.retired && awardRoute(snap, actor, medal, recipientId) !== null;
}

/** Does the person sit on the command staff of a unit strictly above one the actor commands? */
function commandsAbove(snap: OrgSnapshot, userId: number, actorId: number): boolean {
  const mine = snap.command.filter((c) => c.userId === actorId).map((c) => c.unitId);
  return snap.command.some((c) => c.userId === userId && mine.some((u) => beneath(snap, c.unitId).has(u)));
}

/**
 * Who may take an award back. Owners always may. Through the chain of command, the member must
 * still serve in the medal unit's tree and mustn't command a unit above the actor; otherwise
 * career.manage covering the medal (plus outranking by role, checked in the action) is needed.
 */
export function canRevoke(snap: OrgSnapshot, actor: MedalActor, medal: MedalRef, recipientId: number): MedalRoute | null {
  if (actor.isOwner) return "career";
  if (recipientId === actor.id) return null;
  if (medal.unitId === null) return careerCovers(snap, actor, null) ? "career" : null;
  if (
    commandCovers(snap, actor.id, medal.unitId) &&
    inUnitTree(snap, recipientId, medal.unitId) &&
    !commandsAbove(snap, recipientId, actor.id)
  ) {
    return "command";
  }
  if (careerCovers(snap, actor, medal.unitId)) return "career";
  return null;
}

/**
 * May a medal show this picture? Only an image in the public bucket that the actor uploaded,
 * or the one the medal already uses (so saving unchanged pictures works). Media ids are
 * sequential and the bucket also holds draft release screenshots, so any other id is refused.
 */
export function imageAllowed(
  media: { id: number; bucket: string; ownerUserId: number | null; medalArt?: boolean } | null,
  actorId: number,
  currentId: number | null
): boolean {
  if (!media || media.bucket !== "media") return false;
  // medalArt: the picture already shows on some medal, so it is public medal art, not a draft screenshot.
  // This also covers the content-hash dedupe, where an identical file keeps its first uploader.
  return media.id === currentId || media.ownerUserId === actorId || media.medalArt === true;
}

/** Depth (a faction is 0, a nation 1, ...) and top-level faction of a unit, from a parent map. */
function placeOf(parents: Map<number, number | null>, unitId: number): { depth: number; faction: number } {
  const seen = new Set<number>([unitId]);
  let depth = 0;
  let faction = unitId;
  let cur = parents.get(unitId);
  while (cur !== null && cur !== undefined && !seen.has(cur)) {
    seen.add(cur);
    depth += 1;
    faction = cur;
    cur = parents.get(cur);
  }
  return { depth, faction };
}

/** How deep a unit sits: a faction is 0, a nation 1, and so on. */
export function depthOf(snap: OrgSnapshot, unitId: number): number {
  return placeOf(new Map(snap.units.map((u) => [u.id, u.parentId])), unitId).depth;
}

export type WornAward = { medalId: number; unitId: number | null; precedence: number; name: string; awardedAt: Date | string };

const time = (d: Date | string) => new Date(d).getTime();

/**
 * Order of wear: general medals first (by precedence, then name), then unit medals from the
 * member's highest unit down (faction, then nation, then the units beneath), each unit's by
 * precedence. Lower precedence numbers are worn first. Returns a new array.
 */
export function wearOrder<A extends WornAward>(awards: readonly A[], snap: OrgSnapshot): A[] {
  // Sort keys are worked out once per award, from one parent map, before sorting.
  const parents = new Map(snap.units.map((u) => [u.id, u.parentId]));
  const keyed = awards.map((a) => {
    const place = a.unitId === null ? { depth: 0, faction: 0 } : placeOf(parents, a.unitId);
    return { a, general: a.unitId === null ? 0 : 1, ...place, unit: a.unitId ?? 0, at: time(a.awardedAt) };
  });
  keyed.sort(
    (x, y) =>
      x.general - y.general ||
      x.depth - y.depth ||
      x.faction - y.faction ||
      x.unit - y.unit ||
      x.a.precedence - y.a.precedence ||
      x.a.name.localeCompare(y.a.name) ||
      x.at - y.at
  );
  return keyed.map((k) => k.a);
}

/** One ribbon per medal (repeat awards are counted, not repeated), keeping wear order. */
export function rackRibbons<A extends { medalId: number }>(worn: readonly A[]): (A & { count: number })[] {
  const out: (A & { count: number })[] = [];
  const at = new Map<number, number>();
  for (const a of worn) {
    const i = at.get(a.medalId);
    if (i === undefined) {
      at.set(a.medalId, out.length);
      out.push({ ...a, count: 1 });
    } else {
      out[i].count += 1;
    }
  }
  return out;
}

/**
 * Lay ribbons out like a real rack: full rows of `perRow`, with any short row on top (it holds
 * the senior ribbons and is centred by the component).
 */
export function rackRows<T>(items: readonly T[], perRow: number): T[][] {
  if (!items.length) return [];
  const short = items.length % perRow;
  const rows: T[][] = short ? [items.slice(0, short)] : [];
  for (let i = short; i < items.length; i += perRow) rows.push(items.slice(i, i + perRow));
  return rows;
}

/** Racks wrap in threes, or fours once they grow long. */
export function rackWidth(count: number): number {
  return count > 9 ? 4 : 3;
}
