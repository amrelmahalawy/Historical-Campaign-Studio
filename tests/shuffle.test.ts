import { test } from "node:test";
import assert from "node:assert/strict";
import { nextCampaign, pickCampaign } from "@/lib/landing/shuffle";

const ALL = ["normandy", "alamein", "kursk", "ardennes", "iwojima"] as const;

test("nextCampaign never returns the current campaign when there are two or more", () => {
  for (const current of ALL) {
    for (let i = 0; i < 100; i++) {
      const r = i / 100;
      assert.notEqual(nextCampaign(current, ALL, () => r), current);
    }
    // The very top of the range (and a misbehaving rand returning 1) still lands on another campaign.
    assert.notEqual(nextCampaign(current, ALL, () => 0.999999), current);
    assert.notEqual(nextCampaign(current, ALL, () => 1), current);
  }
});

test("nextCampaign can reach every other campaign", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 100; i++) seen.add(nextCampaign("kursk", ALL, () => i / 100));
  assert.deepEqual([...seen].sort(), ["alamein", "ardennes", "iwojima", "normandy"]);
});

test("nextCampaign alternates between two campaigns", () => {
  assert.equal(nextCampaign("a", ["a", "b"], () => 0.7), "b");
  assert.equal(nextCampaign("b", ["a", "b"], () => 0.1), "a");
});

test("nextCampaign keeps the only campaign there is", () => {
  assert.equal(nextCampaign("normandy", ["normandy"], () => 0.5), "normandy");
  assert.equal(nextCampaign("normandy", [], () => 0.5), "normandy");
});

test("pickCampaign picks within the list, and nothing from an empty one", () => {
  assert.equal(pickCampaign(ALL, () => 0), "normandy");
  assert.equal(pickCampaign(ALL, () => 0.999), "iwojima");
  assert.equal(pickCampaign(ALL, () => 1), "iwojima");
  assert.equal(pickCampaign([], () => 0.5), undefined);
});
