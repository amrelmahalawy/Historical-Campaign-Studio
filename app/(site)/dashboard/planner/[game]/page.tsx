import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { NewItem } from "@/components/editable-row";
import { ImageDrop } from "@/components/image-drop";
import { TaskBoard, type BoardTask } from "@/components/task-board";
import { Field, Input, PageTitle, Select, Textarea, buttonClass } from "@/components/ui";
import { draftReleaseForm } from "@/lib/actions/releases";
import { createTask } from "@/lib/actions/tasks";
import { can } from "@/lib/auth";
import { staffPage } from "@/lib/dashboard";
import { one } from "@/lib/db";
import { PERMISSIONS } from "@/lib/permissions";
import { plannerPeople } from "@/lib/tasks/org";
import { boardFor, unreleasedDone } from "@/lib/tasks/queries";
import { PRIORITIES, PRIORITY } from "@/lib/tasks/status";

export const metadata: Metadata = { title: "Planner board" };

export default async function GameBoard({ params }: PageProps<"/dashboard/planner/[game]">) {
  const slug = (await params).game;
  const me = await staffPage(`/dashboard/planner/${slug}`, PERMISSIONS.PLANNER_USE);
  const game = await one<{ id: number; title: string }>("SELECT id, title FROM games WHERE slug = $1", [slug]);
  if (!game) notFound();
  const [rows, people, done] = await Promise.all([boardFor(game.id), plannerPeople(), unreleasedDone(game.id)]);
  const tasks: BoardTask[] = rows.map((t) => ({
    id: t.id,
    title: t.title,
    status: t.status,
    priority: t.priority,
    due_at: t.due_at,
    assignee_name: t.assignee_name,
    child_total: t.child_total,
    child_done: t.child_done,
    // The server checks again on every move; this only decides whether to show the controls.
    canMove: !(t.status === "done" && t.release_id !== null)
  }));

  return (
    <div className="space-y-8">
      <PageTitle
        title={game.title}
        lead="Drag a card to the next step, or use the menu on it. A task needs someone else to sign it off before it is Done."
        actions={
          <>
            <Link href="/dashboard/planner" className={buttonClass("ghost")}>
              All games
            </Link>
            {done > 0 && can(me, PERMISSIONS.RELEASES_PUBLISH) && (
              <ActionForm action={draftReleaseForm}>
                <input type="hidden" name="gameId" value={game.id} />
                <SubmitButton variant="signal" pendingLabel="Drafting…">
                  Draft release ({done} done)
                </SubmitButton>
              </ActionForm>
            )}
          </>
        }
      />
      <NewItem label="Add a task">
        <ActionForm action={createTask} className="space-y-4">
          <input type="hidden" name="system" value="planner" />
          <input type="hidden" name="area" value="dev" />
          <input type="hidden" name="gameId" value={game.id} />
          <Field label="Title">
            <Input name="title" required maxLength={140} />
          </Field>
          <Field label="Description" hint="Markdown works here.">
            <Textarea name="body" rows={4} maxLength={8000} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Who is it for">
              <Select name="assignee" defaultValue={`user:${me.id}`}>
                {people.map((p) => (
                  <option key={p.id} value={`user:${p.id}`}>
                    {p.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Priority">
              <Select name="priority" defaultValue="medium">
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY[p]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Due date (optional)">
              <Input name="due" type="date" />
            </Field>
          </div>
          <div>
            <p className="mb-1.5 text-sm font-medium">Screenshots</p>
            <ImageDrop name="media" bucket="uploads" />
          </div>
          <SubmitButton>Add task</SubmitButton>
        </ActionForm>
      </NewItem>
      <TaskBoard tasks={tasks} />
    </div>
  );
}
