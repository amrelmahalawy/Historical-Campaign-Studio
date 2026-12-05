import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDeg } from "@/lib/campaigns";

test("path aliases and TypeScript resolve under tsx", () => {
  assert.match(formatDeg(49.5, "lat"), /N/);
});
