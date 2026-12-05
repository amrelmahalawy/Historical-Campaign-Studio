import "server-only";
import { query } from "./db";

/**
 * Numbers for the staff overview. Every figure is computed for a window of
 * `days` ending today, alongside the window before it so the overview can
 * say whether things are going up or down.
 */

export const RANGES = [7, 30, 90] as const;
export type Range = (typeof RANGES)[number];
export function parseRange(v: unknown): Range {
  const n = Number(v);
  return (RANGES as readonly number[]).includes(n) ? (n as Range) : 30;
}

export const METRICS = {
  members: { label: "New members", note: "Accounts created" },
  active: { label: "Active members", note: "Signed in or posted" },
  posts: { label: "Forum posts", note: "Replies and new threads" },
  applications: { label: "Applications", note: "Received" },
  actions: { label: "Staff actions", note: "Changes in the audit log" }
} as const;
export type Metric = keyof typeof METRICS;
export function parseMetric(v: unknown): Metric {
  return typeof v === "string" && v in METRICS ? (v as Metric) : "active";
}

export type Day = { day: string } & Record<Metric, number>;

/** One row per day for the last 2 × `days` days, oldest first. */
export async function dailySeries(days: Range): Promise<Day[]> {
  return query<Day>(
    `WITH days AS (
       SELECT generate_series(current_date - ($1::int * 2 - 1), current_date, interval '1 day')::date AS day
     ),
     since AS (SELECT (current_date - ($1::int * 2 - 1))::timestamptz AS t),
     m AS (SELECT created_at::date AS day, COUNT(*)::int AS n FROM users, since WHERE created_at >= since.t GROUP BY 1),
     p AS (SELECT created_at::date AS day, COUNT(*)::int AS n FROM forum_posts, since WHERE created_at >= since.t GROUP BY 1),
     a AS (SELECT created_at::date AS day, COUNT(*)::int AS n FROM application_submissions, since WHERE created_at >= since.t GROUP BY 1),
     s AS (SELECT created_at::date AS day, COUNT(*)::int AS n FROM audit_log, since
           WHERE created_at >= since.t AND action NOT LIKE 'auth.%' AND action NOT IN ('application.submit', 'application.withdraw', 'account.link', 'account.unlink', 'account.rename')
           GROUP BY 1),
     act AS (
       SELECT day, COUNT(DISTINCT uid)::int AS n FROM (
         SELECT created_at::date AS day, actor_user_id AS uid FROM audit_log, since WHERE created_at >= since.t AND action IN ('auth.login', 'auth.signup')
         UNION ALL
         SELECT created_at::date, author_user_id FROM forum_posts, since WHERE created_at >= since.t
         UNION ALL
         SELECT last_seen_at::date, user_id FROM auth_sessions, since WHERE last_seen_at >= since.t
       ) x WHERE uid IS NOT NULL GROUP BY day
     )
     SELECT to_char(days.day, 'YYYY-MM-DD') AS day,
            COALESCE(m.n, 0) AS members, COALESCE(act.n, 0) AS active, COALESCE(p.n, 0) AS posts,
            COALESCE(a.n, 0) AS applications, COALESCE(s.n, 0) AS actions
     FROM days
     LEFT JOIN m ON m.day = days.day LEFT JOIN p ON p.day = days.day LEFT JOIN a ON a.day = days.day
     LEFT JOIN s ON s.day = days.day LEFT JOIN act ON act.day = days.day
     ORDER BY days.day`,
    [days]
  );
}

/** Distinct active members over each whole window (not the sum of daily counts). */
export async function activeTotals(days: Range) {
  const row = await query<{ now: number; before: number }>(
    `WITH ev AS (
       SELECT created_at AS t, actor_user_id AS uid FROM audit_log WHERE action IN ('auth.login', 'auth.signup') AND created_at >= now() - ($1::int * 2) * interval '1 day'
       UNION ALL SELECT created_at, author_user_id FROM forum_posts WHERE created_at >= now() - ($1::int * 2) * interval '1 day'
       UNION ALL SELECT last_seen_at, user_id FROM auth_sessions WHERE last_seen_at >= now() - ($1::int * 2) * interval '1 day'
     )
     SELECT COUNT(DISTINCT uid) FILTER (WHERE t >= now() - $1::int * interval '1 day')::int AS now,
            COUNT(DISTINCT uid) FILTER (WHERE t < now() - $1::int * interval '1 day')::int AS before
     FROM ev WHERE uid IS NOT NULL`,
    [days]
  );
  return row[0];
}

