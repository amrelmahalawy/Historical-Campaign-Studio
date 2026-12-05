import "server-only";
import { cache } from "react";
import { query } from "@/lib/db";
import type { OrgSnapshot } from "./rules";

/** The faction tree, memberships (with rank order) and command staff. Cached per request. */
export const loadOrgSnapshot = cache(async (): Promise<OrgSnapshot> => {
  const [units, members, command] = await Promise.all([
    query<{ id: number; parent_id: number | null }>("SELECT id, parent_id FROM org_units"),
    query<{ user_id: number; org_unit_id: number; rank_order: number | null }>(
      `SELECT m.user_id, m.org_unit_id, r.rank_order
       FROM member_org_units m LEFT JOIN faction_ranks r ON r.id = m.rank_id`
    ),
    query<{ user_id: number; org_unit_id: number }>("SELECT user_id, org_unit_id FROM org_unit_staff")
  ]);
  return {
    units: units.map((u) => ({ id: u.id, parentId: u.parent_id })),
    members: members.map((m) => ({ userId: m.user_id, unitId: m.org_unit_id, rankOrder: m.rank_order })),
    command: command.map((c) => ({ userId: c.user_id, unitId: c.org_unit_id }))
  };
});

/** Role rank for several users at once (owners 256, no roles -1). */
export async function ranksOf(userIds: number[]): Promise<Map<number, number>> {
  const ids = [...new Set(userIds)];
  if (!ids.length) return new Map();
  const rows = await query<{ id: number; rank: number }>(
    `SELECT u.id, CASE WHEN u.is_owner THEN 256 ELSE COALESCE(MAX(r.position), -1) END AS rank
     FROM users u
     LEFT JOIN user_roles ur ON ur.user_id = u.id
     LEFT JOIN roles r ON r.id = ur.role_id
     WHERE u.id = ANY($1)
     GROUP BY u.id, u.is_owner`,
    [ids]
  );
  return new Map(rows.map((r) => [r.id, Number(r.rank)]));
}

/** Everyone who may work Planner tasks: owners and anyone with a role holding planner.use. */
export async function plannerPeople(): Promise<{ id: number; name: string }[]> {
  return query<{ id: number; name: string }>(
    `SELECT u.id, u.display_name AS name FROM users u
     WHERE u.is_owner OR EXISTS (
       SELECT 1 FROM user_roles ur JOIN roles r ON r.id = ur.role_id
       WHERE ur.user_id = u.id AND r.permissions @> '"planner.use"'::jsonb)
     ORDER BY u.display_name`
  );
}
