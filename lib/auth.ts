import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { one, query } from "./db";
import { fail } from "./action";
import { parsePermissions, type Permission } from "./permissions";

export const SESSION_COOKIE = "hcs_session";
const SESSION_DAYS = 30;

export function secureCookies() {
  return process.env.NODE_ENV === "production" || (process.env.BASE_URL || "").trim().startsWith("https://");
}

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

/** Start a fresh session (always a new token — no session fixation). */
export async function createSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  await query("DELETE FROM auth_sessions WHERE expires_at < now()");
  await query(
    `INSERT INTO auth_sessions (id, user_id, expires_at) VALUES ($1, $2, now() + interval '${SESSION_DAYS} days')`,
    [hash(token), userId]
  );
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: secureCookies(),
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await query("DELETE FROM auth_sessions WHERE id = $1", [hash(token)]);
  jar.delete(SESSION_COOKIE);
}

export type UserRole = {
  id: number;
  name: string;
  color: string;
  position: number;
  permissions: Permission[];
  scopeOrgUnitId: number | null;
  isSystem: boolean;
};

export type CurrentUser = {
  id: number;
  displayName: string;
  avatarUrl: string | null;
  isOwner: boolean;
  theme: "light" | "dark";
  roles: UserRole[];
  permissions: Set<Permission>;
  /** Highest role position; owners outrank everything (256). */
  rank: number;
};

export async function loadRoles(userId: number): Promise<UserRole[]> {
  const rows = await query<{
    id: number;
    name: string;
    color: string;
    position: number;
    permissions: unknown;
    scope_org_unit_id: number | null;
    is_system: boolean;
  }>(
    `SELECT r.id, r.name, r.color, r.position, r.permissions, r.scope_org_unit_id, r.is_system
     FROM roles r JOIN user_roles ur ON ur.role_id = r.id
     WHERE ur.user_id = $1 ORDER BY r.position DESC`,
    [userId]
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    color: r.color,
    position: r.position,
    permissions: parsePermissions(JSON.stringify(r.permissions)),
    scopeOrgUnitId: r.scope_org_unit_id,
    isSystem: r.is_system
  }));
}

export function rankOf(isOwner: boolean, roles: { position: number }[]) {
  if (isOwner) return 256;
  return roles.length ? Math.max(...roles.map((r) => r.position)) : -1;
}

/** The signed-in user for this request, or null. Cached per request. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;

  const row = await one<{
    user_id: number;
    stale: boolean;
    display_name: string;
    avatar_url: string | null;
    is_owner: boolean;
    theme: "light" | "dark";
  }>(
    `SELECT s.user_id, s.last_seen_at < now() - interval '1 day' AS stale,
            u.display_name, u.avatar_url, u.is_owner, u.theme
     FROM auth_sessions s JOIN users u ON u.id = s.user_id
     WHERE s.id = $1 AND s.expires_at > now()`,
    [hash(token)]
  );
  if (!row) return null;

  if (row.stale) {
    // Sliding expiry: active members stay signed in.
    await query(
      `UPDATE auth_sessions SET last_seen_at = now(), expires_at = now() + interval '${SESSION_DAYS} days' WHERE id = $1`,
      [hash(token)]
    );
  }

  const roles = await loadRoles(row.user_id);
  const permissions = new Set<Permission>(roles.flatMap((r) => r.permissions));
  return {
    id: row.user_id,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    isOwner: row.is_owner,
    theme: row.theme,
    roles,
    permissions,
    rank: rankOf(row.is_owner, roles)
  };
});

export function can(user: CurrentUser | null, permission: Permission): boolean {
  if (!user) return false;
  return user.isOwner || user.permissions.has(permission);
}

export function canAny(user: CurrentUser | null, permissions: Permission[]): boolean {
  return permissions.some((p) => can(user, p));
}

/** For pages: send signed-out visitors to the login page and back. */
export async function requireUserPage(returnTo: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return user;
}

/** For Server Actions: the signed-in user, optionally holding a permission. */
export async function actor(permission?: Permission): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) fail("Your session has ended. Sign in again.");
  if (permission && !can(user, permission)) fail("You don't have permission to do that.");
  return user;
}
