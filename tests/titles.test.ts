import { test } from "node:test";
import assert from "node:assert/strict";
import { describe, earnedToGrant, meets, parseRule, ruleFromForm, type TitleFacts, type TitleRule } from "@/lib/titles/rules";

const DAY = 86_400_000;
const now = new Date("2026-12-05T12:00:00Z");
const facts = (over: Partial<TitleFacts> = {}): TitleFacts => ({
  joinedAt: new Date(now.getTime() - 365 * DAY),
  medalIds: [],
  games: {},
  ...over
});

test("days_served: met on the day, not the day before", () => {
  const rule: TitleRule = { kind: "days_served", days: 365 };
  assert.equal(meets(rule, facts(), now), true);
  assert.equal(meets(rule, facts({ joinedAt: new Date(now.getTime() - 364 * DAY) }), now), false);
  assert.equal(meets(rule, facts({ joinedAt: new Date(now.getTime() - 365 * DAY + 1000) }), now), false);
  // Dates from the database may come as strings.
  assert.equal(meets(rule, facts({ joinedAt: new Date(now.getTime() - 400 * DAY).toISOString() }), now), true);
});

test("medal_count: counts standing awards, met at exactly N", () => {
  const rule: TitleRule = { kind: "medal_count", count: 3 };
  assert.equal(meets(rule, facts({ medalIds: [1, 2] }), now), false);
  assert.equal(meets(rule, facts({ medalIds: [1, 2, 7] }), now), true);
  // The same medal awarded twice counts twice.
  assert.equal(meets(rule, facts({ medalIds: [1, 1, 1] }), now), true);
});

test("holds_medal: only that medal", () => {
  const rule: TitleRule = { kind: "holds_medal", medalId: 7 };
  assert.equal(meets(rule, facts({ medalIds: [1, 2] }), now), false);
  assert.equal(meets(rule, facts({ medalIds: [7] }), now), true);
});

test("game_level: met at exactly the level, in that game only", () => {
  const rule: TitleRule = { kind: "game_level", gameId: 2, level: 20 };
  assert.equal(meets(rule, facts({ games: { 2: { level: 19, stats: {} } } }), now), false);
  assert.equal(meets(rule, facts({ games: { 2: { level: 20, stats: {} } } }), now), true);
  assert.equal(meets(rule, facts({ games: { 3: { level: 99, stats: {} } } }), now), false);
  assert.equal(meets(rule, facts(), now), false);
});

test("game_stat: met at exactly the value; missing stats are zero", () => {
  const rule: TitleRule = { kind: "game_stat", gameId: 2, stat: "kills", value: 500 };
  assert.equal(meets(rule, facts({ games: { 2: { level: 1, stats: { kills: 499 } } } }), now), false);
  assert.equal(meets(rule, facts({ games: { 2: { level: 1, stats: { kills: 500 } } } }), now), true);
  assert.equal(meets(rule, facts({ games: { 2: { level: 1, stats: { wins: 900 } } } }), now), false);
  // Inherited keys never count as stats.
  const proto: TitleRule = { kind: "game_stat", gameId: 2, stat: "constructor", value: 1 };
  assert.equal(parseRule(proto).ok, false);
});

test("game_stat needs a value of at least 1: a zero rule would be met by everyone", () => {
  const zero = parseRule({ kind: "game_stat", gameId: 2, stat: "kills", value: 0 });
  assert.equal(zero.ok, false);
  if (!zero.ok) assert.match(zero.error, /at least 1/);
  assert.equal(parseRule({ kind: "game_stat", gameId: 2, stat: "kills", value: 1 }).ok, true);
});

test("parseRule accepts each kind, from an object or JSON text", () => {
  const rules: TitleRule[] = [
    { kind: "days_served", days: 30 },
    { kind: "medal_count", count: 5 },
    { kind: "holds_medal", medalId: 4 },
    { kind: "game_level", gameId: 1, level: 10 },
    { kind: "game_stat", gameId: 1, stat: "kills", value: 100 }
  ];
  for (const r of rules) {
    const a = parseRule(r);
    assert.equal(a.ok, true, r.kind);
    if (a.ok) assert.deepEqual(a.rule, r);
    const b = parseRule(JSON.stringify(r));
    assert.equal(b.ok, true, r.kind);
  }
});

