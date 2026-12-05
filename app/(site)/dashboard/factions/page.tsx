import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { UnitFields } from "@/components/admin-fields";
import { NewItem } from "@/components/editable-row";
import { Empty, PageTitle } from "@/components/ui";
import { hasGlobalOrgManage, manageableUnitIds } from "@/lib/access";
import { saveUnit } from "@/lib/actions/org";
import { staffPage } from "@/lib/dashboard";
import { getUnits, unitPaths } from "@/lib/data";

export const metadata: Metadata = { title: "Factions" };

export default async function FactionsAdmin() {
  const me = await staffPage("/dashboard/factions");
  const [units, allowed] = await Promise.all([getUnits(), manageableUnitIds(me)]);
  const global = hasGlobalOrgManage(me);
  const paths = unitPaths(units);
  const mine = units.filter((u) => allowed.has(u.id)).sort((a, b) => paths.get(a.id)!.localeCompare(paths.get(b.id)!));
  const parents = mine.map((u) => ({ id: u.id, path: paths.get(u.id)! }));
  const depth = (id: number) => paths.get(id)!.split(" › ").length - 1;

  return (
    <div className="space-y-8">
      <PageTitle
        title="Factions and units"
        lead={global ? "Every unit on the order of battle." : "The units your roles let you manage, and everything beneath them."}
      />
      {mine.length === 0 ? (
        <Empty title="No units to manage">Ask an owner for a role with faction powers.</Empty>
      ) : (
        <>
          <NewItem label={global ? "Add a faction or unit" : "Add a sub-unit"}>
            <ActionForm action={saveUnit} className="space-y-4">
              <UnitFields parents={parents} allowTop={global} defaultParent={global ? null : parents[0]?.id} />
              <SubmitButton>Create unit</SubmitButton>
            </ActionForm>
          </NewItem>
          <ul className="divide-y divide-line rounded-lg border border-line bg-raised">
            {mine.map((u) => (
              <li key={u.id}>
                <Link
                  href={`/dashboard/factions/${u.id}`}
                  className="flex items-center gap-3 py-3 pr-4 hover:bg-surface"
                  style={{ paddingLeft: `${1 + depth(u.id) * 1.4}rem` }}
                >
                  <span className="size-2.5 rounded-full" style={{ background: u.banner_color }} />
                  <span className="font-medium">{u.name}</span>
                  <span className="text-sm text-muted">{u.unit_type}</span>
                  <span className="ml-auto text-sm text-muted">{u.member_count} members</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
