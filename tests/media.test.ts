import { test } from "node:test";
import assert from "node:assert/strict";
import { checkOriginal, fitWithin, mediaKey } from "@/lib/media/rules";

test("fitWithin shrinks wide images and never upscales", () => {
  assert.deepEqual(fitWithin(4000, 2000), { w: 1920, h: 960 });
  assert.deepEqual(fitWithin(800, 600), { w: 800, h: 600 });
});

test("rejects unsupported and oversized files", () => {
  assert.match(checkOriginal({ type: "image/heic", size: 1000 }) ?? "", /PNG, JPEG, WebP or GIF/);
  assert.match(checkOriginal({ type: "image/png", size: 30 * 1024 * 1024 }) ?? "", /10 MB/);
  assert.equal(checkOriginal({ type: "image/png", size: 2_000_000 }), null);
});

test("mediaKey is dated and content-addressed", () => {
  assert.match(mediaKey("media", "ab".repeat(32)), /^\d{4}\/\d{2}\/[0-9a-f]{32}\.webp$/);
});
