import { test } from "node:test";
import assert from "node:assert/strict";
import { MEMBER_UPLOAD_BYTES, MEMBER_UPLOADS_PER_DAY, memberUploadRefusal } from "@/lib/media/quota";

test("members get twenty uploads a day: the 21st is refused with 429", () => {
  assert.equal(MEMBER_UPLOADS_PER_DAY, 20);
  assert.equal(memberUploadRefusal({ recent: 19, bytes: 0 }), null);
  const refused = memberUploadRefusal({ recent: 20, bytes: 0 });
  assert.equal(refused?.status, 429);
  assert.match(refused!.error, /20 images a day/);
});

test("stored images may total 100 MB: one byte past is refused with 413", () => {
  assert.equal(MEMBER_UPLOAD_BYTES, 100 * 1024 * 1024);
  assert.equal(memberUploadRefusal({ recent: 0, bytes: MEMBER_UPLOAD_BYTES - 100 }, 100), null);
  const refused = memberUploadRefusal({ recent: 0, bytes: MEMBER_UPLOAD_BYTES - 100 }, 101);
  assert.equal(refused?.status, 413);
  assert.match(refused!.error, /100 MB/);
});

test("without a size only the count is checked; the count is checked first", () => {
  assert.equal(memberUploadRefusal({ recent: 0, bytes: MEMBER_UPLOAD_BYTES * 2 }), null);
  assert.equal(memberUploadRefusal({ recent: 20, bytes: MEMBER_UPLOAD_BYTES * 2 }, 1)?.status, 429);
});
