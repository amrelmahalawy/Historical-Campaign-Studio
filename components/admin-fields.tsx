import { TAG_STYLES, TAG_STYLE_LABELS } from "@/lib/dogtags";
import { GAME_STATUS } from "@/lib/games/labels";
import type { Game } from "@/lib/games/data";
import { ImageDrop } from "./image-drop";
import { ColorField } from "./pickers";
import { Field, Input, Select, Textarea } from "./ui";

export function GameFields({ g, canLabel = true }: { g?: Game; canLabel?: boolean }) {
  return (
    <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
      {g && <input type="hidden" name="id" value={g.id} />}
      <Field label="Title">
        <Input name="title" defaultValue={g?.title} maxLength={80} required />
      </Field>
      <Field label="URL name" hint="/games/name">
        <Input name="slug" defaultValue={g?.slug} maxLength={60} required />
      </Field>
      <Field label="Roblox link" hint="Where the Play button goes">
        <Input name="robloxUrl" defaultValue={g?.roblox_url ?? ""} placeholder="https://www.roblox.com/games/…" maxLength={500} />
      </Field>
      <Field label="Status" hint={canLabel ? undefined : "Only people who can publish releases change this"}>
        {canLabel ? (
          <Select name="status" defaultValue={g?.status ?? "in_development"}>
            {Object.entries(GAME_STATUS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        ) : (
          <>
            <input type="hidden" name="status" value={g?.status ?? "in_development"} />
            <Input value={GAME_STATUS[g?.status ?? "in_development"]} disabled readOnly />
          </>
        )}
      </Field>
      <div className="flex gap-4">
        <Field label="Key colour">
          <ColorField name="bannerColor" defaultValue={g?.banner_color || "#2F5D6E"} />
        </Field>
        <Field label="Order" className="w-24">
          <Input name="position" type="number" min={0} max={255} defaultValue={g?.position ?? 0} />
        </Field>
      </div>
      <Field label="Banner image" hint="Shown at the top of the game page" className="sm:col-span-2">
        <ImageDrop name="banner" bucket="media" max={1} initial={g?.banner ? [g.banner] : []} />
      </Field>
      <Field label="About this game" hint="Markdown" className="sm:col-span-2">
        <Textarea name="description" defaultValue={g?.description ?? ""} rows={5} />
      </Field>
    </div>
  );
}

type Unit = {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  unit_type: string;
  description: string | null;
  roblox_group_url: string | null;
  banner_color: string;
  position: number;
  tag_style?: string | null;
};

export function UnitFields({
  u,
  parents,
  allowTop,
  defaultParent,
  parentLocked = false
}: {
  u?: Unit;
  parents: { id: number; path: string }[];
  allowTop: boolean;
  defaultParent?: number | null;
  parentLocked?: boolean;
}) {
  return (
    <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
      {u && <input type="hidden" name="id" value={u.id} />}
      <Field label="Name">
        <Input name="name" defaultValue={u?.name} maxLength={80} required />
      </Field>
      <Field label="URL name" hint="/factions/name">
        <Input name="slug" defaultValue={u?.slug} maxLength={60} required />
      </Field>
      <Field label="Type" hint="Faction, Nation, Division, Regiment…">
        <Input name="unitType" defaultValue={u?.unit_type || "Division"} maxLength={40} required />
      </Field>
      {parentLocked ? (
        <input type="hidden" name="parentId" value={u?.parent_id ?? ""} />
      ) : (
      <Field label="Sits under">
        <Select name="parentId" defaultValue={u ? (u.parent_id ?? "") : (defaultParent ?? "")}>
          {allowTop && <option value="">Nothing (top-level faction)</option>}
          {parents
            .filter((p) => p.id !== u?.id)
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.path}
              </option>
            ))}
        </Select>
      </Field>
      )}
      <Field label="Roblox group link">
        <Input name="robloxGroupUrl" defaultValue={u?.roblox_group_url ?? ""} placeholder="https://www.roblox.com/groups/…" maxLength={500} />
      </Field>
      <div className="flex gap-4">
        <Field label="Banner colour">
          <ColorField name="bannerColor" defaultValue={u?.banner_color || "#2F5D6E"} />
        </Field>
        <Field label="Order" className="w-24">
          <Input name="position" type="number" min={0} max={255} defaultValue={u?.position ?? 0} />
        </Field>
      </div>
      <Field label="Dog tag style" hint="Members wear the style of the nearest unit above them that has one, or US if none does.">
        <Select name="tagStyle" defaultValue={u?.tag_style ?? ""}>
          <option value="">Same as the unit above</option>
          {TAG_STYLES.map((s) => (
            <option key={s} value={s}>
              {TAG_STYLE_LABELS[s]}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Description" hint="Markdown" className="sm:col-span-2">
        <Textarea name="description" defaultValue={u?.description ?? ""} rows={5} />
      </Field>
    </div>
  );
}
