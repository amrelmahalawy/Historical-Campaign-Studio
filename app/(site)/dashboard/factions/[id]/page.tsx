import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { UnitFields } from "@/components/admin-fields";
import { ImageDrop } from "@/components/image-drop";
import { MemberPicker } from "@/components/pickers";
import { Avatar, Field, Input, PageTitle, Select, buttonClass } from "@/components/ui";
import { canManageUnit, hasGlobalOrgManage, manageableUnitIds } from "@/lib/access";
import { addUnitMember, addUnitStaff, deleteUnit, removeUnitMember, removeUnitStaff, saveUnit } from "@/lib/actions/org";
import { deleteRankForm, moveRankForm, saveRankForm, setMemberRankForm, setRankInsignia } from "@/lib/actions/ranks";
import { staffPage } from "@/lib/dashboard";
import { getUnits, memberPicklist, unitPaths } from "@/lib/data";
import { query } from "@/lib/db";
import { ranksForUnit } from "@/lib/ranks";

export const metadata: Metadata = { title: "Unit" };

export default async function UnitAdmin({ params }: PageProps<"/dashboard/factions/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const me = await staffPage(`/dashboard/factions/${id}`);
  const units = await getUnits();
  const unit = units.find((u) => u.id === id);
  if (!unit || !(await canManageUnit(me, id))) notFound();

  const [allowed, members, staff, picklist, ladder] = await Promise.all([
    manageableUnitIds(me),
    query<{ user_id: number; display_name: string; avatar_url: string | null; rank_id: number | null }>(
      `SELECT m.user_id, u.display_name, u.avatar_url, m.rank_id FROM member_org_units m JOIN users u ON u.id = m.user_id
       WHERE m.org_unit_id = $1 ORDER BY lower(u.display_name)`,
      [id]
    ),
    query<{ user_id: number; display_name: string; title: string; position: number }>(
      `SELECT s.user_id, u.display_name, s.title, s.position FROM org_unit_staff s JOIN users u ON u.id = s.user_id
       WHERE s.org_unit_id = $1 ORDER BY s.position, s.id`,
      [id]
    ),
    memberPicklist(),
    ranksForUnit(id)
  ]);
  const global = hasGlobalOrgManage(me);
  const paths = unitPaths(units);
  const parents = units.filter((u) => allowed.has(u.id)).map((u) => ({ id: u.id, path: paths.get(u.id)! }));
  // Scoped managers can't move or delete the unit their scope starts at.
  const canDelete = unit.parent_id ? allowed.has(unit.parent_id) : global;
  const lockedParent = !canDelete;

  return (
    <div className="space-y-10">
      <PageTitle
        title={unit.name}
        lead={paths.get(unit.id)}
        actions={
          <Link href={`/factions/${unit.slug}`} className={buttonClass("quiet")}>
            View public page
          </Link>
        }
      />

      <section className="space-y-4">
        <h2 className="text-2xl">Roster ({members.length})</h2>
        <ActionForm action={addUnitMember} resetOnSuccess className="flex flex-wrap items-end gap-3 rounded-lg border border-dashed border-line p-4">
          <input type="hidden" name="unitId" value={id} />
          <Field label="Add a member" className="min-w-64 flex-1">
            <MemberPicker members={picklist} exclude={members.map((m) => m.user_id)} />
          </Field>
          <Field label="Rank" className="w-48">
            <Select name="rankId" defaultValue="" disabled={ladder.length === 0}>
              <option value="">{ladder.length ? "No rank" : "No ranks set up"}</option>
              {ladder.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </Select>
          </Field>
          <SubmitButton pendingLabel="Adding…">Add to roster</SubmitButton>
        </ActionForm>
        {members.length > 0 && (
          <ul className="divide-y divide-line rounded-lg border border-line bg-raised">
            {members.map((m) => (
              <li key={m.user_id} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
                <Avatar src={m.avatar_url} name={m.display_name} size={30} />
                <Link href={`/profile/${m.user_id}`} className="min-w-36 flex-1 hover:text-sea">
                  {m.display_name}
                </Link>
                <ActionForm action={setMemberRankForm} className="flex items-center gap-2">
                  <input type="hidden" name="unitId" value={id} />
                  <input type="hidden" name="userId" value={m.user_id} />
                  <Select name="rankId" defaultValue={m.rank_id ?? ""} aria-label={`Rank for ${m.display_name}`} className="h-8 w-40 py-1 text-sm">
                    <option value="">No rank</option>
                    {ladder.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </Select>
                  <SubmitButton variant="quiet" size="sm" pendingLabel="…">
                    Set rank
                  </SubmitButton>
                </ActionForm>
                <ActionForm action={removeUnitMember} confirm={`Remove ${m.display_name} from ${unit.name}?`} showMessage={false}>
                  <input type="hidden" name="unitId" value={id} />
                  <input type="hidden" name="userId" value={m.user_id} />
                  <SubmitButton variant="ghost" size="sm" pendingLabel="…">
                    Remove
                  </SubmitButton>
                </ActionForm>
              </li>
            ))}
          </ul>
        )}
      </section>

      {unit.parent_id === null ? (
        <section className="space-y-4 border-t border-line pt-8">
          <h2 className="text-2xl">Rank ladder</h2>
          <p className="text-muted">Highest rank first. Every unit in this faction uses this ladder. Each rank can have an insignia picture, shown next to the rank on profiles.</p>
          <ActionForm action={saveRankForm} resetOnSuccess className="flex flex-wrap items-end gap-3 rounded-lg border border-dashed border-line p-4">
            <input type="hidden" name="factionId" value={id} />
            <Field label="New rank (added at the top)" className="min-w-64 flex-1">
              <Input name="name" maxLength={40} placeholder="Sergeant" required />
            </Field>
            <SubmitButton pendingLabel="Adding…">Add rank</SubmitButton>
          </ActionForm>
          {ladder.length > 0 && (
            <ol className="divide-y divide-line rounded-lg border border-line bg-raised">
              {ladder.map((r, i) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
                  <span className="w-8 font-record text-sm text-muted">{ladder.length - i}</span>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded border border-line bg-surface" title={r.insignia ? "Insignia" : "No insignia yet"}>
                    {r.insignia ? (
                      <Image
                        src={`/media/${r.insignia.key}`}
                        alt={`${r.name} insignia`}
                        width={r.insignia.width}
                        height={r.insignia.height}
                        sizes="32px"
                        className="max-h-8 w-auto max-w-8 object-contain"
                      />
                    ) : (
                      <span aria-hidden className="text-xs text-muted">
                        None
                      </span>
                    )}
                  </span>
                  <ActionForm action={saveRankForm} className="flex flex-1 items-center gap-2">
                    <input type="hidden" name="factionId" value={id} />
                    <input type="hidden" name="rankId" value={r.id} />
                    <Input name="name" defaultValue={r.name} maxLength={40} required aria-label={`Name of rank ${r.name}`} className="h-8 w-48 py-1 text-sm" />
                    <SubmitButton variant="quiet" size="sm" pendingLabel="…">
                      Rename
                    </SubmitButton>
                  </ActionForm>
                  {i > 0 && (
                    <ActionForm action={moveRankForm} showMessage={false}>
                      <input type="hidden" name="rankId" value={r.id} />
                      <input type="hidden" name="dir" value="up" />
                      <SubmitButton variant="ghost" size="sm" pendingLabel="…">
                        Move up
                      </SubmitButton>
                    </ActionForm>
                  )}
                  {i < ladder.length - 1 && (
                    <ActionForm action={moveRankForm} showMessage={false}>
                      <input type="hidden" name="rankId" value={r.id} />
                      <input type="hidden" name="dir" value="down" />
                      <SubmitButton variant="ghost" size="sm" pendingLabel="…">
                        Move down
                      </SubmitButton>
                    </ActionForm>
                  )}
                  <ActionForm action={deleteRankForm} confirm={`Delete the rank ${r.name}? Members who hold it will keep no rank.`}>
                    <input type="hidden" name="rankId" value={r.id} />
                    <SubmitButton variant="ghost" size="sm" pendingLabel="…">
                      Delete
                    </SubmitButton>
                  </ActionForm>
                  <details className="w-full">
                    <summary className="cursor-pointer text-sm text-muted hover:text-ink">{r.insignia ? "Change insignia" : "Add insignia"}</summary>
                    <ActionForm action={setRankInsignia} className="mt-3 max-w-md space-y-3">
                      <input type="hidden" name="rankId" value={r.id} />
                      <p className="text-sm text-muted">A small picture, ideally square with a transparent background. Remove it and save to clear.</p>
                      <ImageDrop
                        name="insignia"
                        bucket="media"
                        max={1}
                        initial={r.insignia ? [{ ...r.insignia, bucket: "media", bytes: 0 }] : []}
                      />
                      <SubmitButton size="sm">Save insignia</SubmitButton>
                    </ActionForm>
                  </details>
                </li>
              ))}
            </ol>
          )}
        </section>
      ) : (
        <p className="text-sm text-muted">Ranks come from the ladder on the top-level faction page.</p>
      )}

      <section className="space-y-4 border-t border-line pt-8">
        <h2 className="text-2xl">Command staff</h2>
        <ActionForm action={addUnitStaff} resetOnSuccess className="flex flex-wrap items-end gap-3 rounded-lg border border-dashed border-line p-4">
          <input type="hidden" name="unitId" value={id} />
          <Field label="Member" className="min-w-64 flex-1">
            <MemberPicker members={picklist} />
          </Field>
          <Field label="Title" className="w-48">
            <Input name="title" maxLength={60} placeholder="Commanding officer" required />
          </Field>
          <Field label="Order" className="w-20">
            <Input name="position" type="number" min={0} max={255} defaultValue={staff.length} />
          </Field>
          <SubmitButton pendingLabel="Saving…">Add to staff</SubmitButton>
        </ActionForm>
        {staff.length > 0 && (
          <ul className="divide-y divide-line rounded-lg border border-line bg-raised">
            {staff.map((s) => (
              <li key={s.user_id} className="flex items-center gap-3 px-4 py-2.5">
                <span className="w-8 font-record text-sm text-muted">{s.position}</span>
                <span className="flex-1">
                  {s.display_name} <span className="text-muted">, {s.title}</span>
                </span>
                <ActionForm action={removeUnitStaff} showMessage={false}>
                  <input type="hidden" name="unitId" value={id} />
                  <input type="hidden" name="userId" value={s.user_id} />
                  <SubmitButton variant="ghost" size="sm" pendingLabel="…">
                    Remove
                  </SubmitButton>
                </ActionForm>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4 border-t border-line pt-8">
        <h2 className="text-2xl">Unit details</h2>
        <ActionForm action={saveUnit} className="space-y-4">
          <UnitFields u={unit} parents={parents} allowTop={global} parentLocked={lockedParent} />
          {lockedParent && <p className="text-sm text-muted">This is the top of your command, so only a higher manager can move it.</p>}
          <SubmitButton>Save unit</SubmitButton>
        </ActionForm>
        {canDelete && (
          <ActionForm action={deleteUnit} confirm={`Delete ${unit.name}, all its sub-units and their rosters? This can't be undone.`}>
            <input type="hidden" name="id" value={unit.id} />
            <SubmitButton variant="danger" size="sm">
              Delete unit
            </SubmitButton>
          </ActionForm>
        )}
      </section>
    </div>
  );
}
