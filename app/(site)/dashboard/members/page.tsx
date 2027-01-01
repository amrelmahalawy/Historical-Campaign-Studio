import type { Metadata } from "next";
import Link from "next/link";
import { MembersTable, type MemberRow } from "@/components/members-table";
import { Input, PageTitle, Select, buttonClass } from "@/components/ui";
import { canAssignRole } from "@/lib/access";
import { can } from "@/lib/auth";
import { staffPage } from "@/lib/dashboard";
import { query } from "@/lib/db";
import { topRibbons } from "@/lib/medals/queries";
import { loadOrgSnapshot } from "@/lib/tasks/org";
import { PERMISSIONS, parsePermissions } from "@/lib/permissions";

export const metadata: Metadata = { title: "Members" };

const PER = 50;
const SORTS = {
  newest: { label: "Newest first", sql: "u.created_at DESC" },
  oldest: { label: "Oldest first", sql: "u.created_at ASC" },
  name: { label: "Name A–Z", sql: "lower(u.display_name) ASC" },
  seen: { label: "Recently seen", sql: "last_seen DESC NULLS LAST" },
  warnings: { label: "Most warnings", sql: "warnings DESC, u.created_at DESC" }
} as const;
type Sort = keyof typeof SORTS;

export default async function MembersAdmin({ searchParams }: PageProps<"/dashboard/members">) {
  const me = await staffPage("/dashboard/members", PERMISSIONS.USERS_MANAGE, PERMISSIONS.CAREER_MANAGE);
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 40) : "";
  const role = typeof sp.role === "string" ? sp.role : "";
  const sort: Sort = typeof sp.sort === "string" && sp.sort in SORTS ? (sp.sort as Sort) : "newest";
  const page = Math.max(1, Number(sp.page) || 1);
  const roleId = /^\d+$/.test(role) ? Number(role) : null;

  const roles = await query<{ id: number; name: string; color: string; position: number; is_system: boolean; permissions: unknown; members: number }>(
    `SELECT r.id, r.name, r.color, r.position, r.is_system, r.permissions,
            (SELECT COUNT(*)::int FROM user_roles ur WHERE ur.role_id = r.id) AS members
     FROM roles r ORDER BY r.position DESC, r.name`
  );
  const where = `($1 = '' OR u.display_name ILIKE '%' || $1 || '%')
     AND ($2 = '' OR ($2 = 'none' AND NOT u.is_owner AND NOT EXISTS (SELECT 1 FROM user_roles x WHERE x.user_id = u.id))
                  OR ($2 = 'staff' AND (u.is_owner OR EXISTS (SELECT 1 FROM user_roles x WHERE x.user_id = u.id)))
                  OR ($2 = 'warned' AND EXISTS (SELECT 1 FROM member_warnings w WHERE w.user_id = u.id))
                  OR ($2 = 'role' AND EXISTS (SELECT 1 FROM user_roles x WHERE x.user_id = u.id AND x.role_id = $3::int)))`;
  const like = q.replace(/[%_\\]/g, (c) => `\\${c}`);
  const [rows, [{ total, everyone }]] = await Promise.all([
    query<Omit<MemberRow, "ribbons">>(
      `SELECT u.id, u.display_name, u.avatar_url, u.is_owner, u.created_at,
              (SELECT MAX(s.last_seen_at) FROM auth_sessions s WHERE s.user_id = u.id) AS last_seen,
              (SELECT COUNT(*)::int FROM member_warnings w WHERE w.user_id = u.id) AS warnings,
              (SELECT COUNT(*)::int FROM member_medals m WHERE m.user_id = u.id AND m.revoked_at IS NULL) AS medals,
              (SELECT json_agg(json_build_object('name', r.name, 'color', r.color) ORDER BY r.position DESC)
               FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = u.id) AS roles
       FROM users u WHERE ${where}
       ORDER BY ${SORTS[sort].sql}, u.id DESC LIMIT $4 OFFSET $5`,
      [like, roleId ? "role" : role, roleId, PER, (page - 1) * PER]
    ),
    query<{ total: number; everyone: number }>(
      `SELECT COUNT(*) FILTER (WHERE ${where})::int AS total, COUNT(*)::int AS everyone FROM users u`,
      [like, roleId ? "role" : role, roleId]
    )
  ]);
  const ribbons = await topRibbons(rows.map((r) => r.id), await loadOrgSnapshot(), 3);
  // Dates cross to the client table as strings.
  const plain: MemberRow[] = rows.map((r) => ({ ...r, ribbons: ribbons.get(r.id) ?? [], created_at: new Date(r.created_at).toISOString(), last_seen: r.last_seen ? new Date(r.last_seen).toISOString() : null }));
  const assignable = roles
    .filter((r) => canAssignRole(me, { position: r.position, is_system: r.is_system, permissions: parsePermissions(JSON.stringify(r.permissions)) }))
    .map((r) => ({ id: r.id, name: r.name }));
  const canBulk = can(me, PERMISSIONS.USERS_MANAGE) && assignable.length > 0;
  const pages = Math.max(1, Math.ceil(total / PER));
  const link = (p: number) =>
    `?${new URLSearchParams({ ...(q ? { q } : {}), ...(role ? { role } : {}), ...(sort !== "newest" ? { sort } : {}), page: String(p) })}`;
  const filtered = q || role;

  return (
    <div className="space-y-6">
      <PageTitle
        title="Members"
        lead={
          filtered
            ? `${total} of ${everyone} ${everyone === 1 ? "member" : "members"} ${total === 1 ? "matches" : "match"}.`
            : `${everyone} ${everyone === 1 ? "member" : "members"}. Tick members to give or take a role from all of them at once; open one for their full record.`
        }
      />

      <form className="flex flex-wrap items-end gap-3 rounded-lg border border-line bg-raised p-3" role="search">
        <label className="min-w-48 flex-1">
          <span className="mb-1 block text-sm text-muted">Name</span>
          <Input name="q" defaultValue={q} placeholder="Search by name" />
        </label>
        <label>
          <span className="mb-1 block text-sm text-muted">Show</span>
          <Select name="role" defaultValue={role} className="!w-auto">
            <option value="">Everyone</option>
            <option value="staff">Anyone with a role</option>
            <option value="none">No role</option>
            <option value="warned">Has a warning</option>
            <optgroup label="With the role">
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.members})
                </option>
              ))}
            </optgroup>
          </Select>
        </label>
        <label>
          <span className="mb-1 block text-sm text-muted">Sort</span>
          <Select name="sort" defaultValue={sort} className="!w-auto">
            {Object.entries(SORTS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </Select>
        </label>
        <button className={buttonClass("sea")}>Apply</button>
        {filtered && (
          <Link href="/dashboard/members" className={buttonClass("ghost")}>
            Reset
          </Link>
        )}
      </form>

      {plain.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line px-4 py-10 text-center text-muted">Nobody matches. Try a shorter name or another filter.</p>
      ) : (
        <MembersTable rows={plain} roles={assignable} canBulk={canBulk} />
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-3">
          {page > 1 && (
            <Link href={link(page - 1)} className={buttonClass("quiet", "sm")}>
              Previous
            </Link>
          )}
          <span className="text-sm text-muted">
            Page {page} of {pages}
          </span>
          {page < pages && (
            <Link href={link(page + 1)} className={buttonClass("quiet", "sm")}>
              Next
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
