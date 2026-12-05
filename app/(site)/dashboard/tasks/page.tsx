import type { Metadata } from "next";
import Link from "next/link";
import { TaskCard } from "@/components/task-card";
import { Empty, PageTitle, buttonClass, cx } from "@/components/ui";
import { staffPage } from "@/lib/dashboard";
import { loadOrgSnapshot } from "@/lib/tasks/org";
import { assigneeOf, newTaskOptions, tasksVisibleTo } from "@/lib/tasks/queries";
import { holds } from "@/lib/tasks/rules";
import { AREA, MANAGEMENT_AREAS, TASK_STATUS } from "@/lib/tasks/status";

export const metadata: Metadata = { title: "Tasks" };

const SCOPES = { mine: "Assigned to me", units: "My units", given: "I gave", all: "All I can see" } as const;
type Scope = keyof typeof SCOPES;

export default async function TasksPage({ searchParams }: PageProps<"/dashboard/tasks">) {
  const me = await staffPage("/dashboard/tasks");
  const sp = await searchParams;
  const pick = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : "");
  const scope: Scope = pick("scope") in SCOPES ? (pick("scope") as Scope) : "mine";
  const area = (MANAGEMENT_AREAS as readonly string[]).includes(pick("area")) ? (pick("area") as (typeof MANAGEMENT_AREAS)[number]) : null;
  const showDone = pick("done") === "1";

  const [rows, snap, options] = await Promise.all([
    tasksVisibleTo(me, { system: "management", ...(area ? { area } : {}), ...(showDone ? {} : { open: true }) }),
    loadOrgSnapshot(),
    newTaskOptions(me)
  ]);
  const tasks = rows.filter((t) => {
    if (scope === "mine") return t.assignee_user_id === me.id;
    if (scope === "units") return t.assignee_unit_id !== null && holds(snap, me.id, assigneeOf(t));
    if (scope === "given") return t.created_by === me.id;
    return true;
  });
  const href = (over: Record<string, string | null>) => {
    const p = new URLSearchParams();
    const cur: Record<string, string | null> = { scope, area, done: showDone ? "1" : null, ...over };
    for (const [k, v] of Object.entries(cur)) if (v) p.set(k, v);
    const q = p.toString();
    return q ? `/dashboard/tasks?${q}` : "/dashboard/tasks";
  };
  const chip = (active: boolean) =>
    cx("rounded-full border px-3 py-1 text-sm", active ? "border-signal bg-raised font-medium" : "border-line text-muted hover:text-ink");

  return (
    <div className="space-y-8">
      <PageTitle
        title="Tasks"
        lead="Work handed down the chain. A task with sub-tasks is Done only when every sub-task is."
        actions={
          options.areas.length > 0 && (
            <Link href="/dashboard/tasks/new" className={buttonClass("signal")}>
              New task
            </Link>
          )
        }
      />
      <div className="space-y-3">
        <nav aria-label="Whose tasks" className="flex flex-wrap gap-2">
          {(Object.keys(SCOPES) as Scope[]).map((s) => (
            <Link key={s} href={href({ scope: s })} aria-current={s === scope ? "page" : undefined} className={chip(s === scope)}>
              {SCOPES[s]}
            </Link>
          ))}
        </nav>
        <nav aria-label="Area" className="flex flex-wrap gap-2">
          <Link href={href({ area: null })} aria-current={!area ? "page" : undefined} className={chip(!area)}>
            Any area
          </Link>
          {MANAGEMENT_AREAS.map((a) => (
            <Link key={a} href={href({ area: a })} aria-current={a === area ? "page" : undefined} className={chip(a === area)}>
              {AREA[a]}
            </Link>
          ))}
          <Link href={href({ done: showDone ? null : "1" })} className={chip(showDone)}>
            {showDone ? "Showing finished tasks" : "Show finished tasks"}
          </Link>
        </nav>
      </div>
      {tasks.length === 0 ? (
        <Empty title="No tasks here">Nothing matches these filters.</Empty>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {tasks.map((t) => (
            <li key={t.id}>
              <TaskCard
                task={t}
                extra={
                  <p className="text-sm text-muted">
                    {AREA[t.area]} · {TASK_STATUS[t.status]}
                    {t.creator_name ? ` · from ${t.creator_name}` : ""}
                  </p>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
