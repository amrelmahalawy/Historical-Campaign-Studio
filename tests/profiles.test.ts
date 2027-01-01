import { test } from "node:test";
import assert from "node:assert/strict";
import { BatchBody, BatchEntry } from "@/lib/profiles/schemas";
import { DEFAULT_PROFILE, MAX_PROFILE_BYTES, applyDelta, isStatKey, levelFor, parseProfile, type GameProfile } from "@/lib/profiles/rules";

test("parseProfile accepts the default profile", () => {
  const r = parseProfile(DEFAULT_PROFILE);
  assert.equal(r.ok, true);
  if (r.ok) assert.deepEqual(r.profile, DEFAULT_PROFILE);
});

test("parseProfile fills missing parts from the default", () => {
  const r = parseProfile({ level: 3, xp: 500 });
  assert.equal(r.ok, true);
  if (r.ok) assert.deepEqual(r.profile, { ...DEFAULT_PROFILE, level: 3, xp: 500 });
});

test("parseProfile rejects a bad stat name", () => {
  const r = parseProfile({ ...DEFAULT_PROFILE, stats: { "Kills!": 1 } });
  assert.equal(r.ok, false);
  if (!r.ok) assert.match(r.error, /stat name/i);
});

test("parseProfile rejects more than 100 stats", () => {
  const stats = Object.fromEntries(Array.from({ length: 101 }, (_, i) => [`s${i}`, i]));
  const r = parseProfile({ ...DEFAULT_PROFILE, stats });
  assert.equal(r.ok, false);
  if (!r.ok) assert.match(r.error, /100/);
});

test("parseProfile rejects a profile over the size cap, naming the limit", () => {
  const r = parseProfile({ ...DEFAULT_PROFILE, extra: { blob: "x".repeat(70 * 1024) } });
  assert.equal(r.ok, false);
  if (!r.ok) assert.match(r.error, /64 KB/);
  assert.equal(MAX_PROFILE_BYTES, 65_536);
});

test("parseProfile rejects non-objects", () => {
  assert.equal(parseProfile(null).ok, false);
  assert.equal(parseProfile("hi").ok, false);
  assert.equal(parseProfile([1, 2]).ok, false);
});

test("applyDelta adds xp and stats", () => {
  const p: GameProfile = { ...DEFAULT_PROFILE, xp: 50, stats: { kills: 2 } };
  const out = applyDelta(p, { xp: 70, stats: { kills: 3, deaths: 1 } });
  assert.equal(out.xp, 120);
  assert.deepEqual(out.stats, { kills: 5, deaths: 1 });
  // The input is left alone.
  assert.deepEqual(p.stats, { kills: 2 });
});

test("a negative delta never takes a stat or xp below 0", () => {
  const p: GameProfile = { ...DEFAULT_PROFILE, xp: 10, stats: { kills: 2 } };
  const out = applyDelta(p, { xp: -50, stats: { kills: -5, deaths: -1 } });
  assert.equal(out.xp, 0);
  assert.equal(out.stats.kills, 0);
  assert.equal(out.stats.deaths, 0);
});

test("levelFor: floor(sqrt(xp / 100)) + 1", () => {
  assert.equal(levelFor(0), 1);
  assert.equal(levelFor(100), 2);
  assert.equal(levelFor(399), 2);
  assert.equal(levelFor(400), 3);
  assert.equal(levelFor(-5), 1);
});

test("reserved names are never stat keys", () => {
  for (const name of ["__proto__", "constructor", "prototype"]) {
    assert.equal(isStatKey(name), false, name);
    const r = parseProfile(JSON.parse(`{"stats":{"${name}":1}}`));
    assert.equal(r.ok, false, name);
    if (!r.ok) assert.match(r.error, /stat name/i);
  }
  assert.equal(isStatKey("kills"), true);
});

test("applyDelta reads only a profile's own stats, never inherited ones", () => {
  // JSON.parse makes "__proto__" an own key, as a request body would; an object literal wouldn't.
  const stats = JSON.parse('{"constructor": 2, "__proto__": 3, "prototype": 4, "kills": 1}') as Record<string, number>;
  assert.ok(Object.hasOwn(stats, "__proto__"));
  const out = applyDelta({ ...DEFAULT_PROFILE }, { stats });
  assert.equal(Object.getPrototypeOf(out.stats), Object.prototype);
  assert.deepEqual(Object.keys(out.stats), ["kills"]);
  assert.equal(out.stats.kills, 1);
  assert.equal(({} as Record<string, unknown>).polluted, undefined);
});

test("applyDelta treats a missing stat as 0 even when the name exists on Object.prototype", () => {
  const out = applyDelta({ ...DEFAULT_PROFILE, stats: { kills: 1 } }, { stats: { toString: 4 } as Record<string, number> });
  assert.equal(out.stats.toString, 4);
});

test("batch entries reject reserved stat names sent as JSON, before anything copies them", () => {
  for (const name of ["__proto__", "constructor", "prototype"]) {
    const r = BatchEntry.safeParse(JSON.parse(`{"robloxUserId":"1","stats":{"${name}":1}}`));
    assert.equal(r.success, false, name);
    if (!r.success) assert.match(r.error.issues[0].message, /reserved word/);
  }
});

test("batch entries accept good stats and reject bad shapes", () => {
  const ok = BatchEntry.safeParse(JSON.parse('{"robloxUserId":123,"xp":5,"stats":{"kills":2}}'));
  assert.equal(ok.success, true);
  if (ok.success) assert.deepEqual(ok.data, { robloxUserId: "123", xp: 5, stats: { kills: 2 } });
  assert.equal(BatchEntry.safeParse(JSON.parse('{"robloxUserId":"1"}')).success, true);
  for (const bad of ['{"robloxUserId":"1","stats":null}', '{"robloxUserId":"1","stats":[1]}', '{"robloxUserId":"1","stats":{"Kills":1}}', '{"robloxUserId":"x"}']) {
    assert.equal(BatchEntry.safeParse(JSON.parse(bad)).success, false, bad);
  }
  const tooMany = Object.fromEntries(Array.from({ length: 101 }, (_, i) => [`s${i}`, 1]));
  assert.equal(BatchEntry.safeParse({ robloxUserId: "1", stats: tooMany }).success, false);
  const entries = Array.from({ length: 51 }, () => ({ robloxUserId: "1" }));
  assert.equal(BatchBody.safeParse({ entries }).success, false);
  assert.equal(BatchBody.safeParse({ entries: entries.slice(0, 50) }).success, true);
});
