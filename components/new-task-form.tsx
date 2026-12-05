"use client";

import { useState } from "react";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AssigneePicker, type Option } from "@/components/assignee-picker";
import { ImageDrop } from "@/components/image-drop";
import { Field, Input, Select, Textarea } from "@/components/ui";
import { createTask } from "@/lib/actions/tasks";
import { AREA, PRIORITIES, PRIORITY } from "@/lib/tasks/status";

export type AreaChoice = { area: "staff" | "moderation" | "events" | "faction"; units: Option[]; users: Option[] };

export function NewTaskForm({ choices, meValue }: { choices: AreaChoice[]; meValue: string }) {
  const [area, setArea] = useState(choices[0]?.area ?? "staff");
  const current = choices.find((c) => c.area === area) ?? choices[0];
  return (
    <ActionForm action={createTask} className="max-w-3xl space-y-4">
      <input type="hidden" name="system" value="management" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Area">
          <Select name="area" value={area} onChange={(e) => setArea(e.target.value as AreaChoice["area"])}>
            {choices.map((c) => (
              <option key={c.area} value={c.area}>
                {AREA[c.area]}
              </option>
            ))}
          </Select>
        </Field>
        {/* Keyed by area so changing it starts the picker over with that area's people. */}
        <AssigneePicker key={area} units={current.units} users={current.users} required defaultValue={area === "faction" ? "" : meValue} />
      </div>
      <Field label="Title">
        <Input name="title" required maxLength={140} />
      </Field>
      <Field label="Description" hint="Markdown works here.">
        <Textarea name="body" rows={5} maxLength={8000} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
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
      <SubmitButton pendingLabel="Creating…">Create task</SubmitButton>
    </ActionForm>
  );
}
