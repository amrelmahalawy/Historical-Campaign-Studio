import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { EditableRow, NewItem } from "@/components/editable-row";
import { MedalEditor, type MedalOwner } from "@/components/medal-editor";
import { MemberPicker } from "@/components/pickers";
import { Ribbon } from "@/components/ribbon-rack";
import { Empty, Field, Input, PageTitle, Select, cx, formatDate } from "@/components/ui";
import { awardMedal, deleteMedal, retireMedal, revokeMedal } from "@/lib/actions/medals";
import { staffPage } from "@/lib/dashboard";
import { getUnits, memberPicklist, unitPaths } from "@/lib/data";
import { query } from "@/lib/db";
import { listMedals, type Medal } from "@/lib/medals/queries";
import { awardRoute, canManageMedal, canRevoke, inUnitTree, medalActor } from "@/lib/medals/rules";
import { loadOrgSnapshot, ranksOf } from "@/lib/tasks/org";

export const metadata: Metadata = { title: "Medals" };

type Tab = { key: string; label: string; unitId: number | null };
type Standing = { id: number; medal_id: number; user_id: number; display_name: string; citation: string | null; awarded_at: Date };

export default async function MedalsAdmin({ searchParams }: PageProps<"/dashboard/medals">) {
  const me = await staffPage("/dashboard/medals");
  const [snap, units, all, people] = await Promise.all([loadOrgSnapshot(), getUnits(), listMedals(), memberPicklist()]);
  const who = medalActor(me);
  const paths = unitPaths(units);

  // Tabs: General for site-wide medal staff, then every unit whose medals this person may manage.
  const tabs: Tab[] = [
    ...(canManageMedal(snap, who, { unitId: null }) ? [{ key: "general", label: "General", unitId: null }] : []),
    ...units
      .filter((u) => canManageMedal(snap, who, { unitId: u.id }))
      .sort((a, b) => paths.get(a.id)!.localeCompare(paths.get(b.id)!))
      .map((u) => ({ key: String(u.id), label: u.name, unitId: u.id }))
  ];
  if (!tabs.length) redirect("/dashboard?denied=1");
  const sp = await searchParams;
  const tab = tabs.find((t) => t.key === sp.unit) ?? tabs[0];
  const medals = all.filter((m) => m.unitId === tab.unitId);
  const owners: MedalOwner[] = tabs.map((t) => ({
    value: t.unitId === null ? "" : String(t.unitId),
    label: t.unitId === null ? "General (site-wide)" : paths.get(t.unitId)!
  }));

  // Who may receive each medal: the rules, plus outranking by role when the route is career.manage.
  const candidates = tab.unitId === null ? people : people.filter((p) => inUnitTree(snap, p.id, tab.unitId!));
  const [ranks, standing] = await Promise.all([
    ranksOf(candidates.map((p) => p.id)),
    medals.length
      ? query<Standing>(
          `SELECT mm.id, mm.medal_id, mm.user_id, u.display_name, COALESCE(mm.citation, mm.note) AS citation, mm.awarded_at
           FROM member_medals mm JOIN users u ON u.id = mm.user_id
           WHERE mm.medal_id = ANY($1) AND mm.revoked_at IS NULL ORDER BY mm.awarded_at DESC`,
          [medals.map((m) => m.id)]
        )
      : Promise.resolve([])
  ]);
  // Revoking can reach members who have since left the unit, so load their role ranks too.
  for (const [uid, r] of await ranksOf(standing.map((s) => s.user_id).filter((uid) => !ranks.has(uid)))) ranks.set(uid, r);
  const outranked = (userId: number) => me.isOwner || (ranks.get(userId) ?? -1) < me.rank;
  // Every medal on a tab has the same owner, so who may receive one is worked out (and sent) once per tab.
  const recipients = candidates.filter((p) => {
    const route = awardRoute(snap, who, { unitId: tab.unitId }, p.id);
    return route === "command" || (route === "career" && outranked(p.id));
  });
  const inUse = medals.filter((m) => !m.retired);
  const mayRevoke = (m: Medal, userId: number) => {
    const route = canRevoke(snap, who, m, userId);
    return route === "command" || (route === "career" && outranked(userId));
  };

  return (
    <div className="space-y-8">
      <PageTitle
        title="Medals"
        lead="General medals, and the medals of units you command or manage. A unit's medal goes to members of that unit or the units beneath it."
      />

      <nav aria-label="Medal owners" className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const count = all.filter((m) => m.unitId === t.unitId).length;
          return (
            <Link
              key={t.key}
              href={`/dashboard/medals?unit=${t.key}`}
              aria-current={t.key === tab.key ? "page" : undefined}
              title={t.unitId === null ? "Site-wide medals" : paths.get(t.unitId)}
              className={cx(
                "rounded-full border px-3 py-1 text-sm",
                t.key === tab.key ? "border-sea bg-sea text-paper" : "border-line bg-raised hover:border-sea"
              )}
            >
              {t.label}
              <span className={cx("ml-1.5 tabular-nums", t.key === tab.key ? "opacity-80" : "text-muted")}>{count}</span>
            </Link>
          );
        })}
      </nav>

      <section className="space-y-4">
        <h2 className="text-2xl">{tab.unitId === null ? "General medals" : `${paths.get(tab.unitId)} medals`}</h2>
        <NewItem label="Create a medal">
          <MedalEditor owners={owners} defaultOwner={tab.unitId === null ? "" : String(tab.unitId)} />
        </NewItem>

        {inUse.length > 0 && (
          <div className="rounded-lg border border-line bg-raised p-4">
            <h3 className="font-display text-xl">Award a medal</h3>
            {recipients.length === 0 ? (
              <p className="mt-2 text-sm text-muted">Nobody you can award these medals to right now.</p>
            ) : (
              <ActionForm action={awardMedal} resetOnSuccess className="mt-3 grid gap-3 md:grid-cols-[1fr_1fr_1.5fr_auto] md:items-end">
                <Field label="Medal">
                  <Select name="medalId" required defaultValue={inUse.length === 1 ? String(inUse[0].id) : ""}>
                    <option value="" disabled>
                      Choose a medal
                    </option>
                    {inUse.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                        {m.citationRequired ? " (citation needed)" : ""}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Member">
                  <MemberPicker members={recipients} placeholder="Type a name" />
                </Field>
                <Field label="Citation">
                  <Input name="citation" maxLength={300} placeholder="Shown on the member's record" />
                </Field>
                <SubmitButton pendingLabel="Awarding…">Award</SubmitButton>
              </ActionForm>
            )}
          </div>
        )}

        {medals.length === 0 ? (
          <Empty title="No medals here yet">Create one above. Lower order-of-wear numbers are worn first.</Empty>
        ) : (
          <ul className="space-y-3">
            {medals.map((m) => {
              const awards = standing.filter((s) => s.medal_id === m.id);
              return (
                <EditableRow
                  key={m.id}
                  summary={
                    <div className="flex flex-wrap items-center gap-3">
                      <Ribbon r={{ name: m.name, color: m.color, ribbon: m.ribbon }} />
                      <span className="font-medium">{m.name}</span>
                      {m.retiredAt && <span className="rounded-full border border-line px-2 text-sm text-muted">Retired</span>}
                      <span className="text-sm text-muted">
                        Order {m.precedence} · awarded {m.active} {m.active === 1 ? "time" : "times"}
                      </span>
                    </div>
                  }
                >
                  <div className="space-y-8">
                    <MedalEditor medal={m} owners={owners} />

                    <div className="border-t border-line pt-6">
                      {m.retired && <p className="mb-3 text-sm text-muted">Retired medals can't be awarded. Bring it back into use first.</p>}
                      <div>
                        <h3 className="font-display text-xl">Awarded to</h3>
                        {awards.length === 0 ? (
                          <p className="mt-2 text-sm text-muted">Nobody yet.</p>
                        ) : (
                          <ul className="mt-3 divide-y divide-line">
                            {awards.map((a) => (
                              <li key={a.id} className="py-2.5">
                                <p>
                                  <Link href={`/profile/${a.user_id}`} className="font-medium hover:text-sea">
                                    {a.display_name}
                                  </Link>
                                  <span className="ml-2 text-sm text-muted">{formatDate(a.awarded_at)}</span>
                                </p>
                                {a.citation && <p className="text-sm text-muted">{a.citation}</p>}
                                {mayRevoke(m, a.user_id) && (
                                  <details className="mt-1">
                                    <summary className="cursor-pointer text-sm text-alert">Revoke</summary>
                                    <ActionForm action={revokeMedal} confirm={`Revoke ${a.display_name}'s ${m.name}?`} className="mt-2 flex flex-wrap items-end gap-2">
                                      <input type="hidden" name="awardId" value={a.id} />
                                      <Field label="Reason" className="min-w-52 flex-1">
                                        <Input name="reason" maxLength={300} required />
                                      </Field>
                                      <SubmitButton variant="danger" size="sm" pendingLabel="Revoking…">
                                        Revoke
                                      </SubmitButton>
                                    </ActionForm>
                                  </details>
                                )}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-start gap-6 border-t border-line pt-6">
                      <ActionForm action={retireMedal}>
                        <input type="hidden" name="id" value={m.id} />
                        {!m.retiredAt && <input type="hidden" name="retire" value="on" />}
                        <SubmitButton variant="quiet" size="sm">
                          {m.retiredAt ? "Bring back into use" : "Retire medal"}
                        </SubmitButton>
                      </ActionForm>
                      {m.everAwarded === 0 ? (
                        <ActionForm action={deleteMedal} confirm={`Delete the ${m.name}? It has never been awarded.`}>
                          <input type="hidden" name="id" value={m.id} />
                          <SubmitButton variant="danger" size="sm">
                            Delete medal
                          </SubmitButton>
                        </ActionForm>
                      ) : (
                        <p className="max-w-md text-sm text-muted">
                          This medal has been awarded, so it can only be retired: no new awards, and existing ones stay on members' records.
                        </p>
                      )}
                    </div>
                  </div>
                </EditableRow>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
