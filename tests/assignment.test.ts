import { test } from "node:test";
import assert from "node:assert/strict";
import { mainAssignment } from "@/lib/assignment";

// Units 10 and 11 sit in faction 1; units 20 and 21 in faction 2.
const factionOf = (unit: number) => Math.floor(unit / 10);
const m = (unit_id: number, joined: string, rank_order: number | null) => ({ unit_id, joined_at: new Date(joined), rank_order });

test("no memberships, no main assignment", () => {
  assert.equal(mainAssignment([], factionOf), null);
});

test("the faction joined first wins, even against a higher rank order in another faction", () => {
  const first = m(10, "2026-01-01", 2);
  const later = m(20, "2026-03-01", 9);
  assert.equal(mainAssignment([later, first], factionOf), first);
});

test("within that faction, the highest rank wins, wherever it was joined", () => {
  const joinedFirst = m(10, "2026-01-01", 1);
  const promoted = m(11, "2026-02-01", 5);
  const otherFaction = m(20, "2026-01-15", 99);
  assert.equal(mainAssignment([joinedFirst, otherFaction, promoted], factionOf), promoted);
});

test("an unranked membership loses to a ranked one; equal ranks go to the older membership", () => {
  const unranked = m(10, "2026-01-01", null);
  const ranked = m(11, "2026-02-01", 1);
  assert.equal(mainAssignment([unranked, ranked], factionOf), ranked);
  const older = m(10, "2026-01-01", 3);
  const newer = m(11, "2026-02-01", 3);
  assert.equal(mainAssignment([newer, older], factionOf), older);
});
