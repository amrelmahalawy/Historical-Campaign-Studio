import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ImageDrop } from "@/components/image-drop";
import { Markdown } from "@/components/markdown";
import { ProgressBar, TaskCard } from "@/components/task-card";
import { CommentForm, HandForm, SplitForm, StatusButtons } from "@/components/task-controls";
import { Field, Input, PageTitle, Select, Textarea, buttonClass, formatDate } from "@/components/ui";
import { saveTask } from "@/lib/actions/tasks";
import { consoleAccess, staffPage } from "@/lib/dashboard";
import { loadOrgSnapshot } from "@/lib/tasks/org";
import { childrenOf, filterVisible, commentsFor, eventsFor, handCandidates, mediaFor, taskAccess, taskById, type TaskEvent } from "@/lib/tasks/queries";
import { AREA, PRIORITIES, PRIORITY, TASK_STATUS, allowedMoves } from "@/lib/tasks/status";

export const metadata: Metadata = { title: "Task" };

function describe(e: TaskEvent): string {
  const d = (e.detail ?? {}) as Record<string, unknown>;
  const who = e.actor ?? "Someone";
  switch (e.kind) {
    case "created":
      return `${who} created the task for ${String(d.assignee ?? "someone")}.`;
    case "status":
      return `${who} moved it from ${TASK_STATUS[d.from as keyof typeof TASK_STATUS] ?? String(d.from)} to ${TASK_STATUS[d.to as keyof typeof TASK_STATUS] ?? String(d.to)}${d.to === "done" ? " and signed it off" : ""}.`;
    case "handed":
      return `${who} handed it from ${String(d.from ?? "someone")} to ${String(d.to ?? "someone")}${d.reason ? ` because its ${String(d.reason).replace(" deleted", " was deleted")}` : ""}.`;
    case "split":
      return `${who} split it into ${Array.isArray(d.children) ? d.children.length : "several"} sub-tasks.`;
    case "comment":
      return `${who} commented.`;
    default:
      return who;
  }
}

