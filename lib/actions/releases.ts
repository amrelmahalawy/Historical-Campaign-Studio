"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { fail, run, type ActionState } from "@/lib/action";
import { actor } from "@/lib/auth";
import { one, query, transaction } from "@/lib/db";
import { audit } from "@/lib/events";
import { RELEASE_KIND, type ReleaseKind } from "@/lib/games/labels";
import { entrySlug, parseVersion } from "@/lib/games/versions";
import { MAX_IMAGES } from "@/lib/media/rules";
import { PERMISSIONS } from "@/lib/permissions";
import { refreshGame } from "@/lib/refresh";
import { draftNotes } from "@/lib/tasks/notes";
import { unreleasedDoneTasks } from "@/lib/tasks/queries";
import { formObject, id, text } from "@/lib/validate";

const KINDS = Object.keys(RELEASE_KIND) as [ReleaseKind, ...ReleaseKind[]];
type Entry = { id: number; game_id: number; kind: ReleaseKind; version: string | null; title: string; draft: boolean };

async function loadEntry(entryId: number): Promise<Entry> {
  const row = await one<Entry>("SELECT id, game_id, kind, version, title, draft FROM game_releases WHERE id = $1", [entryId]);
  if (!row) fail("That entry no longer exists.");
  return row;
}

/** The slug is derived from the version (or title for devlogs), so a clash needs a plain-words message. */
function clashMessage(kind: ReleaseKind, version: string | null): string {
  return kind === "devlog"
    ? "A devlog with this title already exists for this game."
    : `Version ${version} already exists for this game.`;
}

const isUniqueViolation = (err: unknown) => typeof err === "object" && err !== null && (err as { code?: string }).code === "23505";

