import type { Metadata } from "next";
import Link from "next/link";
import { NewTaskForm, type AreaChoice } from "@/components/new-task-form";
import { Empty, PageTitle, buttonClass } from "@/components/ui";
import { staffPage } from "@/lib/dashboard";
import { newTaskOptions } from "@/lib/tasks/queries";

export const metadata: Metadata = { title: "New task" };

export default async function NewTaskPage() {
  const me = await staffPage("/dashboard/tasks/new");
  const { areas, byArea } = await newTaskOptions(me);
  const choices: AreaChoice[] = areas.map((area) => ({
    area,
    units: (byArea[area]?.units ?? []).map((u) => ({ value: `unit:${u.id}`, label: u.name })),
    users: (byArea[area]?.users ?? []).map((u) => ({ value: `user:${u.id}`, label: u.id === me.id ? `${u.name} (you)` : u.name }))
  }));
  return (
    <div className="space-y-8">
      <PageTitle
        title="New task"
        lead="Staff, Moderation and Events tasks go to someone ranked below you. Faction tasks go down your chain of command."
        actions={
          <Link href="/dashboard/tasks" className={buttonClass("ghost")}>
            All tasks
          </Link>
        }
      />
      {choices.length === 0 ? (
        <Empty title="You can't start tasks yet">
          Staff, Moderation and Events tasks need the Tasks permission. Faction tasks need a place on a unit's command staff.
        </Empty>
      ) : (
        <NewTaskForm choices={choices} meValue={`user:${me.id}`} />
      )}
    </div>
  );
}
