import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { query } from "./db";
import { getCurrentUser } from "./auth";

export type Settings = Record<string, string>;

export const getSettings = cache(async (): Promise<Settings> => {
  const rows = await query<{ key: string; value: string | null }>("SELECT key, value FROM site_settings");
  return Object.fromEntries(rows.map((r) => [r.key, r.value ?? ""]));
});

export type FooterColumn = { title: string; links: { label: string; url: string }[] };

export function footerColumns(settings: Settings): FooterColumn[] {
  try {
    const parsed = JSON.parse(settings.footer_columns || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export type UnitRow = {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  unit_type: string;
  description: string | null;
  roblox_group_url: string | null;
  banner_color: string;
  position: number;
};

export const getUnits = cache(async () =>
  query<UnitRow & { member_count: number }>(
    `SELECT o.*, (SELECT COUNT(*)::int FROM member_org_units m WHERE m.org_unit_id = o.id) AS member_count
     FROM org_units o ORDER BY o.position, o.name`
  )
);

/** Build "Allied Powers › United States › 1st Marines" for each unit. */
export function unitPaths(units: Pick<UnitRow, "id" | "parent_id" | "name">[]) {
  const byId = new Map(units.map((u) => [u.id, u]));
  const out = new Map<number, string>();
  for (const u of units) {
    const names: string[] = [];
    let cur: typeof u | undefined = u;
    const seen = new Set<number>();
    while (cur && !seen.has(cur.id)) {
      seen.add(cur.id);
      names.unshift(cur.name);
      cur = cur.parent_id ? byId.get(cur.parent_id) : undefined;
    }
    out.set(u.id, names.join(" › "));
  }
  return out;
}

export type UserPick = { id: number; display_name: string };

/** Minimal member list for pickers (names only — no linked-account data). */
export async function memberPicklist(): Promise<UserPick[]> {
  return query<UserPick>("SELECT id, display_name FROM users ORDER BY lower(display_name) LIMIT 2000");
}

/** Signed-in members keep their theme on their profile; visitors in a cookie. */
export const getTheme = cache(async (): Promise<"light" | "dark"> => {
  const [me, settings, jar] = await Promise.all([getCurrentUser(), getSettings(), cookies()]);
  if (me) return me.theme;
  const c = jar.get("hcs_theme")?.value;
  if (c === "dark" || c === "light") return c;
  return settings.default_theme === "dark" ? "dark" : "light";
});
