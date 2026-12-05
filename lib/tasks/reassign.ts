import type { PoolClient } from "pg";

/**
 * Before a unit is deleted: every task held by it, or by any unit beneath it, goes back to the
 * person who gave it (or to `fallbackUserId` if that person has left). Open tasks get a `handed`
 * event saying why. Runs inside the caller's transaction. Returns how many open tasks moved.
 */
export async function returnTasksFromUnit(tx: Pick<PoolClient, "query">, unitId: number, fallbackUserId: number): Promise<number> {
  const held = (
    await tx.query<{ id: number; status: string; from_name: string; to_user: number; to_name: string }>(
      `WITH RECURSIVE sub AS (
         SELECT id FROM org_units WHERE id = $1
         UNION ALL
         SELECT o.id FROM org_units o JOIN sub ON o.parent_id = sub.id
       )
       SELECT t.id, t.status, o.name AS from_name, u.id AS to_user, u.display_name AS to_name
       FROM tasks t
       JOIN org_units o ON o.id = t.assignee_unit_id
       JOIN users u ON u.id = COALESCE(t.created_by, $2::int)
       WHERE t.assignee_unit_id IN (SELECT id FROM sub)
       FOR UPDATE OF t`,
      [unitId, fallbackUserId]
    )
  ).rows;
  let open = 0;
  for (const t of held) {
    await tx.query("UPDATE tasks SET assignee_user_id = $1, assignee_unit_id = NULL, updated_at = now() WHERE id = $2", [t.to_user, t.id]);
    // Finished work has nothing left to say, but it must still stop pointing at the unit being deleted.
    if (t.status === "done") continue;
    open += 1;
    await tx.query("INSERT INTO task_events (task_id, actor_user_id, kind, detail) VALUES ($1, $2, 'handed', $3)", [
      t.id,
      fallbackUserId,
      JSON.stringify({ from: t.from_name, to: t.to_name, toKind: "user", reason: "unit deleted" })
    ]);
  }
  return open;
}
