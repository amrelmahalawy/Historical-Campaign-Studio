"use client";

import { useState } from "react";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ImageDrop } from "@/components/image-drop";
import { Markdown } from "@/components/markdown";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import { saveRelease } from "@/lib/actions/releases";
import { RELEASE_KIND, type ReleaseKind } from "@/lib/games/labels";
import type { MediaRow } from "@/lib/media/rules";

export type EditableEntry = {
  id: number;
  kind: ReleaseKind;
  version: string | null;
  title: string;
  body: string;
  draft: boolean;
};

export function ReleaseEditor({ entry, media }: { entry: EditableEntry; media: MediaRow[] }) {
  const [kind, setKind] = useState<ReleaseKind>(entry.kind);
  const [body, setBody] = useState(entry.body);
  const [preview, setPreview] = useState(false);
  const locked = !entry.draft;

  return (
    <ActionForm action={saveRelease} className="space-y-5">
      <input type="hidden" name="id" value={entry.id} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Kind">
          {locked ? <input type="hidden" name="kind" value={entry.kind} /> : null}
          <Select name={locked ? undefined : "kind"} value={kind} disabled={locked} onChange={(e) => setKind(e.target.value as ReleaseKind)}>
            {(Object.keys(RELEASE_KIND) as ReleaseKind[]).map((k) => (
              <option key={k} value={k}>
                {RELEASE_KIND[k]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={kind === "devlog" ? "Version (optional)" : "Version"} hint="Numbers like 0.9 or 2.4.1.">
          <Input name="version" defaultValue={entry.version ?? ""} maxLength={30} readOnly={locked} required={kind !== "devlog"} />
        </Field>
        <Field label="Title" className="sm:col-span-1">
          <Input name="title" defaultValue={entry.title} maxLength={120} required />
        </Field>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-sm font-medium">Notes</span>
          <Button type="button" size="sm" variant="ghost" onClick={() => setPreview((p) => !p)}>
            {preview ? "Edit" : "Preview"}
          </Button>
        </div>
        <Textarea name="body" rows={14} maxLength={40000} value={body} onChange={(e) => setBody(e.target.value)} hidden={preview} />
        {preview && (
          <div className="min-h-40 rounded-md border border-line bg-raised p-4">
            {body.trim() ? <Markdown source={body} /> : <p className="text-muted">Nothing to preview yet.</p>}
          </div>
        )}
      </div>

      <div>
        <p className="mb-1.5 text-sm font-medium">Images</p>
        <ImageDrop name="media" bucket="media" initial={media} />
      </div>

      <div className="flex flex-wrap gap-3">
        <SubmitButton>{locked ? "Save changes" : "Save draft"}</SubmitButton>
        {!locked && (
          <Button type="submit" name="intent" value="publish" variant="signal">
            Publish
          </Button>
        )}
      </div>
    </ActionForm>
  );
}
