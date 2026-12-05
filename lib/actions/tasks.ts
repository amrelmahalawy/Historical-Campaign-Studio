"use server";

import { redirect } from "next/navigation";
import type { PoolClient } from "pg";
import { z } from "zod";
import { fail, run, type ActionState } from "@/lib/action";
import { actor, can, type CurrentUser } from "@/lib/auth";
import { one, query, transaction } from "@/lib/db";
import { audit, notify } from "@/lib/events";
import { MAX_IMAGES } from "@/lib/media/rules";
import { PERMISSIONS } from "@/lib/permissions";
import { refreshAll } from "@/lib/refresh";
import { loadOrgSnapshot, plannerPeople, ranksOf } from "@/lib/tasks/org";
import { assigneeOf, canSignOffTask, taskAccess, taskById, type TaskRow } from "@/lib/tasks/queries";
import { canHandFaction, canHandStaff, type Assignee } from "@/lib/tasks/rules";
import { allowedMoves, canClose, MANAGEMENT_AREAS, PRIORITIES, STATUSES, TASK_STATUS, type Area, type TaskStatus } from "@/lib/tasks/status";
import { formObject, id as idField, optionalId, optionalText, text } from "@/lib/validate";

const assigneeSchema = z.union([
  z.object({ kind: z.literal("user"), id: z.number().int().positive() }),
  z.object({ kind: z.literal("unit"), id: z.number().int().positive() })
]);

function parseAssignee(raw: unknown): Assignee {
  const m = typeof raw === "string" ? /^(user|unit):(\d{1,9})$/.exec(raw) : null;
  if (!m) fail("Choose who the task is for.");
  return { kind: m[1] as "user" | "unit", id: Number(m[2]) };
}

const dueField = z
  .string()
  .trim()
  .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use a date like 2026-12-31.")
  .transform((v) => (v === "" ? null : v));

async function assigneeName(a: Assignee): Promise<string> {
  const row =
    a.kind === "user"
      ? await one<{ name: string }>("SELECT display_name AS name FROM users WHERE id = $1", [a.id])
      : await one<{ name: string }>("SELECT name FROM org_units WHERE id = $1", [a.id]);
  if (!row) fail(a.kind === "user" ? "That person no longer exists." : "That unit no longer exists.");
  return row.name;
}

/**
 * Is `target` somewhere `me` may send work held by `holder`? Returns a message when not.
 * This is the single gate for hand-offs, splits and creating tasks for other people.
 */
async function handRefusal(
  me: CurrentUser,
  system: "planner" | "management",
  area: Area,
  holder: Assignee,
  target: Assignee
): Promise<string | null> {
  await assigneeName(target);
  if (system === "planner") {
    if (target.kind !== "user") return "Planner tasks go to people, not units.";
    const ok = (await plannerPeople()).some((p) => p.id === target.id);
    return ok ? null : "That person can't use the Planner.";
  }
  if (area !== "faction") {
    if (target.kind !== "user") return "Staff, Moderation and Events tasks go to people, not units.";
    if (target.id === me.id) return "You can't hand a task to yourself.";
    const rank = (await ranksOf([target.id])).get(target.id) ?? -1;
    return canHandStaff(me.rank, rank) ? null : "You can only give work to someone ranked below you.";
  }
  const snap = await loadOrgSnapshot();
  return canHandFaction(snap, me.id, holder, target)
    ? null
    : "You can only hand work to units beneath yours, people in them, or people of lower rank in your own unit. That one is outside it.";
}

async function recordEvent(
  c: Pick<PoolClient, "query">,
  taskId: number,
  actorId: number,
  kind: "created" | "status" | "handed" | "split" | "comment",
  detail?: Record<string, unknown>
) {
  await c.query("INSERT INTO task_events (task_id, actor_user_id, kind, detail) VALUES ($1, $2, $3, $4)", [
    taskId,
    actorId,
    kind,
    detail ? JSON.stringify(detail) : null
  ]);
}

async function checkedMedia(ids: number[]): Promise<number[]> {
  const unique = [...new Set(ids)];
  if (unique.length > MAX_IMAGES) fail(`You can add up to ${MAX_IMAGES} images.`);
  if (!unique.length) return [];
  const rows = await query<{ id: number }>("SELECT id FROM media WHERE id = ANY($1) AND bucket = 'uploads'", [unique]);
  if (rows.length !== unique.length) fail("One of the images is no longer available. Add it again.");
  return unique;
}