export default async function TaskPage({ params }: PageProps<"/dashboard/tasks/[id]">) {
  const taskId = Number((await params).id);
  if (!Number.isInteger(taskId) || taskId <= 0) notFound();
  const me = await staffPage(`/dashboard/tasks/${taskId}`);
  const task = await taskById(taskId);
  if (!task) notFound();
  const access = await taskAccess(me, task);
  if (!access.view) notFound();

  const [allChildren, comments, events, media, candidates] = await Promise.all([
    childrenOf(task.id),
    commentsFor(task.id),
    eventsFor(task.id),
    mediaFor(task.id),
    access.hand ? handCandidates(me, task) : Promise.resolve({ users: [], units: [] }),
  ]);

  const children = filterVisible(me, await loadOrgSnapshot(), allChildren);

  const moves = allowedMoves(task.status).filter((to) => {
    if (!access.move) return false;
    if (to === "done") return access.signOff;
    if (task.status === "done" && task.release_id !== null) return false;
    return true;
  });
  const options = {
    units: candidates.units.map((u) => ({ value: `unit:${u.id}`, label: u.name })),
    users: candidates.users.map((u) => ({ value: `user:${u.id}`, label: u.name }))
  };
  // People with the reduced console can't open Planner boards, so their way back is My work.
  const fullConsole = (await consoleAccess(me)) === "full";
  const back =
    task.system === "planner" && task.game_slug && fullConsole
      ? `/dashboard/planner/${task.game_slug}`
      : task.system === "management"
        ? "/dashboard/tasks"
        : "/dashboard";
  const canHandOn = access.hand && task.status !== "in_review" && task.status !== "done" && (options.units.length || options.users.length);
  const canSplit = canHandOn && task.system === "management";

  return (
    <div className="space-y-10">
      <PageTitle
        title={task.title}
        lead={
          <>
            {AREA[task.area]}
            {task.game_title ? ` · ${task.game_title}` : ""} · {TASK_STATUS[task.status]} · {PRIORITY[task.priority]} priority
          </>
        }
        actions={
          <Link href={back} className={buttonClass("ghost")}>
            Back
          </Link>
        }
      />

      <section className="grid gap-4 rounded-lg border border-line bg-raised p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-sm text-muted">For</p>
          <p className="font-medium">{task.assignee_name ?? "Nobody"}</p>
        </div>
        <div>
          <p className="text-sm text-muted">Given by</p>
          <p className="font-medium">{task.creator_name ?? "Someone who has left"}</p>
        </div>
        <div>
          <p className="text-sm text-muted">Due</p>
          <p className="font-medium">{task.due_at ? formatDate(task.due_at) : "No date"}</p>
        </div>
        <div>
          <p className="text-sm text-muted">Sub-tasks</p>
          {task.child_total ? <ProgressBar done={task.child_done} total={task.child_total} /> : <p className="font-medium">None</p>}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl">Status</h2>
        {task.status === "in_review" && !access.signOff && (
          <p className="text-muted">Waiting for sign-off from someone other than the person who asked for the review.</p>
        )}
        {moves.length ? <StatusButtons taskId={task.id} moves={moves} /> : <p className="text-muted">You can't move this task from here.</p>}
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl">Details</h2>
        {access.edit ? (
          <ActionForm action={saveTask} className="max-w-3xl space-y-4">
            <input type="hidden" name="id" value={task.id} />
            <Field label="Title">
              <Input name="title" defaultValue={task.title} maxLength={140} required />
            </Field>
            <Field label="Description" hint="Markdown works here.">
              <Textarea name="body" rows={6} defaultValue={task.body} maxLength={8000} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Priority">
                <Select name="priority" defaultValue={task.priority}>
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {PRIORITY[p]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Due date (optional)">
                <Input name="due" type="date" defaultValue={task.due_at ?? ""} />
              </Field>
            </div>
            <div>
              <p className="mb-1.5 text-sm font-medium">Screenshots</p>
              <ImageDrop name="media" bucket="uploads" initial={media} />
            </div>
            <SubmitButton>Save task</SubmitButton>
          </ActionForm>
        ) : (
          <div className="space-y-4">
            {task.body ? <Markdown source={task.body} /> : <p className="text-muted">No description.</p>}
            {media.length > 0 && (
              <ul className="flex flex-wrap gap-3">
                {media.map((m) => (
                  <li key={m.id}>
                    {/* Private image: served through a short-lived signed link. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/media-private/${m.id}`} alt="Screenshot attached to this task" className="h-32 rounded-md border border-line" />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {canHandOn && (
        <section className="space-y-3">
          <h2 className="text-2xl">Hand it on</h2>
          <HandForm taskId={task.id} {...options} />
        </section>
      )}

      {canSplit && (
        <section className="space-y-3">
          <h2 className="text-2xl">Split into sub-tasks</h2>
          <p className="text-muted">This task is Done only when every sub-task is.</p>
          <SplitForm taskId={task.id} {...options} />
        </section>
      )}

      {children.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-2xl">Sub-tasks</h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {children.map((c) => (
              <li key={c.id}>
                <TaskCard task={c} extra={<p className="text-sm text-muted">{TASK_STATUS[c.status]}</p>} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-2xl">Comments</h2>
        {comments.length === 0 && <p className="text-muted">No comments yet.</p>}
        <ul className="space-y-3">
          {comments.map((c) => (
            <li key={c.id} className="rounded-lg border border-line bg-raised p-4">
              <p className="text-sm text-muted">
                {c.author ?? "Someone who has left"} · {formatDate(c.created_at, true)}
              </p>
              <Markdown source={c.body} />
            </li>
          ))}
        </ul>
        <div className="max-w-3xl">
          <CommentForm taskId={task.id} />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl">History</h2>
        <ol className="space-y-2">
          {events.map((e) => (
            <li key={e.id} className="flex gap-3 text-sm">
              <span className="w-40 shrink-0 font-record text-muted">{formatDate(e.created_at, true)}</span>
              <span>{describe(e)}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
