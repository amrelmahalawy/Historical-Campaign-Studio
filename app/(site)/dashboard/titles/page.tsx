import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { EditableRow, NewItem } from "@/components/editable-row";
import { ColorField, MemberPicker } from "@/components/pickers";
import { NewTitleForm } from "@/components/title-rule-builder";
import { Empty, Field, Input, PageTitle, formatDate } from "@/components/ui";
import { grantTitle, retireTitle, revokeTitle, updateTitle } from "@/lib/actions/titles";
import { staffPage } from "@/lib/dashboard";
import { memberPicklist } from "@/lib/data";
import { PERMISSIONS } from "@/lib/permissions";
import { describe, parseRule } from "@/lib/titles/rules";
import { holdersOf, listTitles, ruleNames } from "@/lib/titles/queries";

export const metadata: Metadata = { title: "Titles" };

/*
  Titles (design section 13), for staff with career.manage. Granted titles are given and taken
  back here or from a member's profile; earned titles unlock on their own and can only be retired.
*/

export default async function TitlesAdmin() {
  await staffPage("/dashboard/titles", PERMISSIONS.CAREER_MANAGE);
  const [titles, names, people] = await Promise.all([listTitles(), ruleNames(), memberPicklist()]);
  const holders = await holdersOf(titles.map((t) => t.id));
  const medals = [...names.medals].map(([id, name]) => ({ id, name }));
  const games = [...names.games].map(([id, name]) => ({ id, name }));
  const ruleText = (rule: unknown) => {
    const p = parseRule(rule);
    return p.ok ? describe(p.rule, names) : "Rule can't be read";
  };

  return (
    <div className="space-y-8">
      <PageTitle
        title="Titles"
        lead="Titles members can show under their name. Staff grant some; others are earned by a rule and kept once earned. A member's faction rank always shows as well."
      />

      <NewItem label="Create a title">
        <NewTitleForm medals={medals} games={games} />
      </NewItem>

      {titles.length === 0 ? (
        <Empty title="No titles yet">Create one above: granted by staff, or earned for days served, medals, or progress in a game.</Empty>
      ) : (
        <ul className="space-y-3">
          {titles.map((t) => {
            const list = holders.get(t.id) ?? [];
            return (
              <EditableRow
                key={t.id}
                summary={
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="size-3 shrink-0 rounded-full" style={{ background: t.color }} aria-hidden />
                    <span className="font-medium">{t.name}</span>
                    <span className="rounded-full border border-line px-2 text-sm text-muted">{t.kind === "earned" ? "Earned" : "Granted"}</span>
                    {t.retiredAt && <span className="rounded-full border border-line px-2 text-sm text-muted">Retired</span>}
                    <span className="text-sm text-muted">
                      {t.kind === "earned" ? `${ruleText(t.rule)} · ` : ""}
                      held by {t.holders} {t.holders === 1 ? "member" : "members"}
                    </span>
                  </div>
                }
              >
                <div className="space-y-8">
                  <ActionForm action={updateTitle} className="space-y-4">
                    <input type="hidden" name="id" value={t.id} />
                    <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
                      <Field label="Name">
                        <Input name="name" defaultValue={t.name} maxLength={40} required />
                      </Field>
                      <Field label="Colour">
                        <ColorField name="color" defaultValue={t.color} />
                      </Field>
                      <Field label="What it means" className="sm:col-span-2">
                        <Input name="description" defaultValue={t.description ?? ""} maxLength={200} />
                      </Field>
                    </div>
                    {t.kind === "earned" && (
                      <p className="text-sm text-muted">
                        Earned for: <span className="font-medium text-ink">{ruleText(t.rule)}</span>. The rule can't be changed; retire this title and create
                        another instead.
                      </p>
                    )}
                    <SubmitButton size="sm">Save title</SubmitButton>
                  </ActionForm>

                  {t.kind === "granted" && !t.retiredAt && (
                    <div className="border-t border-line pt-6">
                      <h3 className="font-display text-xl">Grant</h3>
                      <ActionForm action={grantTitle} resetOnSuccess className="mt-3 flex flex-wrap items-end gap-3">
                        <input type="hidden" name="titleId" value={t.id} />
                        <Field label="Member" className="min-w-64 flex-1">
                          <MemberPicker members={people} exclude={list.map((h) => h.userId)} />
                        </Field>
                        <SubmitButton size="sm" pendingLabel="Granting…">
                          Grant title
                        </SubmitButton>
                      </ActionForm>
                    </div>
                  )}

                  <div className="border-t border-line pt-6">
                    <h3 className="font-display text-xl">Held by</h3>
                    {list.length === 0 ? (
                      <p className="mt-2 text-sm text-muted">Nobody yet.</p>
                    ) : (
                      <ul className="mt-3 divide-y divide-line">
                        {list.map((h) => (
                          <li key={h.userId} className="flex flex-wrap items-center gap-3 py-2">
                            <Link href={`/profile/${h.userId}`} className="font-medium hover:text-sea">
                              {h.name}
                            </Link>
                            <span className="text-sm text-muted">since {formatDate(h.grantedAt)}</span>
                            {t.kind === "granted" && (
                              <ActionForm action={revokeTitle} confirm={`Take ${t.name} back from ${h.name}?`} className="ml-auto">
                                <input type="hidden" name="titleId" value={t.id} />
                                <input type="hidden" name="userId" value={h.userId} />
                                <SubmitButton variant="ghost" size="sm" pendingLabel="…">
                                  Take back
                                </SubmitButton>
                              </ActionForm>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                    {t.kind === "earned" && <p className="mt-3 text-sm text-muted">Earned titles are kept once earned. They can't be taken back by hand.</p>}
                  </div>

                  <div className="flex flex-wrap items-start gap-4 border-t border-line pt-6">
                    <ActionForm action={retireTitle}>
                      <input type="hidden" name="id" value={t.id} />
                      {!t.retiredAt && <input type="hidden" name="retire" value="on" />}
                      <SubmitButton variant="quiet" size="sm">
                        {t.retiredAt ? "Bring back into use" : "Retire title"}
                      </SubmitButton>
                    </ActionForm>
                    <p className="max-w-md text-sm text-muted">
                      {t.retiredAt
                        ? "Retired: nobody can be granted or earn it now. Members who hold it keep it."
                        : "Retiring stops new grants and new earners. Members who hold it keep it."}
                    </p>
                  </div>
                </div>
              </EditableRow>
            );
          })}
        </ul>
      )}
    </div>
  );
}
