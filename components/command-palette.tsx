"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { findMembers } from "@/lib/actions/search";
import { cx } from "./ui";

export type Command = { href: string; label: string; group: string; keywords?: string };

/**
 * Ctrl/⌘ K (or the button in the dashboard sidebar) opens a jump-to list:
 * every section this person can open, common actions, and members by name.
 */
export function CommandPalette({ commands, members, logs }: { commands: Command[]; members: boolean; logs: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [people, setPeople] = useState<{ id: number; name: string; avatar: string | null }[]>([]);
  const [, startTransition] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-command-palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-command-palette", onOpen);
    };
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      setQ("");
      setActive(0);
      setPeople([]);
      requestAnimationFrame(() => input.current?.focus());
    } else if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (!members || q.trim().length < 2) {
      setPeople([]);
      return;
    }
    const t = setTimeout(() => startTransition(async () => setPeople(await findMembers(q))), 160);
    return () => clearTimeout(t);
  }, [q, members]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list: Command[] = term
      ? commands.filter((c) => `${c.label} ${c.group} ${c.keywords ?? ""}`.toLowerCase().includes(term))
      : commands;
    const out = [...list];
    for (const p of people) out.push({ href: `/dashboard/members/${p.id}`, label: p.name, group: "Members" });
    if (term && members) out.push({ href: `/dashboard/members?q=${encodeURIComponent(q.trim())}`, label: `Search members for “${q.trim()}”`, group: "Search" });
    if (term && logs) out.push({ href: `/dashboard/logs?q=${encodeURIComponent(q.trim())}`, label: `Search the audit log for “${q.trim()}”`, group: "Search" });
    return out;
  }, [q, commands, people, members, logs]);

  const go = (c: Command | undefined) => {
    if (!c) return;
    setOpen(false);
    router.push(c.href);
  };

  let lastGroup = "";
  return (
    <dialog
      ref={dialog}
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === dialog.current && setOpen(false)}
      aria-label="Jump to"
      className="m-auto mt-[12vh] w-[min(36rem,calc(100vw-2rem))] rounded-xl border border-line bg-raised p-0 text-ink shadow-[0_24px_60px_rgb(0_0_0/0.28)] backdrop:bg-black/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="border-b border-line p-3">
        <input
          ref={input}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") setActive((a) => Math.min(results.length - 1, a + 1));
            else if (e.key === "ArrowUp") setActive((a) => Math.max(0, a - 1));
            else if (e.key === "Enter") go(results[active]);
            else return;
            e.preventDefault();
          }}
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={results[active] ? `palette-${active}` : undefined}
          placeholder={members ? "Go to a section, or type a member's name" : "Go to a section"}
          className="w-full bg-transparent px-2 py-1.5 text-lg outline-none placeholder:text-muted"
        />
      </div>
      <ul id="palette-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
        {results.length === 0 && <li className="px-3 py-6 text-center text-muted">Nothing matches “{q}”.</li>}
        {results.map((c, i) => {
          const header = c.group !== lastGroup ? c.group : null;
          lastGroup = c.group;
          return (
            <li key={`${c.group}-${c.href}-${i}`} role="presentation">
              {header && <p className="px-3 pb-1 pt-2 text-xs text-muted">{header}</p>}
              <button
                id={`palette-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseMove={() => setActive(i)}
                onClick={() => go(c)}
                className={cx("flex w-full items-center rounded-md px-3 py-2 text-left", i === active ? "bg-sea text-paper" : "hover:bg-surface")}
              >
                {c.label}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="flex gap-4 border-t border-line px-4 py-2 text-xs text-muted">
        <span>↑ ↓ to move</span>
        <span>Enter to open</span>
        <span>Esc to close</span>
      </p>
    </dialog>
  );
}

export function PaletteButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("open-command-palette"))}
      className="flex w-full items-center justify-between gap-3 rounded-md border border-line bg-raised px-3 py-1.5 text-sm text-muted transition-colors hover:border-sea hover:text-ink"
    >
      Jump to…
      <kbd className="rounded border border-line px-1.5 font-record text-[0.7rem]">Ctrl K</kbd>
    </button>
  );
}
