"use client";

import { useState } from "react";
import type { FormField } from "@/lib/forms";
import { Button, Checkbox, Field, Input, Select, Textarea, cx } from "./ui";

const TYPE_LABELS = { text: "Short answer", textarea: "Long answer", select: "Choice from a list" } as const;

function keyFrom(label: string, taken: string[]) {
  let base =
    label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .slice(0, 36) || "question";
  let k = base;
  for (let i = 2; taken.includes(k); i++) k = `${base}_${i}`;
  return k;
}

/** Question list editor for application forms; serialises into a hidden "fields" input. */
export function FormBuilder({ initial }: { initial: FormField[] }) {
  const [fields, setFields] = useState<(FormField & { _opts?: string })[]>(initial);
  const set = (i: number, patch: Partial<FormField & { _opts?: string }>) => setFields((fs) => fs.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  const move = (i: number, d: -1 | 1) =>
    setFields((fs) => {
      const j = i + d;
      if (j < 0 || j >= fs.length) return fs;
      const copy = [...fs];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });

  const clean: FormField[] = fields.map(({ _opts, ...f }) => ({
    ...f,
    options: f.type === "select" ? (_opts ?? f.options.join("\n")).split("\n").map((o) => o.trim()).filter(Boolean) : []
  }));

  return (
    <div className="space-y-3">
      <input type="hidden" name="fields" value={JSON.stringify(clean)} />
      {fields.length === 0 && <p className="text-muted">No questions yet. Applicants will only send their name.</p>}
      <ol className="space-y-3">
        {fields.map((f, i) => (
          <li key={i} className="rounded-lg border border-line bg-surface p-4">
            <div className="flex items-start gap-3">
              <span className="mt-8 font-record text-sm text-muted">{i + 1}.</span>
              <div className="grid flex-1 gap-3 sm:grid-cols-[1fr_13rem]">
                <Field label="Question">
                  <Input
                    value={f.label}
                    maxLength={200}
                    onChange={(e) => {
                      const label = e.target.value;
                      const others = fields.filter((_, j) => j !== i).map((x) => x.name);
                      // Keys follow the label until the form has answers stored against them.
                      set(i, initial.some((x) => x.name === f.name) ? { label } : { label, name: keyFrom(label, others) });
                    }}
                  />
                </Field>
                <Field label="Answer type">
                  <Select value={f.type} onChange={(e) => set(i, { type: e.target.value as FormField["type"] })}>
                    {Object.entries(TYPE_LABELS).map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </Select>
                </Field>
                {f.type === "select" && (
                  <Field label="Options" hint="One per line" className="sm:col-span-2">
                    <Textarea rows={3} value={f._opts ?? f.options.join("\n")} onChange={(e) => set(i, { _opts: e.target.value })} />
                  </Field>
                )}
                <Field label="Help text" hint="Optional, shown under the question" className="sm:col-span-2">
                  <Input value={f.help ?? ""} maxLength={300} onChange={(e) => set(i, { help: e.target.value || undefined })} />
                </Field>
                <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                  <Checkbox checked={f.required} onChange={(e) => set(i, { required: e.target.checked })} label="Required" />
                  <span className="ml-auto flex gap-1">
                    <Button type="button" variant="ghost" size="sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">
                      ↑
                    </Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => move(i, 1)} disabled={i === fields.length - 1} aria-label="Move down">
                      ↓
                    </Button>
                    <Button type="button" variant="ghost" size="sm" className={cx("text-alert")} onClick={() => setFields((fs) => fs.filter((_, j) => j !== i))}>
                      Remove
                    </Button>
                  </span>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
      {fields.length < 40 && (
        <Button
          type="button"
          variant="quiet"
          size="sm"
          onClick={() => setFields((fs) => [...fs, { name: keyFrom("question", fs.map((x) => x.name)), label: "", type: "text", options: [], required: true }])}
        >
          + Add question
        </Button>
      )}
    </div>
  );
}
