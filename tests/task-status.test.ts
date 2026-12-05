import { test } from "node:test";
import assert from "node:assert/strict";
import { AREA, PRIORITY, TASK_STATUS, allowedMoves, canClose, rollup } from "@/lib/tasks/status";

test("labels are exact", () => {
  assert.deepEqual(Object.values(TASK_STATUS), ["To do", "In progress", "In review", "Done"]);
  assert.deepEqual(Object.values(PRIORITY), ["Low", "Medium", "High", "Urgent"]);
  assert.deepEqual(Object.values(AREA), ["Development", "Staff", "Moderation", "Events", "Faction"]);
});

test("allowedMoves follows the four steps", () => {
  assert.deepEqual(allowedMoves("todo"), ["in_progress"]);
  assert.deepEqual(allowedMoves("in_progress"), ["todo", "in_review"]);
  assert.deepEqual(allowedMoves("in_review"), ["in_progress", "done"]);
  assert.deepEqual(allowedMoves("done"), ["in_progress"]);
});

test("rollup counts done children", () => {
  assert.deepEqual(rollup([{ status: "done" }, { status: "todo" }, { status: "done" }]), { done: 2, total: 3 });
  assert.deepEqual(rollup([]), { done: 0, total: 0 });
});

test("canClose needs every sub-task done", () => {
  assert.equal(canClose(["done", "todo"]), false);
  assert.equal(canClose(["done", "done"]), true);
  assert.equal(canClose([]), true);
});
