import type { Metadata } from "next";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { EditableRow, NewItem } from "@/components/editable-row";
import { ColorField } from "@/components/pickers";
import { Checkbox, Field, Input, Notice, PageTitle, RoleChip, Select } from "@/components/ui";
import { canEditRole, holdsAll } from "@/lib/access";
import { deleteRole, saveRole } from "@/lib/actions/roles";
import type { CurrentUser } from "@/lib/auth";
import { staffPage } from "@/lib/dashboard";
import { getUnits, unitPaths } from "@/lib/data";
import { query } from "@/lib/db";
import { ALL_PERMISSIONS, PERMISSIONS, PERMISSION_LABELS, parsePermissions, type Permission } from "@/lib/permissions";

export const metadata: Metadata = { title: "Roles" };

type R = { id: number; name: string; color: string; position: number; permissions: Permission[]; scope_org_unit_id: number | null; is_system: boolean; holders: number };

function RoleFields({ r, me, units }: { r?: R; me: CurrentUser; units: { id: number; path: string }[] }) {
  const maxPos = me.isOwner ? 254 : me.rank - 1;
  return (
    <div className="space-y-5">
      {r && <input type="hidden" name="id" value={r.id} />}
      <div className="grid gap-4 sm:grid-cols-[1fr_auto_8rem]">
        <Field label="Name">
          <Input name="name" defaultValue={r?.name} maxLength={40} required />
        </Field>
        <Field label="Colour">
          <ColorField name="color" defaultValue={r?.color || "#2F5D6E"} />
        </Field>
        {r?.is_system ? (
          <input type="hidden" name="position" value={r.position} />
        ) : (
          <Field label="Rank" hint={`0 to ${maxPos}`}>
            <Input name="position" type="number" min={0} max={maxPos} defaultValue={r?.position ?? 0} required />
          </Field>
        )}
      </div>
      {r?.is_system ? (
        <Notice>The built-in Owner role always has every permission. Only owners can give it out.</Notice>
      ) : (
        <>
          <Field label="Limit faction powers to" hint="Only affects “Manage factions”: that power then covers this unit and everything under it.">
            <Select name="scopeOrgUnitId" defaultValue={r?.scope_org_unit_id ?? ""}>
              <option value="">Every faction</option>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.path}
                </option>
              ))}
            </Select>
          </Field>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Permissions</legend>
            <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {ALL_PERMISSIONS.map((p) => {
                const mine = holdsAll(me, [p]);
                return (
                  <Checkbox
                    key={p}
                    name="permissions[]"
                    value={p}
                    defaultChecked={r?.permissions.includes(p)}
                    disabled={!mine}
                    label={
                      <>
                        {PERMISSION_LABELS[p]}
                        {!mine && <span className="text-sm text-muted"> (you don&apos;t hold this)</span>}
                      </>
                    }
                  />
                );
              })}
            </div>
          </fieldset>
        </>
      )}
    </div>
  );
}

export default async function RolesAdmin() {
  const me = await staffPage("/dashboard/roles", PERMISSIONS.ROLES_MANAGE);
  const [raw, units] = await Promise.all([
    query<Omit<R, "permissions"> & { permissions: unknown }>(
      `SELECT r.id, r.name, r.color, r.position, r.permissions, r.scope_org_unit_id, r.is_system,
              (SELECT COUNT(*)::int FROM user_roles ur WHERE ur.role_id = r.id) AS holders
       FROM roles r ORDER BY r.position DESC, r.id`
    ),
    getUnits()
  ]);
  const roles: R[] = raw.map((r) => ({ ...r, permissions: parsePermissions(JSON.stringify(r.permissions)) }));
  const paths = unitPaths(units);
  const unitOptions = units.map((u) => ({ id: u.id, path: paths.get(u.id)! })).sort((a, b) => a.path.localeCompare(b.path));

  return (
    <div className="space-y-8">
      <PageTitle
        title="Roles"
        lead={
          me.isOwner
            ? "Higher rank outranks lower. Staff can only manage roles and people ranked below them."
            : `Your rank is ${me.rank}. You can create and edit roles ranked below it, using permissions you hold.`
        }
      />
      <NewItem label="Create a role">
        <ActionForm action={saveRole} resetOnSuccess className="space-y-4">
          <RoleFields me={me} units={unitOptions} />
          <SubmitButton>Create role</SubmitButton>
        </ActionForm>
      </NewItem>
      <ul className="space-y-3">
        {roles.map((r) => {
          const editable = canEditRole(me, r);
          const summary = (
            <div className="flex flex-wrap items-center gap-3">
              <span className="w-10 font-record text-sm tabular-nums text-muted">{r.is_system ? "top" : r.position}</span>
              <RoleChip name={r.name} color={r.color} />
              <span className="text-sm text-muted">
                {r.holders} {r.holders === 1 ? "member" : "members"}, {r.is_system ? "all" : r.permissions.length} permissions
                {r.scope_org_unit_id && `, limited to ${paths.get(r.scope_org_unit_id) || "a unit"}`}
              </span>
            </div>
          );
          if (!editable) {
            return (
              <li key={r.id} className="rounded-lg border border-line px-4 py-3 opacity-75">
                {summary}
              </li>
            );
          }
          return (
            <EditableRow key={r.id} summary={summary}>
              <ActionForm action={saveRole} className="space-y-4">
                <RoleFields r={r} me={me} units={unitOptions} />
                <SubmitButton>Save role</SubmitButton>
              </ActionForm>
              {!r.is_system && (
                <ActionForm action={deleteRole} confirm={`Delete “${r.name}”? ${r.holders} members lose it.`} className="mt-4">
                  <input type="hidden" name="id" value={r.id} />
                  <SubmitButton variant="danger" size="sm">
                    Delete role
                  </SubmitButton>
                </ActionForm>
              )}
            </EditableRow>
          );
        })}
      </ul>
    </div>
  );
}
