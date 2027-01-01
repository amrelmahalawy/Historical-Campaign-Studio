import "server-only";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { after } from "next/server";
import { fail } from "@/lib/action";
import { one, query } from "@/lib/db";
import { imageAllowed } from "@/lib/medals/rules";
import { ATTACH_WITHIN_MS, SWEEP_AFTER_MS, UPLOAD_LOG_KEEP_MS, UPLOAD_WINDOW_MS, uploadsInWindow, type UploadUsage } from "./quota";
import { s3 } from "./store";

/**
 * A public picture someone may attach to a profile banner or a rank insignia.
 *
 * - Banner (`ownOnly`): only a picture the member uploaded themselves, or the banner already in
 *   place. Nobody can put someone else's upload on their profile. Identical files share one row
 *   and keep their first uploader, so a member who uploaded the same bytes within the last
 *   23 hours (upload_log) holds it too: uploading the bytes is proof enough.
 * - Insignia: also one already shown publicly as medal art, a banner or an insignia (identical
 *   files share a row and keep their first uploader). The same rule as medal pictures (§12).
 *
 * Anything else, such as a draft release's screenshot, is refused.
 */
export async function publicPicture(
  actorId: number,
  mediaId: number | null,
  currentId: number | null,
  what: string,
  { ownOnly = false }: { ownOnly?: boolean } = {}
): Promise<number | null> {
  if (mediaId === null) return null;
  const row = await one<{ id: number; bucket: string; owner_user_id: number | null; shown: boolean; held: boolean }>(
    `SELECT m.id, m.bucket, m.owner_user_id,
            (EXISTS (SELECT 1 FROM medals WHERE ribbon_media_id = m.id OR image_media_id = m.id)
             OR EXISTS (SELECT 1 FROM users WHERE banner_media_id = m.id)
             OR EXISTS (SELECT 1 FROM faction_ranks WHERE insignia_media_id = m.id)) AS shown,
            ${heldSql("$2", "$3")} AS held
       FROM media m WHERE m.id = $1`,
    [mediaId, actorId, ATTACH_WITHIN_MS]
  );
  if (!row) fail(`That ${what} is no longer available. Add it again.`);
  // A picture they uploaded the same bytes of recently counts as their own (heldSql).
  const ownerUserId = row.held && row.bucket === "media" ? actorId : row.owner_user_id;
  const media = { id: row.id, bucket: row.bucket, ownerUserId, medalArt: !ownOnly && row.shown };
  if (!imageAllowed(media, actorId, currentId)) {
    fail(
      ownOnly
        ? `That ${what} was uploaded by someone else. Pick a different picture.`
        : `That ${what} can't be used here. Upload the picture again from this form.`
    );
  }
  return row.id;
}

// ---- Member uploads: limits and clean-up ----------------------------------------------

/** SQL true when media row `m` is used anywhere but a post. */
const USED_OUTSIDE_POSTS = `(
  EXISTS (SELECT 1 FROM users u WHERE u.banner_media_id = m.id)
  OR EXISTS (SELECT 1 FROM faction_ranks r WHERE r.insignia_media_id = m.id)
  OR EXISTS (SELECT 1 FROM medals md WHERE md.ribbon_media_id = m.id OR md.image_media_id = m.id)
  OR EXISTS (SELECT 1 FROM games g WHERE g.banner_media_id = m.id)
  OR EXISTS (SELECT 1 FROM release_media rm WHERE rm.media_id = m.id)
  OR EXISTS (SELECT 1 FROM task_media tm WHERE tm.media_id = m.id)
)`;

/**
 * SQL true when media row `m` is used anywhere: as a banner, insignia, medal art, game art,
 * attachment or a post's image (Task 6e), so the sweep never takes an attached picture.
 */
const IN_USE = `(${USED_OUTSIDE_POSTS} OR EXISTS (SELECT 1 FROM post_media pm WHERE pm.media_id = m.id))`;

/**
 * SQL true when some written text links media row `m` (a Markdown image or link to /media/<key>:
 * announcements, forum posts, release notes, rules pages and so on). Clean-up leaves these alone;
 * a moderator's delete doesn't ask.
 */
const LINKED_IN_TEXT = `EXISTS (SELECT 1 FROM (
    SELECT body AS t FROM announcements UNION ALL SELECT body FROM forum_posts UNION ALL SELECT body FROM posts
    UNION ALL SELECT body FROM post_comments UNION ALL SELECT body FROM game_releases UNION ALL SELECT body FROM tasks
    UNION ALL SELECT body FROM task_comments UNION ALL SELECT description FROM games UNION ALL SELECT description FROM org_units
    UNION ALL SELECT description FROM medals UNION ALL SELECT description FROM application_forms
    UNION ALL SELECT bio FROM users UNION ALL SELECT value FROM site_settings
  ) written WHERE strpos(written.t, m.key) > 0)`;

