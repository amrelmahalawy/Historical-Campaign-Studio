"use client";

import { useState } from "react";
import type { FooterColumn } from "@/lib/data";
import { Button, Field, Input } from "./ui";

/** Footer columns editor: writes the whole structure into a hidden "columns" field. */
export function FooterEditor({ initial }: { initial: FooterColumn[] }) {
  const [cols, setCols] = useState<FooterColumn[]>(initial);
  const update = (i: number, fn: (c: FooterColumn) => FooterColumn) => setCols((cs) => cs.map((c, j) => (j === i ? fn(c) : c)));

  return (
    <div className="space-y-4">
      <input type="hidden" name="columns" value={JSON.stringify(cols)} />
      <div className="grid gap-4 lg:grid-cols-2">
        {cols.map((col, i) => (
          <fieldset key={i} className="rounded-lg border border-line bg-surface p-4">
            <div className="flex items-end gap-2">
              <Field label={`Column ${i + 1} title`} className="flex-1">
                <Input value={col.title} maxLength={40} onChange={(e) => update(i, (c) => ({ ...c, title: e.target.value }))} />
              </Field>
              <Button type="button" variant="ghost" size="sm" onClick={() => setCols((cs) => cs.filter((_, j) => j !== i))}>
                Remove column
              </Button>
            </div>
            <ul className="mt-3 space-y-2">
              {col.links.map((l, k) => (
                <li key={k} className="flex gap-2">
                  <Input
                    aria-label="Link label"
                    placeholder="Label"
                    value={l.label}
                    maxLength={60}
                    onChange={(e) => update(i, (c) => ({ ...c, links: c.links.map((x, m) => (m === k ? { ...x, label: e.target.value } : x)) }))}
                  />
                  <Input
                    aria-label="Link address"
                    placeholder="/players or https://…"
                    value={l.url}
                    maxLength={500}
                    onChange={(e) => update(i, (c) => ({ ...c, links: c.links.map((x, m) => (m === k ? { ...x, url: e.target.value } : x)) }))}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label="Remove link"
                    onClick={() => update(i, (c) => ({ ...c, links: c.links.filter((_, m) => m !== k) }))}
                  >
                    ×
                  </Button>
                </li>
              ))}
            </ul>
            {col.links.length < 10 && (
              <Button type="button" variant="ghost" size="sm" className="mt-2" onClick={() => update(i, (c) => ({ ...c, links: [...c.links, { label: "", url: "" }] }))}>
                + Add link
              </Button>
            )}
          </fieldset>
        ))}
      </div>
      {cols.length < 5 && (
        <Button type="button" variant="quiet" size="sm" onClick={() => setCols((cs) => [...cs, { title: "New column", links: [] }])}>
          + Add column
        </Button>
      )}
    </div>
  );
}
