import { test } from "node:test";
import assert from "node:assert/strict";
import { GAME_STATUS, RELEASE_KIND } from "@/lib/games/labels";
import { compareVersions, entrySlug, parseVersion, visibleTimeline } from "@/lib/games/versions";

test("labels are exact", () => {
  assert.deepEqual(Object.values(GAME_STATUS), ["Announced", "In development", "Early access", "Released", "Retired"]);
  assert.deepEqual(Object.values(RELEASE_KIND), ["Release", "Hotfix", "Devlog"]);
});

test("compareVersions orders numerically", () => {
  assert.ok(compareVersions("0.10", "0.9") > 0);
  assert.equal(compareVersions("v2.4", "2.4.0"), 0);
  assert.ok(compareVersions("1.0", "1.0.1") < 0);
});

test("parseVersion accepts numbers and rejects words", () => {
  assert.deepEqual(parseVersion("v0.9"), [0, 9]);
  assert.deepEqual(parseVersion("2.4.1"), [2, 4, 1]);
  assert.equal(parseVersion("beta"), null);
  assert.equal(parseVersion(""), null);
});

test("entrySlug", () => {
  assert.equal(entrySlug({ kind: "release", version: "0.9", title: "x" }), "v0-9");
  assert.equal(entrySlug({ kind: "hotfix", version: "v1.2.1", title: "x" }), "v1-2-1");
  assert.equal(entrySlug({ kind: "devlog", version: null, title: "Modelling the 88 mm Flak!" }), "modelling-the-88-mm-flak");
});

test("public timeline excludes drafts", () => {
  const rows = [
    { n: "draft", draft: true, published_at: new Date("2026-03-01") },
    { n: "unpublished", draft: false, published_at: null },
    { n: "old", draft: false, published_at: new Date("2026-01-01") },
    { n: "new", draft: false, published_at: new Date("2026-02-01") }
  ];
  assert.deepEqual(visibleTimeline(rows).map((r) => r.n), ["new", "old"]);
});