/** SQL true when `user` (null: anyone) logged an upload of media row `m` within `ms` milliseconds. */
const loggedWithinSql = (user: string | null, ms: string) =>
  `EXISTS (SELECT 1 FROM upload_log ul WHERE ul.media_id = m.id${user ? ` AND ul.user_id = ${user}` : ""}
             AND ul.created_at > now() - (${ms}::bigint * interval '1 millisecond'))`;

/**
 * SQL true when media row `m` was uploaded within the window `ms` (milliseconds): the row is that
 * new, or `user` (null: anyone) uploaded the same picture again in that time (upload_log.media_id).
 * The same rule as uploadedWithin in ./quota.
 */
const uploadedWithinSql = (user: string | null, ms: string) =>
  `(m.created_at > now() - (${ms}::bigint * interval '1 millisecond') OR ${loggedWithinSql(user, ms)})`;

/**
 * SQL true when member `actor` may use media row `m` as their own: they are its first uploader,
 * or they uploaded the same bytes within `ms` (identical files share one row, which keeps its
 * first uploader). Uploading the bytes is proof enough. The same rule as holdsUpload in ./quota.
 */
const heldSql = (actor: string, ms: string) => `(m.owner_user_id = ${actor} OR ${loggedWithinSql(actor, ms)})`;

/**
 * A member's uploads in the last 24 hours, from the append-only upload_log (deleting a picture
 * doesn't give the upload back), and the bytes of everything they have stored now (live media
 * rows: freeing storage is fair).
 */
export async function uploadUsage(ownerId: number): Promise<UploadUsage> {
  const [log, stored] = await Promise.all([
    query<{ created_at: Date }>(
      "SELECT created_at FROM upload_log WHERE user_id = $1 AND created_at > now() - ($2::bigint * interval '1 millisecond') ORDER BY created_at DESC LIMIT 500",
      [ownerId, UPLOAD_WINDOW_MS]
    ),
    one<{ bytes: number }>("SELECT COALESCE(SUM(bytes), 0)::float8 AS bytes FROM media WHERE owner_user_id = $1", [ownerId])
  ]);
  return { recent: uploadsInWindow(log.map((r) => r.created_at), new Date()), bytes: stored?.bytes ?? 0 };
}

/**
 * Log a member's successful upload with the media row it returned (an identical re-upload
 * returns the stored row: logging its id makes that row recent again, see uploadedWithin), and
 * prune their log rows older than a week. Never throws: the upload already happened.
 */
export async function recordUpload(userId: number, bytes: number, mediaId: number): Promise<void> {
  try {
    await query("INSERT INTO upload_log (user_id, bytes, media_id) VALUES ($1, $2, $3)", [userId, Math.max(0, Math.round(bytes)), mediaId]);
    await query("DELETE FROM upload_log WHERE user_id = $1 AND created_at < now() - ($2::bigint * interval '1 millisecond')", [userId, UPLOAD_LOG_KEEP_MS]);
  } catch (e) {
    console.error("Upload log write failed for user", userId, (e as Error)?.message);
  }
}

/**
 * Deletes rows (and then their stored objects) in the public bucket, as long as nothing uses
 * them. The "unused" check is repeated in the DELETE itself, so a picture put to use a moment
 * earlier is kept. An object whose delete fails is logged and left; its row is already gone.
 */
async function deleteUnused(where: string, params: (number | number[] | null)[]): Promise<number> {
  const gone = await query<{ key: string }>(
    `DELETE FROM media m WHERE m.bucket = 'media' AND ${where} AND NOT ${IN_USE} RETURNING m.key`,
    params
  );
  for (const { key } of gone) {
    try {
      await s3().send(new DeleteObjectCommand({ Bucket: "media", Key: key }));
    } catch (e) {
      console.error("Could not delete a stored image", (e as Error)?.name);
    }
  }
  return gone.length;
}

/**
 * The best-effort clean-up after a member's upload: up to `batch` of their own public uploads
 * not uploaded (or uploaded again, by them or anyone holding the same bytes) in the last two
 * days (SWEEP_AFTER_MS) that nothing uses (abandoned banner tries, images never posted). Posts
 * only take uploads younger than 23 hours (ATTACH_WITHIN_MS), so the sweep can't race a post
 * being saved. `keepId` is the picture just uploaded: an identical re-upload returns
 * the old row, which must survive.
 */
export async function sweepUnusedUploads(ownerId: number, keepId: number | null, batch = 5): Promise<number> {
  return deleteUnused(
    `m.id IN (SELECT m.id FROM media m
               WHERE m.owner_user_id = $1 AND m.bucket = 'media' AND NOT ${uploadedWithinSql(null, "$4")}
                 AND m.id IS DISTINCT FROM $2::int AND NOT ${IN_USE} AND NOT ${LINKED_IN_TEXT}
               ORDER BY m.created_at LIMIT $3::int)`,
    [ownerId, keepId, batch, SWEEP_AFTER_MS]
  );
}

