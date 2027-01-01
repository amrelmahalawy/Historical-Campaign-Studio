/*
  A member's main assignment (design section 13): the one their profile header, rank badge and
  dog tags show. Pure, so it can be tested.

  The faction they joined first wins, then their highest rank within that faction (ties go to
  the older membership). Rank orders belong to one faction's ladder, so they are only ever
  compared within a faction, never across two.
*/

export type Assignment = { unit_id: number; joined_at: Date | string; rank_order: number | null };

const time = (d: Date | string) => new Date(d).getTime();

export function mainAssignment<M extends Assignment>(memberships: M[], factionOf: (unitId: number) => number): M | null {
  if (memberships.length === 0) return null;
  // The faction joined first: the one holding the earliest membership.
  let first = memberships[0];
  for (const m of memberships) if (time(m.joined_at) < time(first.joined_at)) first = m;
  const faction = factionOf(first.unit_id);
  let best: M | null = null;
  for (const m of memberships) {
    if (factionOf(m.unit_id) !== faction) continue;
    if (!best) {
      best = m;
      continue;
    }
    const a = m.rank_order ?? -Infinity;
    const b = best.rank_order ?? -Infinity;
    if (a > b || (a === b && time(m.joined_at) < time(best.joined_at))) best = m;
  }
  return best;
}
