import { test } from "node:test";
import assert from "node:assert/strict";
import { allow, hashKey, keyPrefix, newKeySecret } from "@/lib/apikeys/rules";

test("newKeySecret is hcs_ plus 40 base62 characters, and never repeats", () => {
  const a = newKeySecret();
  const b = newKeySecret();
  assert.match(a, /^hcs_[0-9A-Za-z]{40}$/);
  assert.match(b, /^hcs_[0-9A-Za-z]{40}$/);
  assert.notEqual(a, b);
});

test("hashKey is a stable 64-character hex digest", () => {
  const h = hashKey("hcs_x");
  assert.match(h, /^[0-9a-f]{64}$/);
  assert.equal(hashKey("hcs_x"), h);
  assert.notEqual(hashKey("hcs_y"), h);
});

test("keyPrefix is the 8 characters after hcs_", () => {
  assert.equal(keyPrefix("hcs_ABCDEFGHrest"), "ABCDEFGH");
});

test("allow with a limit of 120 permits 120 calls a minute, refuses the 121st, and resets after 60 s", () => {
  const t0 = 1_000_000;
  let window: { start: number; count: number } | undefined;
  for (let i = 0; i < 120; i++) {
    const r = allow(window, t0 + i * 100, 120);
    assert.equal(r.ok, true, `call ${i + 1}`);
    window = r.window;
  }
  const refused = allow(window, t0 + 30_000, 120);
  assert.equal(refused.ok, false);
  assert.ok(refused.retryAfterSec >= 1 && refused.retryAfterSec <= 60, `retryAfterSec ${refused.retryAfterSec}`);
  assert.equal(refused.retryAfterSec, 30);

  const later = allow(refused.window, t0 + 60_000, 120);
  assert.equal(later.ok, true);
  assert.equal(later.window.count, 1);
});

test("allow honours a custom limit and window", () => {
  let w = allow(undefined, 0, 2, 1000).window;
  w = allow(w, 10, 2, 1000).window;
  const r = allow(w, 20, 2, 1000);
  assert.equal(r.ok, false);
  assert.equal(r.retryAfterSec, 1);
});

test("allow uses whatever limit the key has", () => {
  let w: { start: number; count: number } | undefined;
  for (let i = 0; i < 10; i++) {
    const r = allow(w, i, 10);
    assert.equal(r.ok, true);
    w = r.window;
  }
  assert.equal(allow(w, 50, 10).ok, false);
});
