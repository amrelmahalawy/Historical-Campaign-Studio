import type { Metadata } from "next";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { EditableRow, NewItem } from "@/components/editable-row";
import { Field, Input, PageTitle } from "@/components/ui";
import { deleteCategory, saveCategory } from "@/lib/actions/forum";
import { staffPage } from "@/lib/dashboard";
import { query } from "@/lib/db";
import { PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: "Forums" };

type C = { id: number; name: string; description: string | null; position: number; threads: number };

function Fields({ c }: { c?: C }) {
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_6rem]">
      {c && <input type="hidden" name="id" value={c.id} />}
      <Field label="Name">
        <Input name="name" defaultValue={c?.name} maxLength={60} required />
      </Field>
      <Field label="Order">
        <Input name="position" type="number" min={0} max={255} defaultValue={c?.position ?? 0} />
      </Field>
      <Field label="Description" className="sm:col-span-2">
        <Input name="description" defaultValue={c?.description ?? ""} maxLength={200} />
      </Field>
    </div>
  );
}

export default async function ForumsAdmin() {
  await staffPage("/dashboard/forums", PERMISSIONS.FORUMS_MANAGE);
  const cats = await query<C>(
    `SELECT c.id, c.name, c.description, c.position, (SELECT COUNT(*)::int FROM forum_threads t WHERE t.category_id = c.id) AS threads
     FROM forum_categories c ORDER BY c.position, c.id`
  );
  return (
    <div className="space-y-8">
      <PageTitle title="Forum categories" lead="Pinning, locking and deleting threads happens on the thread itself." />
      <NewItem label="Add a category">
        <ActionForm action={saveCategory} resetOnSuccess className="max-w-xl space-y-4">
          <Fields />
          <SubmitButton>Add category</SubmitButton>
        </ActionForm>
      </NewItem>
      <ul className="space-y-3">
        {cats.map((c) => (
          <EditableRow
            key={c.id}
            summary={
              <>
                <p className="font-medium">{c.name}</p>
                <p className="text-sm text-muted">{c.threads} threads</p>
              </>
            }
          >
            <ActionForm action={saveCategory} className="max-w-xl space-y-4">
              <Fields c={c} />
              <SubmitButton>Save</SubmitButton>
            </ActionForm>
            <ActionForm action={deleteCategory} confirm={`Delete “${c.name}” and its ${c.threads} threads? This can't be undone.`} className="mt-4">
              <input type="hidden" name="id" value={c.id} />
              <SubmitButton variant="danger" size="sm" pendingLabel="Deleting…">
                Delete category
              </SubmitButton>
            </ActionForm>
          </EditableRow>
        ))}
      </ul>
    </div>
  );
}
