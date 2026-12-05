export const TASK_STATUS = { todo: "To do", in_progress: "In progress", in_review: "In review", done: "Done" } as const;
export const PRIORITY = { low: "Low", medium: "Medium", high: "High", urgent: "Urgent" } as const;
export const AREA = { dev: "Development", staff: "Staff", moderation: "Moderation", events: "Events", faction: "Faction" } as const;

export type TaskStatus = keyof typeof TASK_STATUS;
export type Priority = keyof typeof PRIORITY;
export type Area = keyof typeof AREA;

export const STATUSES = Object.keys(TASK_STATUS) as TaskStatus[];
export const PRIORITIES = Object.keys(PRIORITY) as Priority[];
export const MANAGEMENT_AREAS = ["staff", "moderation", "events", "faction"] as const satisfies readonly Area[];

const MOVES: Record<TaskStatus, TaskStatus[]> = {
  todo: ["in_progress"],
  in_progress: ["todo", "in_review"],
  in_review: ["in_progress", "done"],
  done: ["in_progress"]
};

/** The steps a task may move to from `status`. */
export function allowedMoves(status: TaskStatus): TaskStatus[] {
  return [...MOVES[status]];
}

export function rollup(children: { status: TaskStatus }[]): { done: number; total: number } {
  return { done: children.filter((c) => c.status === "done").length, total: children.length };
}

/** A task with sub-tasks is Done only when every sub-task is. */
export function canClose(childStatuses: TaskStatus[]): boolean {
  return childStatuses.every((s) => s === "done");
}
