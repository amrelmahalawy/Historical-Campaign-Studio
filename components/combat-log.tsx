"use client";

import { useId, useState } from "react";
import type { Report } from "./theatre";
import { cx } from "./ui";

/** A side as the log draws it: its force id (lib/war/catalogue), name and colour. */
export type LogSide = { id: string; name: string; color: string };
/** A report as the War room keeps it: numbered in arrival order, so repeated lines keep their own place. */
export type LogReport = Report & { id: number };

/** "6 June 1944, 06:30" -> "06:30": the log already says which day it is. */
const clockOf = (time: string) => /(\d{2}:\d{2})$/.exec(time)?.[1] ?? time;

/**
 * The battle's own event feed, laid over the War room map: the last six
 * reports, newest at the bottom. Screen readers hear new lines as they come
 * (politely), but only with `announce` set: once the visitor has started the
 * battle themselves. A battle that started on its own stays quiet, since it
 * reports every few seconds. On small screens it folds away behind a button.
 */
export function CombatLog({
  reports,
  sides,
  opening,
  announce,
  className
}: {
  reports: LogReport[];
  sides: LogSide[];
  /** Shown until the first report arrives: the campaign's opening line at its start time. */
  opening: LogReport;
  /** Read new lines out to screen readers. */
  announce: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const lines = (reports.length ? reports : [opening]).slice(-6);
  const dot = (r: LogReport) => sides.find((s) => s.id === r.side)?.color ?? "var(--muted)";

  return (
    <section data-obstacle className={cx("combat-log", className)}>
      <h2 className="sr-only">Combat log</h2>
      <button
        type="button"
        className="combat-log-toggle flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm lg:hidden"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="font-medium">Combat log</span>
        <span className="truncate text-muted">{open ? "Hide" : clockOf(lines[lines.length - 1].time)}</span>
      </button>
      <ol id={listId} aria-live={announce ? "polite" : "off"} aria-relevant="additions" className={cx("combat-log-lines", !open && "max-lg:hidden")}>
        {lines.map((r) => (
          <li key={r.id} className="combat-log-line">
            <time className="combat-log-time">{clockOf(r.time)}</time>
            <span className="combat-log-dot" style={{ background: dot(r) }} aria-hidden />
            <span className="min-w-0">{r.text}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