test("parseRule rejects bad rules with a message", () => {
  const bad: unknown[] = [
    null,
    "not json",
    42,
    [],
    {},
    { kind: "nope", days: 3 },
    { kind: "days_served" },
    { kind: "days_served", days: 0 },
    { kind: "days_served", days: -5 },
    { kind: "days_served", days: 1.5 },
    { kind: "days_served", days: "30" },
    { kind: "medal_count", count: 0 },
    { kind: "holds_medal", medalId: 0 },
    { kind: "game_level", gameId: 1 },
    { kind: "game_stat", gameId: 1, stat: "Kills!", value: 3 },
    { kind: "game_stat", gameId: 1, stat: "kills", value: -1 },
    { kind: "days_served", days: 30, extra: true }
  ];
  for (const b of bad) {
    const r = parseRule(b);
    assert.equal(r.ok, false, JSON.stringify(b));
    if (!r.ok) assert.ok(r.error.length > 0);
  }
});

test("describe says the rule in plain words", () => {
  assert.equal(describe({ kind: "days_served", days: 365 }), "Served 365 days");
  assert.equal(describe({ kind: "days_served", days: 1 }), "Served 1 day");
  assert.equal(describe({ kind: "medal_count", count: 5 }), "Holds 5 medals");
  assert.equal(describe({ kind: "medal_count", count: 1 }), "Holds 1 medal");
  assert.equal(describe({ kind: "holds_medal", medalId: 4 }), "Holds medal #4");
  assert.equal(describe({ kind: "holds_medal", medalId: 4 }, { medals: new Map([[4, "Iron Cross"]]) }), "Holds the Iron Cross");
  assert.equal(describe({ kind: "game_level", gameId: 2, level: 20 }, { games: new Map([[2, "Normandy '44"]]) }), "Level 20 in Normandy '44");
  assert.equal(describe({ kind: "game_level", gameId: 2, level: 20 }), "Level 20 in game #2");
  assert.equal(
    describe({ kind: "game_stat", gameId: 2, stat: "tanks_destroyed", value: 1000 }, { games: new Map([[2, "Kursk"]]) }),
    "1,000 tanks destroyed in Kursk"
  );
});

test("earnedToGrant adds earned titles that are met, never granted, retired or held ones", () => {
  const titles = [
    { id: 1, kind: "earned" as const, rule: { kind: "days_served", days: 30 }, retired: false },
    { id: 2, kind: "earned" as const, rule: { kind: "medal_count", count: 9 }, retired: false },
    { id: 3, kind: "granted" as const, rule: null, retired: false },
    { id: 4, kind: "earned" as const, rule: { kind: "days_served", days: 1 }, retired: true },
    { id: 5, kind: "earned" as const, rule: { kind: "days_served", days: 1 }, retired: false },
    { id: 6, kind: "earned" as const, rule: { kind: "bogus" }, retired: false }
  ];
  assert.deepEqual(earnedToGrant(titles, [5], facts(), now), [1]);
});

test("sync never takes an earned title back, even when the facts no longer meet it", () => {
  // Earned title 2 needed 3 medals; one was revoked since, so the facts say 2.
  const titles = [{ id: 2, kind: "earned" as const, rule: { kind: "medal_count", count: 3 }, retired: false }];
  const plan = earnedToGrant(titles, [2], facts({ medalIds: [1, 2] }), now);
  assert.deepEqual(plan, []);
  // The plan is additions only: there is no way for it to say "remove".
  assert.ok(Array.isArray(plan));
});

test("ruleFromForm reads the rule builder's fields; parseRule then checks them", () => {
  const ok = parseRule(ruleFromForm({ ruleKind: "game_stat", gameId: "2", stat: " kills ", value: "500", days: "9" }));
  assert.deepEqual(ok, { ok: true, rule: { kind: "game_stat", gameId: 2, stat: "kills", value: 500 } });
  assert.equal(parseRule(ruleFromForm({ ruleKind: "days_served", days: "" })).ok, false);
  assert.equal(parseRule(ruleFromForm({ ruleKind: "days_served", days: "abc" })).ok, false);
  assert.equal(parseRule(ruleFromForm({ ruleKind: "nope" })).ok, false);
});