/** Creates an empty draft and, for a release, starts its notes from the Done planner tasks nobody has shipped. */
async function createDraft(userId: number, gameId: number, kind: ReleaseKind, needTasks = false): Promise<number> {
  const game = await one<{ id: number }>("SELECT id FROM games WHERE id = $1", [gameId]);
  if (!game) fail("That game no longer exists.");
  const tasks = kind === "devlog" ? [] : await unreleasedDoneTasks(gameId);
  if (needTasks && tasks.length === 0) fail("There are no finished tasks waiting for a release.");
  // A placeholder URL name; saving replaces it with one from the version or title.
  const placeholder = `draft-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  return transaction(async (c) => {
    const row = await c.query<{ id: number }>(
      `INSERT INTO game_releases (game_id, kind, version, title, slug, body, draft, author_user_id)
       VALUES ($1, $2, NULL, $3, $4, $5, true, $6) RETURNING id`,
      [gameId, kind, kind === "devlog" ? "New devlog" : "New release", placeholder, draftNotes(tasks), userId]
    );
    const newId = row.rows[0].id;
    for (const t of tasks) await c.query("INSERT INTO release_tasks (release_id, task_id) VALUES ($1, $2)", [newId, t.id]);
    return newId;
  });
}

/** Planner board button: draft a release from the Done tasks and open it. */
export async function draftRelease(gameId: number): Promise<ActionState> {
  return run(async () => {
    const me = await actor(PERMISSIONS.RELEASES_PUBLISH);
    const gid = id.parse(gameId);
    const newId = await createDraft(me.id, gid, "release", true);
    await audit(me.id, "release.draft", "release", newId, { gameId: gid });
    redirect(`/dashboard/releases/${newId}`);
  });
}

/** For ActionForm: reads gameId from the form and drafts from the Done tasks. */
export async function draftReleaseForm(_prev: ActionState, fd: FormData) {
  return draftRelease(id.parse(fd.get("gameId")));
}

/** Starts a draft from the Releases list: a release (with any waiting Done tasks) or an empty devlog. */
export async function startEntry(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.RELEASES_PUBLISH);
    const input = z.object({ gameId: id, kind: z.enum(["release", "devlog"]).default("release") }).parse(formObject(fd));
    const newId = await createDraft(me.id, input.gameId, input.kind);
    await audit(me.id, "release.draft", "release", newId, { gameId: input.gameId, kind: input.kind });
    redirect(`/dashboard/releases/${newId}`);
  });
}

async function checkedMedia(ids: number[]): Promise<number[]> {
  const unique = [...new Set(ids)];
  if (unique.length > MAX_IMAGES) fail(`You can add up to ${MAX_IMAGES} images.`);
  if (!unique.length) return [];
  const rows = await query<{ id: number }>("SELECT id FROM media WHERE id = ANY($1) AND bucket = 'media'", [unique]);
  if (rows.length !== unique.length) fail("One of the images is no longer available. Add it again.");
  return unique;
}

async function publish(userId: number, entry: Entry) {
  if (!entry.draft) fail("This entry is already published.");
  if (entry.kind !== "devlog" && !entry.version) fail("Add a version before publishing.");
  await transaction(async (c) => {
    await c.query("UPDATE game_releases SET draft = false, published_at = now() WHERE id = $1", [entry.id]);
    // Only the tasks drafted into this release, and only if they are still Done.
    await c.query(
      `UPDATE tasks SET release_id = $1
       WHERE release_id IS NULL AND status = 'done' AND id IN (SELECT task_id FROM release_tasks WHERE release_id = $1)`,
      [entry.id]
    );
    await c.query("DELETE FROM release_tasks WHERE release_id = $1", [entry.id]);
  });
  await audit(userId, "release.publish", "release", entry.id, { title: entry.title, version: entry.version });
  refreshGame(entry.game_id);
}

export async function saveRelease(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.RELEASES_PUBLISH);
    const input = z
      .object({
        id,
        kind: z.enum(KINDS, { message: "Choose Release, Hotfix or Devlog." }),
        version: z.string().trim().max(30).default(""),
        title: text(120, "Title"),
        body: z.string().max(40000, "The notes are too long.").default(""),
        intent: z.enum(["save", "publish"]).default("save")
      })
      .parse(formObject(fd));
    const media = await checkedMedia(fd.getAll("media").map((v) => id.parse(v)));
    const entry = await loadEntry(input.id);

    // Once live, the URL (version or title) and kind stay put so links keep working.
    const kind = entry.draft ? input.kind : entry.kind;
    let version: string | null = entry.draft ? input.version || null : entry.version;
    if (entry.draft) {
      if (kind !== "devlog" && !version) fail("Add a version, like 0.9.");
      if (version && !parseVersion(version)) fail("Versions are numbers like 0.9 or 2.4.1.");
    }
    if (kind === "devlog" && entry.draft) version = version || null;
    const slug = entry.draft ? entrySlug({ kind, version, title: input.title }) : undefined;

    if (slug) {
      const clash = await one<{ id: number }>("SELECT id FROM game_releases WHERE game_id = $1 AND slug = $2 AND id <> $3", [entry.game_id, slug, entry.id]);
      if (clash) fail(clashMessage(kind, version));
    }

    try {
      await transaction(async (c) => {
        if (slug) {
          await c.query("UPDATE game_releases SET kind = $1, version = $2, title = $3, slug = $4, body = $5 WHERE id = $6", [
            kind,
            version,
            input.title,
            slug,
            input.body,
            entry.id
          ]);
        } else {
          await c.query("UPDATE game_releases SET title = $1, body = $2 WHERE id = $3", [input.title, input.body, entry.id]);
        }
        await c.query("DELETE FROM release_media WHERE release_id = $1", [entry.id]);
        for (const [i, m] of media.entries()) {
          await c.query("INSERT INTO release_media (release_id, media_id, position) VALUES ($1, $2, $3)", [entry.id, m, i]);
        }
      });
    } catch (err) {
      if (isUniqueViolation(err)) fail(clashMessage(kind, version));
      throw err;
    }
    await audit(me.id, "release.update", "release", entry.id, { title: input.title, version });

    if (input.intent === "publish") {
      await publish(me.id, { ...entry, kind, version, title: input.title });
      redirect("/dashboard/releases");
    }
    if (!entry.draft) refreshGame(entry.game_id);
    return entry.draft ? "Draft saved." : "Entry saved.";
  });
}

export async function publishRelease(entryId: number): Promise<ActionState> {
  return run(async () => {
    const me = await actor(PERMISSIONS.RELEASES_PUBLISH);
    await publish(me.id, await loadEntry(id.parse(entryId)));
    return "Published.";
  });
}

export async function deleteRelease(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.RELEASES_PUBLISH);
    const entry = await loadEntry(id.parse(fd.get("id")));
    if (!entry.draft) fail("Only drafts can be deleted. A published entry stays in the game's history.");
    // release_tasks rows go with it (cascade), so its tasks can be drafted again.
    await query("DELETE FROM game_releases WHERE id = $1 AND draft = true", [entry.id]);
    await audit(me.id, "release.delete", "release", entry.id, { title: entry.title });
    refreshGame(entry.game_id);
    redirect("/dashboard/releases");
  });
}
