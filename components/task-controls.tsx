"use client";

import { useState, useTransition } from "react";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AssigneePicker, type Option } from "@/components/assignee-picker";
import { Button, Field, Input, Textarea } from "@/components/ui";
import { commentTaskForm, handTaskForm, moveTask, splitTaskForm } from "@/lib/actions/tasks";
import { TASK_STATUS, type TaskStatus } from "@/lib/tasks/status";

export function StatusButtons({ taskId, moves }: { taskId: number; moves: TaskStatus[] }) {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {moves.map((to) => (
          <Button
            key={to}
            variant={to === "done" ? "signal" : "quiet"}
            disabled={pending}
            onClick={() =>
              start(async () => {
                const res = await moveTask(taskId, to);
                setMessage(res?.ok ? { ok: true, text: res.message || "Moved." } : { ok: false, text: res?.error || "That didn't work." });
              })
            }
          >
            {to === "done" ? "Sign off as Done" : `Move to ${TASK_STATUS[to]}`}
          </Button>
        ))}
      </div>
      {message && (
        <p role={message.ok ? "status" : "alert"} className={message.ok ? "text-sm text-ok" : "text-sm text-alert"}>
          {message.text}
        </p>
      )}
    </div>
  );
}

export type { Option };

export function HandForm({ taskId, units, users }: { taskId: number; units: Option[]; users: Option[] }) {
  return (
    <ActionForm action={handTaskForm} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="id" value={taskId} />
      <div className="min-w-56">
        <AssigneePicker name="target" label="Hand it to" units={units} users={users} required />
      </div>
      <SubmitButton pendingLabel="Handing over…">Hand over</SubmitButton>
    </ActionForm>
  );
}

export function SplitForm({ taskId, units, users }: { taskId: number; units: Option[]; users: Option[] }) {
  const [rows, setRows] = useState([0, 1]);
  const [next, setNext] = useState(2);
  return (
    <ActionForm action={splitTaskForm} className="space-y-3">
      <input type="hidden" name="id" value={taskId} />
      {rows.map((r) => (
        <div key={r} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <AssigneePicker name="target" label="For" units={units} users={users} />
          <Field label="Sub-task title">
            <Input name="title" maxLength={140} />
          </Field>
          <div className="flex items-end">
            {rows.length > 1 && (
              <Button type="button" variant="ghost" onClick={() => setRows((cur) => cur.filter((x) => x !== r))}>
                Remove
              </Button>
            )}
          </div>
        </div>
      ))}
      <div className="flex gap-2">
        <Button
          type="button"
          disabled={rows.length >= 12}
          onClick={() => {
            setRows((cur) => [...cur, next]);
            setNext(next + 1);
          }}
        >
          Add another
        </Button>
        <SubmitButton pendingLabel="Splitting…">Split task</SubmitButton>
      </div>
    </ActionForm>
  );
}

export function CommentForm({ taskId }: { taskId: number }) {
  return (
    <ActionForm action={commentTaskForm} resetOnSuccess className="space-y-3">
      <input type="hidden" name="id" value={taskId} />
      <Field label="Add a comment">
        <Textarea name="body" rows={3} maxLength={4000} required />
      </Field>
      <SubmitButton pendingLabel="Posting…">Post comment</SubmitButton>
    </ActionForm>
  );
}
