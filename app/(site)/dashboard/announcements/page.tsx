import type { Metadata } from "next";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { EditableRow, NewItem } from "@/components/editable-row";
import { Checkbox, Field, Input, PageTitle, Textarea, formatDate } from "@/components/ui";
import { deleteAnnouncement, saveAnnouncement } from "@/lib/actions/content";
import { staffPage } from "@/lib/dashboard";
import { query } from "@/lib/db";
import { PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: "Announcements" };

type A = { id: number; title: string; body: string; pinned: boolean; created_at: Date };

function Fields({ a }: { a?: A }) {
  return (
    <>
      {a && <input type="hidden" name="id" value={a.id} />}
      <Field label="Title">
        <Input name="title" defaultValue={a?.title} maxLength={160} required />
      </Field>
      <Field label="Message" hint="Markdown works. Only signed-in members can read announcements.">
        <Textarea name="body" defaultValue={a?.body} rows={8} required />
      </Field>
      <Checkbox name="pinned" defaultChecked={a?.pinned} label="Pin to the top" />
    </>
  );
}

export default async function AnnouncementsAdmin() {
  await staffPage("/dashboard/announcements", PERMISSIONS.ANNOUNCEMENTS_MANAGE);
  const items = await query<A>("SELECT id, title, body, pinned, created_at FROM announcements ORDER BY pinned DESC, created_at DESC");
  return (
    <div className="space-y-8">
      <PageTitle title="Announcements" lead="Posts on the members-only Announcements page." />
      <NewItem label="Post an announcement">
        <ActionForm action={saveAnnouncement} resetOnSuccess className="max-w-2xl space-y-4">
          <Fields />
          <SubmitButton pendingLabel="Posting…">Post announcement</SubmitButton>
        </ActionForm>
      </NewItem>
      <ul className="space-y-3">
        {items.map((a) => (
          <EditableRow
            key={a.id}
            summary={
              <>
                <p className="truncate font-medium">
                  {a.pinned && <span className="mr-2 text-signal">Pinned</span>}
                  {a.title}
                </p>
                <p className="text-sm text-muted">{formatDate(a.created_at)}</p>
              </>
            }
          >
            <ActionForm action={saveAnnouncement} className="max-w-2xl space-y-4">
              <Fields a={a} />
              <SubmitButton>Save changes</SubmitButton>
            </ActionForm>
            <ActionForm action={deleteAnnouncement} confirm="Delete this announcement?" className="mt-4">
              <input type="hidden" name="id" value={a.id} />
              <SubmitButton variant="danger" size="sm" pendingLabel="Deleting…">
                Delete
              </SubmitButton>
            </ActionForm>
          </EditableRow>
        ))}
      </ul>
    </div>
  );
}
