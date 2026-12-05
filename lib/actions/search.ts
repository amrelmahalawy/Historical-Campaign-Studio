"use server";

import { can, getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { PERMISSIONS } from "@/lib/permissions";

/** Members whose name matches, for the dashboard's jump-to palette. */
export async function findMembers(q: string): Promise<{ id: number; name: string; avatar: string | null }[]> {
  const me = await getCurrentUser();
  if (!me || !(can(me, PERMISSIONS.USERS_MANAGE) || can(me, PERMISSIONS.CAREER_MANAGE))) return [];
  const term = String(q ?? "").trim().slice(0, 40);
  if (term.length < 2) return [];
  return query<{ id: number; name: string; avatar: string | null }>(
    `SELECT id, display_name AS name, avatar_url AS avatar FROM users
     WHERE display_name ILIKE '%' || $1 || '%'
     ORDER BY (lower(display_name) LIKE lower($1) || '%') DESC, lower(display_name) LIMIT 6`,
    [term.replace(/[%_\\]/g, (c) => `\\${c}`)]
  );
}
