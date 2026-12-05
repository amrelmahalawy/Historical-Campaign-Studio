import "server-only";
import { ACTION_GROUPS, isActionGroup, type ActionGroup } from "./audit-labels";
import { query } from "./db";

export const PERIODS = { "1": "Last 24 hours", "7": "Last 7 days", "30": "Last 30 days", "90": "Last 90 days", all: "All time" } as const;
export type Period = keyof typeof PERIODS;

export type LogFilter = { q: string; group: ActionGroup | ""; period: Period };

export function parseLogFilter(sp: Record<string, string | string[] | undefined>): LogFilter {
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 40) : "";
  const group = isActionGroup(sp.group) ? sp.group : "";
  const period = typeof sp.period === "string" && sp.period in PERIODS ? (sp.period as Period) : "all";
  return { q, group, period };
}

export type LogRow = {
  id: number;
  action: string;
  target_type: string | null;
  target_id: string | null;
  details: unknown;
  created_at: Date;
  actor: string | null;
  actor_id: number | null;
};

/** Audit entries matching a filter, newest first. */
export async function logRows(f: LogFilter, limit: number, offset = 0) {
  const prefixes = f.group ? [...ACTION_GROUPS[f.group].prefixes] : [];
  return query<LogRow>(
    `SELECT a.id, a.action, a.target_type, a.target_id, a.details, a.created_at, u.display_name AS actor, u.id AS actor_id
     FROM audit_log a LEFT JOIN users u ON u.id = a.actor_user_id
     WHERE ($1 = '' OR a.action ILIKE $1 || '%' OR u.display_name ILIKE '%' || $1 || '%')
       AND (cardinality($2::text[]) = 0 OR EXISTS (SELECT 1 FROM unnest($2::text[]) p WHERE a.action LIKE p || '%'))
       AND ($3::int IS NULL OR a.created_at >= now() - $3::int * interval '1 day')
     ORDER BY a.created_at DESC, a.id DESC LIMIT $4 OFFSET $5`,
    [f.q.replace(/[%_\\]/g, (c) => `\\${c}`), prefixes, f.period === "all" ? null : Number(f.period), limit, offset]
  );
}