async function setMedia(c: Pick<PoolClient, "query">, taskId: number, ids: number[]) {
  await c.query("DELETE FROM task_media WHERE task_id = $1", [taskId]);
  for (const [i, m] of ids.entries()) {
    await c.query("INSERT INTO task_media (task_id, media_id, position) VALUES ($1, $2, $3)", [taskId, m, i]);
  }
}

async function loadTask(me: CurrentUser, taskId: number) {
  const task = await taskById(taskId);
  if (!task) fail("That task no longer exists.");
  const access = await taskAccess(me, task);
  if (!access.view) fail("You can't open that task.");
  return { task, access };
}

function refresh(taskId: number) {
  void taskId;
  refreshAll();
}

// ---- Create ----------------------------------------------------------------

export async function createTask(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    const input = z
      .object({
        system: z.enum(["planner", "management"]),
        area: z.enum(["dev", ...MANAGEMENT_AREAS]),
        gameId: optionalId.default(null),
        title: text(140, "The title"),
        body: optionalText(8000).default(null),
        priority: z.enum(PRIORITIES as [string, ...string[]], { message: "Choose a priority." }),
        due: dueField.default(null)
      })
      .parse(formObject(fd));
    const assignee = parseAssignee(fd.get("assignee"));
    const media = await checkedMedia(fd.getAll("media").map((v) => idField.parse(v)));

    if ((input.system === "planner") !== (input.area === "dev")) fail("That area doesn't belong to this kind of task.");
    if (input.system === "planner") {
      if (!can(me, PERMISSIONS.PLANNER_USE)) fail("You don't have permission to use the Planner.");
      if (!input.gameId || !(await one("SELECT id FROM games WHERE id = $1", [input.gameId]))) fail("Choose a game for this task.");
    } else if (input.area !== "faction" && !can(me, PERMISSIONS.TASKS_MANAGE)) {
      fail("You don't have permission to create tasks in that area.");
    }
    if (input.system === "management" && input.area === "faction") {
      const snap = await loadOrgSnapshot();
      if (!snap.command.some((c) => c.userId === me.id)) fail("Faction tasks need a place on a unit's command staff.");
    }
    // Giving a task to yourself needs no rule; giving it to anyone else follows the hand-off rules.
    const self = assignee.kind === "user" && assignee.id === me.id;
    if (!(self && (input.system === "planner" || input.area !== "faction"))) {
      const problem = await handRefusal(me, input.system, input.area as Area, { kind: "user", id: me.id }, assignee);
      if (problem) fail(problem);
    } else {
      await assigneeName(assignee);
    }

    const taskId = await transaction(async (c) => {
      const res = await c.query<{ id: number }>(
        `INSERT INTO tasks (system, area, game_id, title, body, priority, due_at, assignee_user_id, assignee_unit_id, created_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
        [
          input.system,
          input.area,
          input.system === "planner" ? input.gameId : null,
          input.title,
          input.body ?? "",
          input.priority,
          input.due,
          assignee.kind === "user" ? assignee.id : null,
          assignee.kind === "unit" ? assignee.id : null,
          me.id
        ]
      );
      const newId = res.rows[0].id;
      await setMedia(c, newId, media);
      await recordEvent(c, newId, me.id, "created", { assignee: await assigneeName(assignee), kind: assignee.kind });
      return newId;
    });
    await audit(me.id, "task.create", "task", taskId, { title: input.title, area: input.area });
    if (!(assignee.kind === "user" && assignee.id === me.id)) await tellAssignee(assignee, me, input.title, taskId);
    refresh(taskId);
    redirect(`/dashboard/tasks/${taskId}`);
  });
}

async function tellAssignee(a: Assignee, me: CurrentUser, title: string, taskId: number) {
  const link = `/dashboard/tasks/${taskId}`;
  const users =
    a.kind === "user"
      ? [a.id]
      : (await query<{ user_id: number }>("SELECT user_id FROM org_unit_staff WHERE org_unit_id = $1", [a.id])).map((r) => r.user_id);
  for (const u of users) if (u !== me.id) await notify(u, "task", `${me.displayName} gave you a task`, title, link);
}

// ---- Edit ------------------------------------------------------------------

export async function saveTask(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    const input = z
      .object({
        id: idField,
        title: text(140, "The title"),
        body: optionalText(8000).default(null),
        priority: z.enum(PRIORITIES as [string, ...string[]], { message: "Choose a priority." }),
        due: dueField.default(null)
      })
      .parse(formObject(fd));
    const media = await checkedMedia(fd.getAll("media").map((v) => idField.parse(v)));
    const { task, access } = await loadTask(me, input.id);
    if (!access.edit) fail("You can't edit this task.");
    await transaction(async (c) => {
      await c.query(
        "UPDATE tasks SET title = $1, body = $2, priority = $3, due_at = $4, updated_at = now() WHERE id = $5",
        [input.title, input.body ?? "", input.priority, input.due, task.id]
      );
      await setMedia(c, task.id, media);
    });
    await audit(me.id, "task.update", "task", task.id, { title: input.title });
    refresh(task.id);
    return "Task saved.";
  });
}

// ---- Move ------------------------------------------------------------------

export async function moveTask(taskId: number, to: string): Promise<ActionState> {
  return run(async () => {
    const me = await actor();
    const target = z.enum(STATUSES as [TaskStatus, ...TaskStatus[]], { message: "That isn't a step." }).parse(to);
    const { task, access } = await loadTask(me, z.number().int().positive().parse(taskId));
    if (!access.move) fail("You can't move this task.");
    if (!allowedMoves(task.status).includes(target)) {
      fail(`A task can't go straight from ${TASK_STATUS[task.status]} to ${TASK_STATUS[target]}.`);
    }
    if (task.status === "done" && task.release_id !== null) fail("This task shipped in a release, so it can't be reopened.");

    if (target === "done") {
      if (me.id === task.review_requested_by) fail("You asked for the review, so someone else has to sign this off.");
      if (task.system === "planner" && task.assignee_user_id === me.id) fail("This task is yours, so someone else has to sign it off.");
      if (!(await canSignOffTask(me, task))) {
        fail(
          task.system === "planner"
            ? "Only people who use the Planner can sign this off."
            : task.area === "faction"
              ? "Only the person who gave this task, or someone above them in the chain, can sign it off."
              : "Only the person who gave this task, or someone ranked above them, can sign it off."
        );
      }
    }

    await transaction(async (c) => {
      const cur = (await c.query<{ status: TaskStatus }>("SELECT status FROM tasks WHERE id = $1 FOR UPDATE", [task.id])).rows[0];
      if (!cur || cur.status !== task.status) fail("Someone else just changed this task. Reload and try again.");
      if (target === "done") {
        const kids = (await c.query<{ status: TaskStatus }>("SELECT status FROM tasks WHERE parent_id = $1", [task.id])).rows;
        if (!canClose(kids.map((k) => k.status))) {
          fail(`Finish the sub-tasks first (${kids.filter((k) => k.status === "done").length} of ${kids.length} done).`);
        }
      }
      await c.query(
        `UPDATE tasks SET status = $1,
           review_requested_by = CASE WHEN $1 = 'in_review' THEN $2::int WHEN $1 = 'done' THEN review_requested_by ELSE NULL END,
           signed_off_by = CASE WHEN $1 = 'done' THEN $2::int ELSE NULL END,
           done_at = CASE WHEN $1 = 'done' THEN now() ELSE NULL END,
           updated_at = now()
         WHERE id = $3`,
        [target, me.id, task.id]
      );
      await recordEvent(c, task.id, me.id, "status", { from: task.status, to: target });
    });
    await audit(me.id, target === "done" ? "task.signoff" : "task.status", "task", task.id, {
      title: task.title,
      from: task.status,
      to: target
    });
    refresh(task.id);
    return `Moved to ${TASK_STATUS[target]}.`;
  });
}