export async function applicationOutcomes(days: Range, reviewAll: boolean, units: number[]) {
  const [r] = await query<{ pending: number; accepted: number; rejected: number; median_hours: number | null; overdue: number }>(
    `SELECT COUNT(*) FILTER (WHERE s.status = 'pending')::int AS pending,
            COUNT(*) FILTER (WHERE s.status = 'accepted')::int AS accepted,
            COUNT(*) FILTER (WHERE s.status = 'rejected')::int AS rejected,
            (percentile_cont(0.5) WITHIN GROUP (ORDER BY EXTRACT(EPOCH FROM s.reviewed_at - s.created_at) / 3600)
              FILTER (WHERE s.reviewed_at IS NOT NULL))::float AS median_hours,
            (SELECT COUNT(*)::int FROM application_submissions s2 JOIN application_forms f2 ON f2.id = s2.form_id
             WHERE s2.status = 'pending' AND s2.created_at < now() - interval '3 days' AND ($2 OR f2.org_unit_id = ANY($3))) AS overdue
     FROM application_submissions s JOIN application_forms f ON f.id = s.form_id
     WHERE s.created_at >= now() - $1::int * interval '1 day' AND ($2 OR f.org_unit_id = ANY($3))`,
    [days, reviewAll, units]
  );
  return r;
}

export async function factionStrength(days: Range) {
  return query<{ id: number; name: string; slug: string; members: number; joined: number }>(
    `WITH RECURSIVE tree AS (
       SELECT id, id AS root FROM org_units WHERE parent_id IS NULL
       UNION ALL SELECT o.id, t.root FROM org_units o JOIN tree t ON o.parent_id = t.id
     )
     SELECT r.id, r.name, r.slug,
            COUNT(DISTINCT m.user_id)::int AS members,
            COUNT(DISTINCT m.user_id) FILTER (WHERE m.joined_at >= now() - $1::int * interval '1 day')::int AS joined
     FROM org_units r JOIN tree t ON t.root = r.id LEFT JOIN member_org_units m ON m.org_unit_id = t.id
     WHERE r.parent_id IS NULL GROUP BY r.id ORDER BY members DESC, r.name LIMIT 8`,
    [days]
  );
}

export async function topPosters(days: Range) {
  return query<{ id: number; display_name: string; avatar_url: string | null; posts: number }>(
    `SELECT u.id, u.display_name, u.avatar_url, COUNT(*)::int AS posts
     FROM forum_posts p JOIN users u ON u.id = p.author_user_id
     WHERE p.created_at >= now() - $1::int * interval '1 day'
     GROUP BY u.id ORDER BY posts DESC, u.display_name LIMIT 5`,
    [days]
  );
}

export async function busiestThreads(days: Range) {
  return query<{ id: number; title: string; posts: number; locked: boolean }>(
    `SELECT t.id, t.title, t.locked, COUNT(*)::int AS posts
     FROM forum_posts p JOIN forum_threads t ON t.id = p.thread_id
     WHERE p.created_at >= now() - $1::int * interval '1 day'
     GROUP BY t.id ORDER BY posts DESC LIMIT 5`,
    [days]
  );
}

/** Sum a metric over the current window and the one before it. */
export function windowTotals(series: Day[], metric: Metric, days: number) {
  const cur = series.slice(-days);
  const prev = series.slice(0, series.length - days);
  const sum = (rows: Day[]) => rows.reduce((t, r) => t + r[metric], 0);
  return { now: sum(cur), before: sum(prev), daily: cur.map((r) => ({ day: r.day, value: r[metric] })) };
}
