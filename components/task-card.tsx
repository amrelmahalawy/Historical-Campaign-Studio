import Link from "next/link";
import { cx } from "@/components/ui";
import { PRIORITY, TASK_STATUS, type Priority, type TaskStatus } from "@/lib/tasks/status";

export type TaskCardData = {
  id: number;
  title: string;
  status: TaskStatus;
  priority: Priority;
  due_at: string | null;
  assignee_name: string | null;
  child_total: number;
  child_done: number;
  area?: string;
};

const priorityTone: Record<Priority, string> = {
  low: "text-muted",
  medium: "text-ink",
  high: "text-signal",
  urgent: "text-alert"
};

export function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="flex items-center gap-2 text-sm text-muted">
      <div
        role="progressbar"
        aria-label="Sub-tasks done"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className="h-1.5 w-24 overflow-hidden rounded-full bg-line"
      >
        <div className="h-full bg-ok" style={{ width: `${pct}%` }} />
      </div>
      <span>
        {done} of {total} done
      </span>
    </div>
  );
}

/** One task, in a board column or a list. Plain markup so it works on the server and the client. */
export function TaskCard({ task, className, extra }: { task: TaskCardData; className?: string; extra?: React.ReactNode }) {
  return (
    <div className={cx("space-y-2 rounded-lg border border-line bg-raised p-3", className)}>
      <Link href={`/dashboard/tasks/${task.id}`} className="block font-medium hover:text-sea">
        {task.title}
      </Link>
      <p className="flex flex-wrap gap-x-3 text-sm text-muted">
        <span className={priorityTone[task.priority]}>{PRIORITY[task.priority]}</span>
        {task.assignee_name && <span>{task.assignee_name}</span>}
        {task.due_at && <span>Due {task.due_at}</span>}
        <span className="sr-only">{TASK_STATUS[task.status]}</span>
      </p>
      {task.child_total > 0 && <ProgressBar done={task.child_done} total={task.child_total} />}
      {extra}
    </div>
  );
}
