import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { FormSettings } from "@/components/form-settings";
import { Notice, PageTitle, buttonClass } from "@/components/ui";
import { canEditForm, manageableUnitIds } from "@/lib/access";
import { deleteForm } from "@/lib/actions/applications";
import { can } from "@/lib/auth";
import { staffPage } from "@/lib/dashboard";
import { getUnits, unitPaths } from "@/lib/data";
import { one } from "@/lib/db";
import { parseFields } from "@/lib/forms";
import { PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: "Edit form" };

export default async function EditFormPage({ params, searchParams }: PageProps<"/dashboard/applications/[id]/edit">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const me = await staffPage(`/dashboard/applications/${id}/edit`);
  const form = await one<{ id: number; title: string; description: string | null; status: string; org_unit_id: number | null; fields: unknown }>(
    "SELECT id, title, description, status, org_unit_id, fields FROM application_forms WHERE id = $1",
    [id]
  );
  if (!form || !(await canEditForm(me, form.org_unit_id))) notFound();
  const sp = await searchParams;
  const global = can(me, PERMISSIONS.APPLICATIONS_MANAGE);
  const [units, allowed] = await Promise.all([getUnits(), manageableUnitIds(me)]);
  const paths = unitPaths(units);
  const options = units
    .filter((u) => global || allowed.has(u.id))
    .map((u) => ({ id: u.id, path: paths.get(u.id)! }))
    .sort((a, b) => a.path.localeCompare(b.path));

  return (
    <div className="space-y-8">
      <PageTitle
        title={`Edit ${form.title}`}
        actions={
          <>
            <Link href={`/dashboard/applications/${id}`} className={buttonClass("quiet")}>
              Review answers
            </Link>
            <Link href={`/apply/${id}`} className={buttonClass("ghost")}>
              Public page
            </Link>
          </>
        }
      />
      {sp.created && <Notice tone="ok">Form created. Share /apply/{id}, or link it from a faction page.</Notice>}
      <FormSettings form={form} fields={parseFields(form.fields)} units={options} allowStudioWide={global} />
      <ActionForm action={deleteForm} confirm={`Delete ${form.title} and every application sent to it? This can't be undone.`} className="border-t border-line pt-6">
        <input type="hidden" name="id" value={id} />
        <SubmitButton variant="danger" size="sm">
          Delete form
        </SubmitButton>
      </ActionForm>
    </div>
  );
}
