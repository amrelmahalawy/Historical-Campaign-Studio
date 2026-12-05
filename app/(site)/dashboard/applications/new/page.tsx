import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FormSettings } from "@/components/form-settings";
import { PageTitle } from "@/components/ui";
import { manageableUnitIds } from "@/lib/access";
import { can } from "@/lib/auth";
import { staffPage } from "@/lib/dashboard";
import { getUnits, unitPaths } from "@/lib/data";
import { PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: "New form" };

export default async function NewFormPage() {
  const me = await staffPage("/dashboard/applications/new");
  const global = can(me, PERMISSIONS.APPLICATIONS_MANAGE);
  const [units, allowed] = await Promise.all([getUnits(), manageableUnitIds(me)]);
  if (!global && allowed.size === 0) redirect("/dashboard?denied=1");
  const paths = unitPaths(units);
  const options = units
    .filter((u) => global || allowed.has(u.id))
    .map((u) => ({ id: u.id, path: paths.get(u.id)! }))
    .sort((a, b) => a.path.localeCompare(b.path));
  return (
    <div className="space-y-8">
      <PageTitle title="New application form" />
      <FormSettings
        fields={[
          { name: "roblox_username", label: "Roblox username", type: "text", options: [], required: true },
          { name: "why", label: "Why do you want to join?", type: "textarea", options: [], required: true }
        ]}
        units={options}
        allowStudioWide={global}
      />
    </div>
  );
}
