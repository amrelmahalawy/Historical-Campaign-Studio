"use client";

import { useId, useMemo, useState } from "react";
import { cx } from "./ui";

/** Type-to-search member picker that submits the chosen member's id. */
export function MemberPicker({
  members,
  name = "userId",
  placeholder = "Type a name",
  exclude = []
}: {
  members: { id: number; display_name: string }[];
  name?: string;
  placeholder?: string;
  exclude?: number[];
}) {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<{ id: number; display_name: string } | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const matches = useMemo(() => {
    const s = q.trim().toLowerCase();
    return members.filter((m) => !exclude.includes(m.id) && (!s || m.display_name.toLowerCase().includes(s))).slice(0, 8);
  }, [q, members, exclude]);

  const choose = (m: { id: number; display_name: string }) => {
    setPicked(m);
    setQ(m.display_name);
    setOpen(false);
  };

  return (
    <div className="relative">
      <input type="hidden" name={name} value={picked?.id ?? ""} />
      <input
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        className="field-input"
        placeholder={placeholder}
        value={q}
        required
        onChange={(e) => {
          setQ(e.target.value);
          setPicked(null);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, matches.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && open && matches[active]) {
            e.preventDefault();
            choose(matches[active]);
          }
        }}
      />
      {open && matches.length > 0 && !picked && (
        <ul id={listId} role="listbox" className="absolute z-30 mt-1 max-h-64 w-full overflow-auto rounded-md border border-line bg-raised py-1 shadow-lg">
          {matches.map((m, i) => (
            <li
              key={m.id}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(m);
              }}
              className={cx("cursor-pointer px-3 py-1.5", i === active ? "bg-sea text-paper" : "hover:bg-surface")}
            >
              {m.display_name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Colour swatch plus hex text box, kept in sync. */
export function ColorField({ name, defaultValue = "#2F5D6E" }: { name: string; defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue);
  const valid = /^#[0-9a-fA-F]{6}$/.test(value);
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        aria-label="Pick a colour"
        value={valid ? value : "#000000"}
        onChange={(e) => setValue(e.target.value.toUpperCase())}
        className="h-10 w-12 cursor-pointer rounded-md border border-line bg-raised p-1"
      />
      <input
        name={name}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        pattern="#[0-9a-fA-F]{6}"
        maxLength={7}
        required
        className="field-input w-28 font-record"
      />
    </div>
  );
}