// ---- Hand over -------------------------------------------------------------

async function doHand(me: CurrentUser, task: TaskRow, target: Assignee) {
  const holder = assigneeOf(task);
  if (holder.kind === target.kind && holder.id === target.id) fail("It is already with them.");
  const problem = await handRefusal(me, task.system, task.area, holder, target);
  if (problem) fail(problem);
  const toName = await assigneeName(target);
  await transaction(async (c) => {
    const cur = (await c.query<{ status: TaskStatus }>("SELECT status FROM tasks WHERE id = $1 FOR UPDATE", [task.id])).rows[0];
    if (!cur || cur.status !== task.status) fail("Someone else just changed this task. Reload and try again.");
    await c.query(
      `UPDATE tasks SET assignee_user_id = $1, assignee_unit_id = $2, review_requested_by = NULL, updated_at = now() WHERE id = $3`,
      [target.kind === "user" ? target.id : null, target.kind === "unit" ? target.id : null, task.id]
    );
    await recordEvent(c, task.id, me.id, "handed", { from: task.assignee_name, to: toName, toKind: target.kind });
  });
  await audit(me.id, "task.hand", "task", task.id, { title: task.title, from: task.assignee_name, to: toName });
  await tellAssignee(target, me, task.title, task.id);
}

export async function handTask(taskId: number, target: Assignee): Promise<ActionState> {
  return run(async () => {
    const me = await actor();
    const to = assigneeSchema.parse(target);
    const { task, access } = await loadTask(me, z.number().int().positive().parse(taskId));
    if (!access.hand) fail("Only whoever holds this task can hand it on.");
    if (task.status === "in_review" || task.status === "done") fail("Move it back to In progress before handing it on.");
    await doHand(me, task, to);
    refresh(task.id);
    return "Handed over.";
  });
}

