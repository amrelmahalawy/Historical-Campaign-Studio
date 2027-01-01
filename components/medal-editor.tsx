"use client";

import { useState } from "react";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ImageDrop } from "@/components/image-drop";
import { Checkbox, Field, Input, Select } from "@/components/ui";
import { saveMedal } from "@/lib/actions/medals";
import type { MediaRow } from "@/lib/media/rules";
import { Ribbon } from "./ribbon-rack";

type Pic = { id: number; key: string; width: number; height: number };

export type EditableMedal = {
  id: number;
  name: string;
  description: string | null;
  color: string;
  unitId: number | null;
  precedence: number;
  citationRequired: boolean;
  ribbon: Pic | null;
  image: Pic | null;
};

/** Who a medal can belong to: "" is general, otherwise a unit id. Only owners the actor may manage. */
export type MedalOwner = { value: string; label: string };

const asRow = (p: Pic | null): MediaRow[] => (p ? [{ ...p, bucket: "media", bytes: 0 }] : []);

function Fields({ medal, owners, defaultOwner }: { medal?: EditableMedal; owners: MedalOwner[]; defaultOwner: string }) {
  const [name, setName] = useState(medal?.name ?? "");
  const [color, setColor] = useState(medal?.color ?? "#D99A1E");
  const [ribbon, setRibbon] = useState<string | null>(medal?.ribbon ? `/media/${medal.ribbon.key}` : null);
  const [image, setImage] = useState<string | null>(medal?.image ? `/media/${medal.image.key}` : null);
  const valid = /^#[0-9a-fA-F]{6}$/.test(color);

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_16rem]">
      <div className="grid gap-4 sm:grid-cols-2">
        {medal && <input type="hidden" name="id" value={medal.id} />}
        <Field label="Name">
          <Input name="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required />
        </Field>
        <Field label="Belongs to" hint={owners.length > 1 ? "Moving a medal keeps every award already given." : undefined}>
          <Select name="unitId" defaultValue={medal ? (medal.unitId === null ? "" : String(medal.unitId)) : defaultOwner}>
            {owners.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="What it's for" className="sm:col-span-2">
          <Input name="description" defaultValue={medal?.description ?? ""} maxLength={300} />
        </Field>
        <Field label="Order of wear" hint="Lower numbers are worn first among this owner's medals.">
          <Input name="precedence" type="number" min={1} max={9999} defaultValue={medal?.precedence ?? 100} required />
        </Field>
        <Field label="Ribbon colour" hint="Used when there's no ribbon picture.">
          <span className="flex items-center gap-2">
            <input
              type="color"
              aria-label="Pick a colour"
              value={valid ? color : "#000000"}
              onChange={(e) => setColor(e.target.value.toUpperCase())}
              className="h-10 w-12 cursor-pointer rounded-md border border-line bg-raised p-1"
            />
            <input
              name="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              pattern="#[0-9a-fA-F]{6}"
              maxLength={7}
              required
              className="field-input w-28 font-record"
            />
          </span>
        </Field>
        <div className="sm:col-span-2">
          <Checkbox name="citationRequired" defaultChecked={medal?.citationRequired} label="Every award needs a citation" />
        </div>
        <div>
          <p className="mb-1.5 text-sm font-medium">Ribbon picture</p>
          <p className="mb-2 text-sm text-muted">The bar worn on the rack, about 35 wide by 10 high. It's cropped to fit.</p>
          <ImageDrop name="ribbon" bucket="media" max={1} initial={asRow(medal?.ribbon ?? null)} onChange={(list) => setRibbon(list[0]?.src ?? null)} />
        </div>
        <div>
          <p className="mb-1.5 text-sm font-medium">Medal picture</p>
          <p className="mb-2 text-sm text-muted">The decoration itself. A transparent background (PNG or WebP) is kept.</p>
          <ImageDrop name="image" bucket="media" max={1} initial={asRow(medal?.image ?? null)} onChange={(list) => setImage(list[0]?.src ?? null)} />
        </div>
      </div>

      <aside aria-label="Preview" className="space-y-4 rounded-lg border border-line bg-surface p-4">
        <div>
          <p className="text-sm font-medium">On the rack, true size</p>
          <div className="mt-2 flex justify-center gap-[2px] rounded bg-[var(--color-manila,#e9dfc3)] p-3">
            <Ribbon r={{ name: name || "This medal", color: valid ? color : "#888888", ribbon: null, src: ribbon }} />
          </div>
        </div>
        <div>
          <p className="text-sm font-medium">In the medal case</p>
          <div className="mt-2 flex h-40 items-center justify-center rounded bg-[var(--color-manila,#e9dfc3)] p-3">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image} alt="" className="max-h-36 max-w-full object-contain drop-shadow-[0_3px_4px_rgb(0_0_0/0.35)]" />
            ) : (
              <span className="text-sm text-[#5b5340]">No medal picture yet</span>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

/** Create or edit a medal: details, owner, order of wear, and the ribbon and medal pictures with a live preview. */
export function MedalEditor({ medal, owners, defaultOwner = "" }: { medal?: EditableMedal; owners: MedalOwner[]; defaultOwner?: string }) {
  // After creating, start the next one from a clean form (the pictures live in component state).
  const [round, setRound] = useState(0);
  return (
    <ActionForm action={saveMedal} onSuccess={medal ? undefined : () => setRound((r) => r + 1)} className="space-y-4">
      <Fields key={round} medal={medal} owners={owners} defaultOwner={defaultOwner} />
      <SubmitButton>{medal ? "Save medal" : "Create medal"}</SubmitButton>
    </ActionForm>
  );
}
