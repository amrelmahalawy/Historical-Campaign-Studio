import "server-only";
import { unstable_cache } from "next/cache";
import { cookies } from "next/headers";
import { cache } from "react";
import { query } from "./db";
import { getCurrentUser } from "./auth";

export type Settings = Record<string, string>;

/*
  Settings and factions are on every page and change rarely, so they are cached
  between requests: a visitor's page needs no database round trip for them.
  Staff edits clear them at once (refreshAll in ./refresh). A change made outside
  the site (a script, the SQL console) shows within five minutes.
*/
const CACHE_SECONDS = 300;

/** Straight from the database: for saving, which compares with what is stored now. */
export async function loadSettings(): Promise<Settings> {
  const rows = await query<{ key: string; value: string | null }>("SELECT key, value FROM site_settings");
  return Object.fromEntries(rows.map((r) => [r.key, r.value ?? ""]));
}

export const getSettings = cache(unstable_cache(loadSettings, ["site:settings"], { tags: ["settings"], revalidate: CACHE_SECONDS }));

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
  tag_style: string | null;
};

export const getUnits = cache(
  unstable_cache(
    async () =>
      query<UnitRow & { member_count: number }>(
        `SELECT o.id, o.parent_id, o.name, o.slug, o.unit_type, o.description, o.roblox_group_url, o.banner_color, o.position, o.tag_style,
                (SELECT COUNT(*)::int FROM member_org_units m WHERE m.org_unit_id = o.id) AS member_count
         FROM org_units o ORDER BY o.position, o.name`
      ),
    ["org:units"],
    { tags: ["units"], revalidate: CACHE_SECONDS }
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