export async function handTaskForm(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const result = await handTask(idField.parse(fd.get("id")), parseAssignee(fd.get("target")));
    if (!result?.ok) fail(result?.error || "That didn't work.");
    return result.message;
  });
}

// ---- Split -----------------------------------------------------------------

export async function splitTask(taskId: number, targets: Assignee[], titles: string[]): Promise<ActionState> {
  return run(async () => {
    const me = await actor();
    const list = z.array(assigneeSchema).min(1, "Add at least one sub-task.").max(12, "Split into at most 12 sub-tasks.").parse(targets);
    const names = z.array(text(140, "Each sub-task title")).length(list.length, "Give every sub-task a title.").parse(titles);
    const { task, access } = await loadTask(me, z.number().int().positive().parse(taskId));
    if (task.system !== "management") fail("Planner tasks can't be split.");
    if (!access.hand) fail("Only whoever holds this task can split it.");
    if (task.status === "in_review" || task.status === "done") fail("Move it back to In progress before splitting it.");
    const holder = assigneeOf(task);
    for (const t of list) {
      const problem = await handRefusal(me, task.system, task.area, holder, t);
      if (problem) fail(problem);
    }
    const labels = await Promise.all(list.map(assigneeName));
    const ids = await transaction(async (c) => {
      const out: number[] = [];
      for (const [i, t] of list.entries()) {
        const res = await c.query<{ id: number }>(
          `INSERT INTO tasks (system, area, parent_id, title, body, priority, due_at, assignee_user_id, assignee_unit_id, created_by)
           SELECT system, area, id, $2, body, priority, due_at, $3, $4, $5 FROM tasks WHERE id = $1 RETURNING id`,
          [task.id, names[i], t.kind === "user" ? t.id : null, t.kind === "unit" ? t.id : null, me.id]
        );
        const childId = res.rows[0].id;
        out.push(childId);
        await recordEvent(c, childId, me.id, "created", { assignee: labels[i], kind: t.kind, parent: task.id });
      }
      await recordEvent(c, task.id, me.id, "split", { children: out, to: labels });
      await c.query("UPDATE tasks SET updated_at = now() WHERE id = $1", [task.id]);
      return out;
    });
    await audit(me.id, "task.split", "task", task.id, { title: task.title, into: labels });
    for (const [i, t] of list.entries()) await tellAssignee(t, me, names[i], ids[i]);
    refresh(task.id);
    return `Split into ${ids.length} sub-task${ids.length === 1 ? "" : "s"}.`;
  });
}

export async function splitTaskForm(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const targets: Assignee[] = [];
    const titles: string[] = [];
    const rawTargets = fd.getAll("target");
    const rawTitles = fd.getAll("title");
    rawTargets.forEach((raw, i) => {
      if (typeof raw !== "string" || raw === "") return;
      targets.push(parseAssignee(raw));
      titles.push(String(rawTitles[i] ?? "").trim());
    });
    const result = await splitTask(idField.parse(fd.get("id")), targets, titles);
    if (!result?.ok) fail(result?.error || "That didn't work.");
    return result.message;
  });
}

// ---- Comment ---------------------------------------------------------------

export async function commentTask(taskId: number, body: string): Promise<ActionState> {
  return run(async () => {
    const me = await actor();
    const clean = text(4000, "The comment").parse(body);
    const { task } = await loadTask(me, z.number().int().positive().parse(taskId));
    await transaction(async (c) => {
      await c.query("INSERT INTO task_comments (task_id, author, body) VALUES ($1, $2, $3)", [task.id, me.id, clean]);
      await recordEvent(c, task.id, me.id, "comment", { excerpt: clean.slice(0, 80) });
    });
    await audit(me.id, "task.comment", "task", task.id, { title: task.title });
    refresh(task.id);
    return "Comment added.";
  });
}

export async function commentTaskForm(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const result = await commentTask(idField.parse(fd.get("id")), String(fd.get("body") ?? ""));
    if (!result?.ok) fail(result?.error || "That didn't work.");
    return result.message;
  });
}
