"use client";

import { useState, useTransition } from "react";
import { TaskCard, type TaskCardData } from "@/components/task-card";
import { cx } from "@/components/ui";
import { moveTask } from "@/lib/actions/tasks";
import { STATUSES, TASK_STATUS, allowedMoves, type TaskStatus } from "@/lib/tasks/status";

export type BoardTask = TaskCardData & { canMove: boolean };

/**
 * Four columns, one per step. Drag a card to the next step it is allowed to
 * reach, or use the select on the card. The move shows at once and rolls back
 * with the reason if the server refuses it.
 */
export function TaskBoard({ tasks }: { tasks: BoardTask[] }) {
  const [source, setSource] = useState(tasks);
  const [items, setItems] = useState(tasks);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState<{ id: number; from: TaskStatus } | null>(null);
  const [over, setOver] = useState<TaskStatus | null>(null);
  const [, start] = useTransition();

  // Take the server's copy whenever it sends a new one.
  if (source !== tasks) {
    setSource(tasks);
    setItems(tasks);
  }

  function move(id: number, to: TaskStatus) {
    const task = items.find((t) => t.id === id);
    if (!task || task.status === to) return;
    if (!allowedMoves(task.status).includes(to)) {
      setError(`A task can't go straight from ${TASK_STATUS[task.status]} to ${TASK_STATUS[to]}.`);
      return;
    }
    const before = task.status;
    setError("");
    setItems((cur) => cur.map((t) => (t.id === id ? { ...t, status: to } : t)));
    start(async () => {
      const res = await moveTask(id, to);
      if (!res?.ok) {
        setItems((cur) => cur.map((t) => (t.id === id ? { ...t, status: before } : t)));
        setError(`"${task.title}": ${res?.error || "That move didn't work."}`);
      }
    });
  }

  return (
    <div className="space-y-3">
      {error && (
        <p role="alert" className="rounded-md border border-alert/50 bg-alert/8 px-3 py-2 text-sm text-alert">
          {error}
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {STATUSES.map((status) => {
          const list = items.filter((t) => t.status === status);
          const accepts = drag !== null && allowedMoves(drag.from).includes(status);
          return (
            <section
              key={status}
              aria-label={TASK_STATUS[status]}
              onDragOver={(e) => {
                if (accepts) {
                  e.preventDefault();
                  setOver(status);
                }
              }}
              onDragLeave={() => setOver((cur) => (cur === status ? null : cur))}
              onDrop={(e) => {
                e.preventDefault();
                setOver(null);
                if (drag && accepts) move(drag.id, status);
                setDrag(null);
              }}
              className={cx(
                "min-h-40 space-y-3 rounded-lg border bg-surface p-3",
                over === status ? "border-sea bg-raised" : "border-line",
                drag && !accepts && drag.from !== status && "opacity-60"
              )}
            >
              <h2 className="flex items-baseline justify-between text-lg">
                {TASK_STATUS[status]}
                <span className="text-sm text-muted">{list.length}</span>
              </h2>
              {list.length === 0 && <p className="text-sm text-muted">Nothing here.</p>}
              {list.map((t) => (
                <div
                  key={t.id}
                  draggable={t.canMove}
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", String(t.id));
                    e.dataTransfer.effectAllowed = "move";
                    setDrag({ id: t.id, from: t.status });
                  }}
                  onDragEnd={() => {
                    setDrag(null);
                    setOver(null);
                  }}
                  className={cx(t.canMove && "cursor-grab active:cursor-grabbing")}
                >
                  <TaskCard
                    task={t}
                    extra={
                      t.canMove && (
                        <label className="block text-sm">
                          <span className="sr-only">Move {t.title} to</span>
                          <select
                            className="field-input h-8 w-full py-0 text-sm"
                            value={t.status}
                            onChange={(e) => move(t.id, e.target.value as TaskStatus)}
                          >
                            <option value={t.status}>{TASK_STATUS[t.status]}</option>
                            {allowedMoves(t.status).map((s) => (
                              <option key={s} value={s}>
                                Move to {TASK_STATUS[s]}
                              </option>
                            ))}
                          </select>
                        </label>
                      )
                    }
                  />
                </div>
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}
