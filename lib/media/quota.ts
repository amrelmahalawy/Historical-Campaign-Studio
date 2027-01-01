/*
  Upload limits for members without console access (design section 13: their profile banner and
  up to 4 images a post). Counted from the database, so they hold across server instances. Pure.

  - The daily count reads upload_log, which is append-only: deleting a post or a picture doesn't
    give an upload back. Identical re-uploads (which return the stored row) count too.
  - The stored total reads the live media rows: freeing storage is fair.
*/

const HOUR = 60 * 60_000;

/** Uploads a member may make in any 24 hours. */
export const MEMBER_UPLOADS_PER_DAY = 20;
export const UPLOAD_WINDOW_MS = 24 * HOUR;
/** All of a member's stored uploads together. Unused ones are cleared after two days. */
export const MEMBER_UPLOAD_BYTES = 100 * 1024 * 1024;
/** upload_log rows older than this are pruned as members upload. */
export const UPLOAD_LOG_KEEP_MS = 7 * 24 * HOUR;

/**
 * An upload may be attached to a post while it is younger than ATTACH_WITHIN_MS; the sweep only
 * deletes unused uploads older than SWEEP_AFTER_MS. The gap between them means a picture checked
 * as attachable can't be swept before the post that uses it is saved.
 */
export const ATTACH_WITHIN_MS = 23 * HOUR;
export const SWEEP_AFTER_MS = 48 * HOUR;

/**
 * Whether a member may use a stored picture as their own: they are its first uploader, or they
 * uploaded the same bytes within `windowMs` (identical files share one row and keep their first
 * uploader, so the row may name someone else). Uploading the bytes is proof enough. postImages
 * and publicPicture apply this in SQL (art.ts heldSql) with ATTACH_WITHIN_MS.
 */
export function holdsUpload(
  ownerId: number | null,
  actorId: number,
  myLoggedAt: (Date | string)[],
  now: Date,
  windowMs: number
): boolean {
  return ownerId === actorId || uploadsInWindow(myLoggedAt, now, windowMs) > 0;
}

/**
 * Whether a picture counts as uploaded within `windowMs`: its row is that new, or someone
 * uploaded it again in that time (an identical re-upload returns the old row, and its
 * upload_log entry carries that row's id). postImages (ATTACH_WITHIN_MS) and the sweep
 * (SWEEP_AFTER_MS, counting anyone's re-upload) apply this same rule in SQL.
 */
export function uploadedWithin(createdAt: Date | string, loggedAt: (Date | string)[], now: Date, windowMs: number): boolean {
  const since = now.getTime() - windowMs;
  return [createdAt, ...loggedAt].some((t) => new Date(t).getTime() > since);
}

export type UploadUsage = { recent: number; bytes: number };
export type Refusal = { status: 413 | 429; error: string };

/** How many of the logged upload times fall inside the last `windowMs` (24 hours by default). */
export function uploadsInWindow(times: (Date | string)[], now: Date, windowMs = UPLOAD_WINDOW_MS): number {
  const since = now.getTime() - windowMs;
  return times.filter((t) => new Date(t).getTime() > since).length;
}

/**
 * Why this upload is refused, or null when it may go ahead. Without a size, only the count is
 * checked (before the body is read); with one, the stored total as well.
 */
export function memberUploadRefusal(usage: UploadUsage, size?: number): Refusal | null {
  if (usage.recent >= MEMBER_UPLOADS_PER_DAY) {
    return {
      status: 429,
      error: `You can upload ${MEMBER_UPLOADS_PER_DAY} images a day, and you've reached that. Try again tomorrow.`
    };
  }
  if (size !== undefined && usage.bytes + size > MEMBER_UPLOAD_BYTES) {
    return {
      status: 413,
      error: `That would take your stored images past ${MEMBER_UPLOAD_BYTES / 1024 / 1024} MB. Pictures you don't use are cleared after two days; try a smaller image or try again later.`
    };
  }
  return null;
}
