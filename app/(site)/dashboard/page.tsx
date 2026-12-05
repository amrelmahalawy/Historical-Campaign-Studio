import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { TaskCard } from "@/components/task-card";
import { Notice, PageTitle, buttonClass, cx, formatDate } from "@/components/ui";
import { dashboardSections, staffPage } from "@/lib/dashboard";
import { GAME_STATUS, RELEASE_KIND } from "@/lib/games/labels";
import { myWork, type TaskRow } from "@/lib/tasks/queries";
import { AREA, TASK_STATUS } from "@/lib/tasks/status";

export const metadata: Metadata = { title: "My work" };

function Panel({ title, count, action, children }: { title: string; count?: number; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-raised p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-2xl">
          {title}
          {count !== undefined && count > 0 && <span className="ml-2 text-base tabular-nums text-muted">{count}</span>}
        </h2>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function EmptyLine({ children }: { children: ReactNode }) {
  return <p className="text-muted">{children}</p>;
}

/** Where a task sits: its game for Planner work, its area otherwise. */
const where = (t: TaskRow) => (t.system === "planner" && t.game_title ? t.game_title : AREA[t.area]);

function TaskList({ tasks, note }: { tasks: TaskRow[]; note: (t: TaskRow) => string }) {
  return (
    <ul className="space-y-3">
      {tasks.map((t) => (
        <li key={t.id}>
          <TaskCard task={t} extra={<p className="text-sm text-muted">{note(t)}</p>} />
        </li>
      ))}
    </ul>
  );
}

export default async function MyWorkPage({ searchParams }: PageProps<"/dashboard">) {
  const me = await staffPage("/dashboard");
  const sp = await searchParams;
  const [work, sections] = await Promise.all([myWork(me), dashboardSections(me)]);
  const hasTasks = sections.some((s) => s.href === "/dashboard/tasks");
  const manageGames = sections.some((s) => s.href === "/dashboard/games");
  const link = "text-sm text-sea hover:underline";

  return (
    <div className="space-y-8">
      <PageTitle
        title="My work"
        lead={`Good to see you, ${me.displayName.split(" ")[0]}. What you hold, what waits on you, and the orders you gave.`}
        actions={
          hasTasks && (
            <Link href="/dashboard/tasks/new" className={buttonClass("signal")}>
              New task
            </Link>
          )
        }
      />
      {sp.denied && <Notice tone="error">You don&apos;t have permission to open that section.</Notice>}
      {sp.welcome === "owner" && (
        <Notice tone="ok">You&apos;re the first member, so you own this site. Start with Settings, then create roles for your staff.</Notice>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Panel
          title="Assigned to you"
          count={work.assigned.length}
          action={
            hasTasks && (
              <Link href="/dashboard/tasks" className={link}>
                All tasks
              </Link>
            )
          }
        >
          {work.assigned.length === 0 ? (
            <EmptyLine>Nothing assigned. Tasks you&apos;re given, or given to units you command, show up here.</EmptyLine>
          ) : (
            <TaskList
              tasks={work.assigned}
              note={(t) => `${where(t)} · ${TASK_STATUS[t.status]}${t.assignee_unit_id !== null ? " · for your unit" : ""}`}
            />
          )}
        </Panel>

        <Panel title="Waiting for your sign-off" count={work.waiting.length}>
          {work.waiting.length === 0 ? (
            <EmptyLine>Nothing to sign off. Work someone moves to In review that you may approve shows up here.</EmptyLine>
          ) : (
            <TaskList tasks={work.waiting} note={(t) => `${where(t)}${t.creator_name ? ` · from ${t.creator_name}` : ""}`} />
          )}
        </Panel>

        <Panel
          title="Orders you gave"
          count={work.given.length}
          action={
            hasTasks && (
              <Link href="/dashboard/tasks?scope=given" className={link}>
                Everything you gave
              </Link>
            )
          }
        >
          {work.given.length === 0 ? (
            <EmptyLine>No open orders. Tasks you give show up here with their progress.</EmptyLine>
          ) : (
            <TaskList
              tasks={work.given}
              note={(t) => `${AREA[t.area]} · ${TASK_STATUS[t.status]}`}
            />
          )}
        </Panel>

        <Panel
          title="Games"
          action={
            manageGames && (
              <Link href="/dashboard/games" className={link}>
                Manage games
              </Link>
            )
          }
        >
          {work.games.length === 0 ? (
            <EmptyLine>No games yet.{manageGames ? " Add the first one under Games." : ""}</EmptyLine>
          ) : (
            <ul className="divide-y divide-line">
              {work.games.map((g) => (
                <li key={g.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-2.5">
                  <Link href={`/games/${g.slug}`} className="min-w-0 flex-1 truncate font-medium hover:text-sea">
                    {g.title}
                  </Link>
                  <span
                    className={cx(
                      "rounded-full border px-2.5 py-0.5 text-sm",
                      g.status === "retired" ? "border-line text-muted" : "border-sea/40 text-ink"
                    )}
                  >
                    {GAME_STATUS[g.status]}
                  </span>
                  <span className="w-full text-sm text-muted sm:w-auto">
                    {g.version
                      ? `${RELEASE_KIND[g.versionKind ?? "release"]} ${g.version}${g.versionAt ? ` · ${formatDate(g.versionAt)}` : ""}`
                      : "No release yet"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
