import { test } from "node:test";
import assert from "node:assert/strict";
import { returnTasksFromUnit } from "@/lib/tasks/reassign";

type Call = { sql: string; params: unknown[] };

function fakeTx(held: { id: number; status: string; from_name: string; to_user: number; to_name: string }[]) {
  const calls: Call[] = [];
  return {
    calls,
    query: async (sql: string, params: unknown[] = []) => {
      calls.push({ sql, params });
      return { rows: sql.includes("WITH RECURSIVE") ? held : [] };
    }
  } as never as Parameters<typeof returnTasksFromUnit>[0] & { calls: Call[] };
}

test("reassigns tasks when a unit is deleted", async () => {
  const tx = fakeTx([
    { id: 1, status: "in_progress", from_name: "Nation", to_user: 7, to_name: "Giver" },
    { id: 2, status: "done", from_name: "Division", to_user: 8, to_name: "Other giver" },
    { id: 3, status: "todo", from_name: "Division", to_user: 99, to_name: "Deleter" } // giver gone: fallback user
  ]);
  const moved = await returnTasksFromUnit(tx, 5, 99);
  assert.equal(moved, 2); // only open tasks are counted
  const calls = (tx as unknown as { calls: Call[] }).calls;
  const updates = calls.filter((c) => c.sql.startsWith("UPDATE tasks"));
  assert.deepEqual(updates.map((c) => c.params), [[7, 1], [8, 2], [99, 3]]);
  assert.ok(updates.every((c) => c.sql.includes("assignee_unit_id = NULL")));
  const events = calls.filter((c) => c.sql.startsWith("INSERT INTO task_events"));
  assert.deepEqual(events.map((c) => c.params[0]), [1, 3]); // none for the finished task
  assert.equal(JSON.parse(events[0].params[2] as string).reason, "unit deleted");
  // The fallback is passed to the query so a task whose giver has left still lands on someone.
  assert.deepEqual(calls[0].params, [5, 99]);
});
