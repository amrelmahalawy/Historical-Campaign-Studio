import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Avatar, Checkbox, Field, Input, Notice, PageTitle, buttonClass, formatDate } from "@/components/ui";
import { canAssignRole, outranks, rankOfUser } from "@/lib/access";
import { renameMember, revokeSessions, setMemberRoles } from "@/lib/actions/roles";
import { can } from "@/lib/auth";
import { staffPage } from "@/lib/dashboard";
import { one, query } from "@/lib/db";
import { PERMISSIONS, parsePermissions } from "@/lib/permissions";

export const metadata: Metadata = { title: "Member" };

export default async function MemberAdmin({ params }: PageProps<"/dashboard/members/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const me = await staffPage(`/dashboard/members/${id}`, PERMISSIONS.USERS_MANAGE, PERMISSIONS.CAREER_MANAGE);
  const user = await one<{ id: number; display_name: string; avatar_url: string | null; is_owner: boolean; created_at: Date }>(
    "SELECT id, display_name, avatar_url, is_owner, created_at FROM users WHERE id = $1",
    [id]
  );
  if (!user) notFound();

  const [roles, held, links, sessions, rank] = await Promise.all([
    query<{ id: number; name: string; color: string; position: number; permissions: unknown; is_system: boolean }>(
      "SELECT id, name, color, position, permissions, is_system FROM roles ORDER BY position DESC, id"
    ),
    query<{ role_id: number }>("SELECT role_id FROM user_roles WHERE user_id = $1", [id]),
    // Staff see linked usernames (never Google emails) to verify identity.
    query<{ provider: string; username: string | null; linked_at: Date }>(
      "SELECT provider, CASE WHEN provider = 'google' THEN 'Google account' ELSE username END AS username, linked_at FROM linked_accounts WHERE user_id = $1 ORDER BY provider",
      [id]
    ),
    one<{ n: number; last: Date | null }>("SELECT COUNT(*)::int AS n, MAX(last_seen_at) AS last FROM auth_sessions WHERE user_id = $1 AND expires_at > now()", [id]),
    rankOfUser(id)
  ]);
  const heldIds = new Set(held.map((h) => h.role_id));
  const canManage = can(me, PERMISSIONS.USERS_MANAGE) && (await outranks(me, id));

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar src={user.avatar_url} name={user.display_name} size={56} />
        <PageTitle title={user.display_name} lead={`Joined ${formatDate(user.created_at)}, rank ${user.is_owner ? "owner" : rank}`} className="flex-1" />
        <Link href={`/profile/${id}`} className={buttonClass("quiet")}>
          Service record
        </Link>
      </div>

      {!canManage && (
        <Notice>
          {id === me.id ? "You can't change your own roles." : "This member ranks at or above you, so you can view but not change their roles."}
        </Notice>
      )}

      <section className="grid gap-6 border-t border-line pt-8 md:grid-cols-[12rem_1fr]">
        <h2 className="text-2xl">Roles</h2>
        <ActionForm action={setMemberRoles} className="space-y-4">
          <input type="hidden" name="userId" value={id} />
          <div className="grid gap-2 sm:grid-cols-2">
            {roles.map((r) => {
              const assignable = canManage && canAssignRole(me, { ...r, permissions: parsePermissions(JSON.stringify(r.permissions)) });
              return (
                <div key={r.id}>
                  <Checkbox
                    name="roleIds[]"
                    value={r.id}
                    defaultChecked={heldIds.has(r.id)}
                    disabled={!assignable}
                    label={
                      <span className="inline-flex items-center gap-2">
                        <span className="size-2.5 rounded-full" style={{ background: r.color }} />
                        {r.name}
                        {!assignable && <span className="text-sm text-muted">(locked)</span>}
                      </span>
                    }
                  />
                  {/* Disabled boxes don't submit, so keep held-but-locked roles as they are. */}
                  {!assignable && heldIds.has(r.id) && <input type="hidden" name="roleIds[]" value={r.id} />}
                </div>
              );
            })}
          </div>
          {canManage && <SubmitButton>Save roles</SubmitButton>}
        </ActionForm>
      </section>

      {canManage && (
        <section className="grid gap-6 border-t border-line pt-8 md:grid-cols-[12rem_1fr]">
          <h2 className="text-2xl">Display name</h2>
          <ActionForm action={renameMember} className="flex max-w-md flex-wrap items-end gap-3">
            <input type="hidden" name="userId" value={id} />
            <Field label="Name" className="min-w-56 flex-1">
              <Input name="displayName" defaultValue={user.display_name} maxLength={40} required />
            </Field>
            <SubmitButton variant="quiet">Rename</SubmitButton>
          </ActionForm>
        </section>
      )}

      <section className="grid gap-6 border-t border-line pt-8 md:grid-cols-[12rem_1fr]">
        <h2 className="text-2xl">Sign-ins</h2>
        <div className="space-y-4">
          <ul className="space-y-1">
            {links.map((l, i) => (
              <li key={i} className="text-[0.95rem]">
                <span className="inline-block w-20 text-muted">{l.provider}</span> {l.username || "unknown"}
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted">
            {sessions!.n} active {sessions!.n === 1 ? "session" : "sessions"}
            {sessions!.last && `, last seen ${formatDate(sessions!.last, true)}`}
          </p>
          {canManage && sessions!.n > 0 && (
            <ActionForm action={revokeSessions} confirm="Sign this member out on every device?">
              <input type="hidden" name="userId" value={id} />
              <SubmitButton variant="danger" size="sm">
                Sign out everywhere
              </SubmitButton>
            </ActionForm>
          )}
        </div>
      </section>
    </div>
  );
}