/**
 * The nightly clean-up (app/api/cron/media): the same rule for everyone's public uploads, oldest
 * first, so pictures whose uploader never comes back don't fill the storage. Private task
 * screenshots are not touched.
 */
export async function sweepAllUnusedUploads(batch = 200): Promise<number> {
  return deleteUnused(
    `m.id IN (SELECT m.id FROM media m
               WHERE m.bucket = 'media' AND NOT ${uploadedWithinSql(null, "$2")}
                 AND NOT ${IN_USE} AND NOT ${LINKED_IN_TEXT}
               ORDER BY m.created_at LIMIT $1::int)`,
    [batch, SWEEP_AFTER_MS]
  );
}

/** Run the sweep after the response is sent (straight away outside a request). Never throws. */
export function sweepLater(ownerId: number, keepId: number | null): void {
  const work = () =>
    sweepUnusedUploads(ownerId, keepId).catch((e) => console.error("Upload clean-up failed for user", ownerId, (e as Error)?.message));
  try {
    after(work);
  } catch {
    void work();
  }
}

/*
  Deleting pictures that nothing uses any more.

  - deleteUnusedFromDb: ids read from the database by the action itself (post_media ...
    RETURNING when a post is deleted, removed or loses images in an edit; users.banner_media_id
    when staff clear a banner). Not owner-scoped: identical files share one row and keep their
    first uploader, so a picture moderated off B's post may be A's row, and it must still stop
    being served. The IN_USE recheck in the DELETE keeps anything still shown elsewhere.
    Two modes:
      "moderation" (removePost, Clear banner): delete whenever unused, even if someone uploaded
        it a moment ago: a moderated picture must stop being served.
      { author } (deletePost, editPost dropping images): also keep a row another member (not
        the acting author) uploaded within ATTACH_WITHIN_MS, as they may be about to attach it.
        The author's own recent uploads don't keep it: a wrong picture posted and deleted at
        once is gone at once. The member sweep takes it after
        SWEEP_AFTER_MS. (The sweep is per member, so such a row can outlive that if its owner
        never uploads again; the nightly sweepAllUnusedUploads covers it.)
  - Never pass ids a request supplied to deleteUnusedFromDb. An id from a form or an action's
    arguments must be checked against the caller's own uploads (owner_user_id = them), as
    sweepUnusedUploads is. No such path deletes media today.
*/

/**
 * Delete these pictures now, row then stored object, unless something still uses them (and, for
 * an author's own delete, unless another member uploaded them recently). The ids must come from
 * the database (see above), never from a request. Returns how many were deleted.
 */
export async function deleteUnusedFromDb(mediaIds: number[], mode: "moderation" | { author: number }): Promise<number> {
  if (!mediaIds.length) return 0;
  if (mode === "moderation") return deleteUnused("m.id = ANY($1::int[])", [mediaIds]);
  return deleteUnused(
    `m.id = ANY($1::int[])
     AND NOT EXISTS (SELECT 1 FROM upload_log ul WHERE ul.media_id = m.id AND ul.user_id <> $2::int
                       AND ul.created_at > now() - ($3::bigint * interval '1 millisecond'))`,
    [mediaIds, mode.author, ATTACH_WITHIN_MS]
  );
}

/**
 * The images a member may attach to a post, in order, or a failure shown to them. Each must be a
 * public picture they uploaded (first, or the same bytes again: identical files share one row)
 * within the last 23 hours, well before the sweep, at 48 hours, could take it, unless it is
 * already on this same post. A shared picture may be on several posts or also be a banner: every
 * delete path rechecks "in use" first. Never a picture they didn't upload, whatever id is sent.
 */
/** SQL true when media row `m` is already on post `$3` (the member's own post, being edited). */
const ON_THIS_POST = "EXISTS (SELECT 1 FROM post_media pm WHERE pm.media_id = m.id AND pm.post_id = $3::int)";

export async function postImages(actorId: number, mediaIds: number[], postId: number | null): Promise<number[]> {
  if (!mediaIds.length) return [];
  if (new Set(mediaIds).size !== mediaIds.length) fail("The same image is attached twice. Remove one.");
  const rows = await query<{ id: number; ok: boolean; own: boolean }>(
    `SELECT m.id,
            (${heldSql("$2", "$4")} OR ${ON_THIS_POST}) AS own,
            (m.bucket = 'media' AND (${uploadedWithinSql("$2", "$4")} OR ${ON_THIS_POST})) AS ok
       FROM media m WHERE m.id = ANY($1::int[])`,
    [mediaIds, actorId, postId, ATTACH_WITHIN_MS]
  );
  const byId = new Map(rows.map((r) => [r.id, r]));
  for (const mediaId of mediaIds) {
    const r = byId.get(mediaId);
    if (!r) fail("One of the images is no longer available. Remove it and add it again.");
    if (!r.own) fail("One of the images was uploaded by someone else, not by you. Remove it, or upload it again yourself.");
    if (!r.ok) fail("One of the images was uploaded too long ago to attach. Remove it and upload it again.");
  }
  return mediaIds;
}
