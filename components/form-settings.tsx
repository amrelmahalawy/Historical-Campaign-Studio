import { ActionForm, SubmitButton } from "./action-form";
import { FormBuilder } from "./form-builder";
import { Field, Input, Select, Textarea } from "./ui";
import { saveForm } from "@/lib/actions/applications";
import type { FormField } from "@/lib/forms";

type Form = { id: number; title: string; description: string | null; status: string; org_unit_id: number | null };

export function FormSettings({
  form,
  fields,
  units,
  allowStudioWide
}: {
  form?: Form;
  fields: FormField[];
  units: { id: number; path: string }[];
  allowStudioWide: boolean;
}) {
  return (
    <ActionForm action={saveForm} className="space-y-8">
      {form && <input type="hidden" name="id" value={form.id} />}
      <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
        <Field label="Form title" className="sm:col-span-2">
          <Input name="title" defaultValue={form?.title} maxLength={120} required />
        </Field>
        <Field label="Belongs to" hint="Managers of this unit can review it and add accepted applicants to its roster.">
          <Select name="orgUnitId" defaultValue={form?.org_unit_id ?? (allowStudioWide ? "" : units[0]?.id)}>
            {allowStudioWide && <option value="">The whole studio</option>}
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.path}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Status">
          <Select name="status" defaultValue={form?.status || "open"}>
            <option value="open">Open, taking applications</option>
            <option value="closed">Closed</option>
          </Select>
        </Field>
        <Field label="Introduction" hint="Markdown. Shown above the questions." className="sm:col-span-2">
          <Textarea name="description" defaultValue={form?.description ?? ""} rows={4} />
        </Field>
      </div>
      <fieldset>
        <legend className="mb-3 font-display text-2xl">Questions</legend>
        <FormBuilder initial={fields} />
      </fieldset>
      <SubmitButton>{form ? "Save form" : "Create form"}</SubmitButton>
    </ActionForm>
  );
}
