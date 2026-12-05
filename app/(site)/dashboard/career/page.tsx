import type { Metadata } from "next";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { EditableRow, NewItem } from "@/components/editable-row";
import { ColorField } from "@/components/pickers";
import { Field, Input, PageTitle } from "@/components/ui";
import { deleteMedal, saveMedal } from "@/lib/actions/career";
import { staffPage } from "@/lib/dashboard";
import { query } from "@/lib/db";
import { PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: "Medals" };

type M = { id: number; name: string; description: string | null; icon: string | null; color: string; awarded: number };

function Fields({ m }: { m?: M }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {m && <input type="hidden" name="id" value={m.id} />}
      <Field label="Name">
        <Input name="name" defaultValue={m?.name} maxLength={60} required />
      </Field>
      <Field label="Ribbon colour">
        <ColorField name="color" defaultValue={m?.color || "#D99A1E"} />
      </Field>
      <Field label="What it's for" className="sm:col-span-2">
        <Input name="description" defaultValue={m?.description ?? ""} maxLength={300} />
      </Field>
    </div>
  );
}

export default async function MedalsAdmin() {
  await staffPage("/dashboard/career", PERMISSIONS.CAREER_MANAGE);
  const medals = await query<M>(
    `SELECT m.id, m.name, m.description, m.icon, m.color, (SELECT COUNT(*)::int FROM member_medals mm WHERE mm.medal_id = m.id) AS awarded
     FROM medals m ORDER BY m.name`
  );
  return (
    <div className="space-y-8">
      <PageTitle
        title="Medals"
        lead="The decorations staff can award. To award one or issue a warning, open the member's service record."
      />
      <NewItem label="Create a medal">
        <ActionForm action={saveMedal} resetOnSuccess className="max-w-2xl space-y-4">
          <Fields />
          <SubmitButton>Create medal</SubmitButton>
        </ActionForm>
      </NewItem>
      <ul className="space-y-3">
        {medals.map((m) => (
          <EditableRow
            key={m.id}
            summary={
              <div className="flex items-center gap-3">
                <span className="h-4 w-10 rounded-[2px]" style={{ background: m.color }} aria-hidden />
                <span className="font-medium">{m.name}</span>
                <span className="text-sm text-muted">awarded {m.awarded} times</span>
              </div>
            }
          >
            <ActionForm action={saveMedal} className="max-w-2xl space-y-4">
              <Fields m={m} />
              <SubmitButton>Save</SubmitButton>
            </ActionForm>
            <ActionForm action={deleteMedal} confirm={`Delete the ${m.name}? It's removed from all ${m.awarded} records.`} className="mt-4">
              <input type="hidden" name="id" value={m.id} />
              <SubmitButton variant="danger" size="sm">
                Delete medal
              </SubmitButton>
            </ActionForm>
          </EditableRow>
        ))}
      </ul>
    </div>
  );
}
