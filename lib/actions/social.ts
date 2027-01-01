"use server";

import { redirect, unstable_rethrow } from "next/navigation";
import { z, ZodError } from "zod";
import { UserError, fail, run, type ActionState } from "@/lib/action";
import { actor, getCurrentUser, type CurrentUser } from "@/lib/auth";
import { one, query, transaction } from "@/lib/db";
import { audit, notify } from "@/lib/events";
import { deleteUnusedFromDb, postImages } from "@/lib/media/art";
import { PERMISSIONS } from "@/lib/permissions";
import { refreshAll } from "@/lib/refresh";
import {
  commentById,
  commentsFor,
  logActivity,
  postById,
  imageUseFor,
  pruneActivity,
  postFacts,
  postsPage,
  recentActivity,
  refreshPosts,
  type ActivityKind,
  type CommentPage,
  type CommentView,
  type FeedPage,
  type ImageUse,
  type PostCardData
} from "@/lib/social/queries";
import {
  BODY_LIMITS,
  MAX_POST_IMAGES,
  RATE_LIMITS,
  REACTION_KINDS,
  batchCommentNotice,
  batchReactionNotice,
  canEdit,
  canFollow,
  canReport,
  excerpt,
  isReactionKind,
  nextReaction,
  parseCursor,
  rateOk,
  validateBody,
  type FoldedNotice,
  type NoticeChange,
  type ReactionKind
} from "@/lib/social/rules";
import { formObject, id } from "@/lib/validate";

/*
  Followers, posts, reactions, comments and reports (design section 13).

  - Reading is public. Following, posting, reacting, commenting and reporting need a signed-in
    member (`member()`). The users table has no ban or suspension flag yet; when one is added,
    refuse it in member() and every action here follows.
  - Rate limits (10 posts, 60 comments, 20 reports an hour) count the append-only social_log,
    so deleting and posting again still counts. Why a log rather than counting audit_log
    deletions: an audit row says when something was deleted, not when it was made, so counting
    deletions in the last hour would also count deleting an old post, and the creation-time
    check would need the deleted row's created_at copied into the audit details. One indexed
    insert per creation is exact and simpler.
  - Notifications: a new follower; comments and reactions on your post, each folded per post
    per hour with each member counted once; a moderator's removal with its reason. Never yourself.
  - Moderation (posts.moderate): remove a post or comment with a reason, or dismiss its reports.
    A removed post's images are deleted straight away unless something else still shows them
    (identical files share one row: another post or a banner may use the same picture; the
    Reports page and the Remove dialog say where). Author deletes, moderator removals and every
    report action are audited.
  - Caches: additions mark the public caches stale; deletions and removals expire them at once
    (refreshPosts(..., "gone") uses updateTag). See lib/social/queries.ts.
*/

/** A signed-in member who may take part. */
async function member(): Promise<CurrentUser> {
  return actor();
}

async function moderator(): Promise<CurrentUser> {
  return actor(PERMISSIONS.POSTS_MODERATE);
}

export type Result<T> = { ok: true; data: T; message?: string } | { ok: false; error: string };

/** Like run() in lib/action, but hands back data for the client components. */
async function attempt<T>(fn: () => Promise<T>, message?: string): Promise<Result<T>> {
  try {
    return { ok: true, data: await fn(), message };
  } catch (err) {
    unstable_rethrow(err);
    if (err instanceof UserError) return { ok: false, error: err.message };
    if (err instanceof ZodError) return { ok: false, error: err.issues[0]?.message || "Check the form and try again." };
    console.error("Social action failed:", err);
    return { ok: false, error: "Something went wrong on our side. Try again in a moment." };
  }
}

const reasonOf = (raw: unknown, label: string) => {
  const r = validateBody(typeof raw === "string" ? raw : "", BODY_LIMITS.report, label);
  if (!r.ok) fail(r.error);
  return r.body;
};

/** Refuse when this member has already made `limit` of these in the window. */
async function withinLimit(me: CurrentUser, kind: ActivityKind, limit: number, windowMs: number, message: string) {
  // Check-then-log, not atomic: requests landing together may overshoot by one or two. Accepted.
  if (!rateOk(await recentActivity(me.id, kind, windowMs), limit, windowMs, new Date())) fail(message);
}

/**
 * A notice that folds activity on one post (reactions, comments): update the author's unread
 * notice for the post from the last hour, bumping its time, or start a new one. If the update
 * finds nothing (marked read a moment ago), insert instead. Never throws.
 */
async function foldedNotify(
  userId: number,
  key: string,
  type: string,
  change: (existing: FoldedNotice | null) => NoticeChange,
  body: string | null,
  link: string
) {
  try {
    const ex = await one<{ id: number; group_actors: number[]; created_at: Date; read: boolean }>(
      "SELECT id, group_actors, created_at, read FROM notifications WHERE user_id = $1 AND group_key = $2 ORDER BY created_at DESC LIMIT 1",
      [userId, key]
    );
    const existing = ex ? { id: ex.id, actors: ex.group_actors ?? [], createdAt: ex.created_at, read: ex.read } : null;
    const next = change(existing);
    if (next.op === "update") {
      const updated = await query(
        `UPDATE notifications SET title = $1, body = $2, group_count = $3, group_actors = $4::int[], created_at = now()
          WHERE id = $5 AND NOT read RETURNING id`,
        [next.title, body, next.count, next.actors, next.id]
      );
      if (updated.length) return;
    }
    const fresh = next.op === "update" ? change(null) : next;
    await query(
      "INSERT INTO notifications (user_id, type, title, body, link, group_key, group_count, group_actors) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::int[])",
      [userId, type, fresh.title, body, link, key, fresh.count, fresh.actors]
    );
  } catch (err) {
    console.error("Notification write failed:", err);
  }
}

/** A removed or deleted comment's text must not live on in the post author's notice. */
async function scrubCommentNotice(postAuthorId: number, postId: number, commentBody: string) {
  try {
    await query("UPDATE notifications SET body = '(comment removed)' WHERE user_id = $1 AND group_key = $2 AND body = $3", [
      postAuthorId,
      `post-comments:${postId}`,
      excerpt(commentBody)
    ]);
  } catch (err) {
    console.error("Notification scrub failed:", err);
  }
}

// ---- Followers -------------------------------------------------------------------------------

/** "X started following you", once a day per follower (unfollow and follow again doesn't repeat it). Never throws. */
async function followNotice(me: CurrentUser, followeeId: number) {
  try {
    const key = `follow:${me.id}`;
    const recent = await one("SELECT 1 FROM notifications WHERE user_id = $1 AND group_key = $2 AND created_at > now() - interval '1 day'", [
      followeeId,
      key
    ]);
    if (recent) return;
    await query("INSERT INTO notifications (user_id, type, title, link, group_key) VALUES ($1, 'follow.new', $2, $3, $4)", [
      followeeId,
      `${me.displayName} started following you`,
      `/profile/${me.id}`,
      key
    ]);
  } catch (err) {
    console.error("Notification write failed:", err);
  }
}

export async function setFollow(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await member();
    const input = z.object({ userId: id, follow: z.enum(["1", "0"]) }).parse(formObject(fd));
    const why = canFollow(me.id, input.userId);
    if (why) fail(why);
    const them = await one<{ display_name: string }>("SELECT display_name FROM users WHERE id = $1", [input.userId]);
    if (!them) fail("That member no longer exists.");
    if (input.follow === "0") {
      await query("DELETE FROM follows WHERE follower_id = $1 AND followee_id = $2", [me.id, input.userId]);
      refreshAll();
      return `You no longer follow ${them.display_name}.`;
    }
    const added = await query("INSERT INTO follows (follower_id, followee_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING follower_id", [
      me.id,
      input.userId
    ]);
    if (added.length) await followNotice(me, input.userId);
    refreshAll();
    return `You follow ${them.display_name}.`;
  });
}

/** Take someone off your own followers list. */
export async function removeFollower(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await member();
    const input = z.object({ userId: id }).parse(formObject(fd));
    const gone = await query("DELETE FROM follows WHERE follower_id = $1 AND followee_id = $2 RETURNING follower_id", [input.userId, me.id]);
    refreshAll();
    return gone.length ? "Removed from your followers." : "They no longer follow you.";
  });
}

// ---- Posts -----------------------------------------------------------------------------------

function imageIds(o: Record<string, unknown>): number[] {
  const raw = o.images;
  const list = Array.isArray(raw) ? raw : raw === undefined || raw === "" ? [] : [raw];
  const ids = z.array(id).parse(list);
  if (ids.length > MAX_POST_IMAGES) fail(`A post can carry up to ${MAX_POST_IMAGES} images.`);
  return ids;
}

/** The text of a post: may be empty only when the post carries images. */
function postBody(raw: unknown, images: number): string {
  const r = validateBody(typeof raw === "string" ? raw : "", BODY_LIMITS.post, "Your post");
  if (r.ok) return r.body;
  const empty = r.error.endsWith("can't be empty.");
  if (empty && images > 0) return "";
  fail(empty ? "Write something or add an image." : r.error);
}

export async function createPost(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await member();
    const o = formObject(fd);
    const ids = imageIds(o);
    const body = postBody(o.body, ids.length);
    const { limit, windowMs } = RATE_LIMITS.posts;
    await withinLimit(me, "post", limit, windowMs, `You can post ${limit} times an hour. Try again a little later.`);
    await postImages(me.id, ids, null);
    const postId = await transaction(async (c) => {
      const { rows } = await c.query<{ id: number }>("INSERT INTO posts (author_id, body) VALUES ($1, $2) RETURNING id", [me.id, body]);
      for (const [i, mediaId] of ids.entries()) {
        await c.query("INSERT INTO post_media (post_id, media_id, position) VALUES ($1, $2, $3)", [rows[0].id, mediaId, i]);
      }
      await logActivity(c, me.id, "post");
      return rows[0].id;
    });
    await pruneActivity(me.id);
    refreshPosts(postId, me.id, "stale");
    refreshAll();
    return "Posted.";
  });
}

/** The author, within 15 minutes: new text and images (kept, reordered, added or dropped). */
export async function editPost(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await member();
    const o = formObject(fd);
    const postId = id.parse(o.postId);
    const post = await postFacts(postId);
    if (!post) fail("That post no longer exists.");
    if (!canEdit({ authorId: post.author_id, createdAt: post.created_at, removedAt: post.removed_at }, me.id, new Date())) {
      fail(post.author_id === me.id ? "Posts can be edited for 15 minutes after posting." : "You can only edit your own posts.");
    }
    const ids = imageIds(o);
    const body = postBody(o.body, ids.length);
    await postImages(me.id, ids, postId);
    const before = await transaction(async (c) => {
      // Not if a moderator removed it a moment ago.
      const upd = await c.query("UPDATE posts SET body = $1, edited_at = now() WHERE id = $2 AND author_id = $3 AND removed_at IS NULL", [
        body,
        postId,
        me.id
      ]);
      if (!upd.rowCount) fail("That post was removed, so it can't be edited.");
      const { rows } = await c.query<{ media_id: number }>("DELETE FROM post_media WHERE post_id = $1 RETURNING media_id", [postId]);
      for (const [i, mediaId] of ids.entries()) {
        await c.query("INSERT INTO post_media (post_id, media_id, position) VALUES ($1, $2, $3)", [postId, mediaId, i]);
      }
      return rows.map((r) => r.media_id);
    });
    const dropped = before.filter((m) => !ids.includes(m));
    // Ids from post_media ... RETURNING: deleted unless still used elsewhere (a shared picture)
    // or uploaded by another member in the last 23 hours (they may be about to attach it).
    if (dropped.length) await deleteUnusedFromDb(dropped, { author: me.id });
    // Dropped images must stop showing at once; a text edit can refresh lazily.
    refreshPosts(postId, me.id, dropped.length ? "gone" : "stale");
    refreshAll();
    return "Post updated.";
  });
}

/** For a moderator about to remove a post: where else each of its pictures shows. */
export async function imageUse(postId: number): Promise<Result<ImageUse[]>> {
  return attempt(async () => {
    await moderator();
    return (await imageUseFor([id.parse(postId)])).get(id.parse(postId)) ?? [];
  });
}

/** The card for one post as this viewer sees it now (after an edit), or null if it's gone. */
export async function postCard(postId: number): Promise<Result<PostCardData | null>> {
  return attempt(async () => postById(id.parse(postId), await getCurrentUser()));
}

/** Close the open reports on items that are gone, so the queue doesn't keep them. */
async function closeReportsFor(kind: "post" | "comment", ids: number[], status: "removed" | "dismissed", by: number | null) {
  if (!ids.length) return 0;
  const rows = await query(
    `UPDATE reports SET status = $1, handled_by = $2, handled_at = now()
      WHERE status = 'open' AND target_kind = $3 AND target_id = ANY($4::int[]) RETURNING id`,
    [status, by, kind, ids]
  );
  return rows.length;
}

/** The author deletes their post: its images go too (unless used elsewhere, or just uploaded by another member), storage freed. */
export async function deletePost(_prev: ActionState, fd: FormData) {
  const o = formObject(fd);
  const state = await run(async () => {
    const me = await member();
    const postId = id.parse(o.postId);
    const post = await postFacts(postId);
    if (!post) return "Already deleted.";
    if (post.author_id !== me.id) fail("You can only delete your own posts.");
    const commentIds = (await query<{ id: number }>("SELECT id FROM post_comments WHERE post_id = $1", [postId])).map((r) => r.id);
    const media = await transaction(async (c) => {
      // The images' rows first, then the post (its comments and reactions go with it).
      const { rows } = await c.query<{ media_id: number }>("DELETE FROM post_media WHERE post_id = $1 RETURNING media_id", [postId]);
      await c.query("DELETE FROM posts WHERE id = $1", [postId]);
      return rows.map((r) => r.media_id);
    });
    const freed = await deleteUnusedFromDb(media, { author: me.id });
    await closeReportsFor("post", [postId], "dismissed", null);
    await closeReportsFor("comment", commentIds, "dismissed", null);
    await audit(me.id, "post.delete", "post", postId, { excerpt: excerpt(post.body, 120) || null, images: freed });
    refreshPosts(postId, me.id, "gone");
    refreshAll();
    return "Post deleted.";
  });
  // From the post's own page, which no longer exists: go to the author's record.
  if (state?.ok && o.from === "post") {
    const me = await getCurrentUser();
    redirect(me ? `/profile/${me.id}` : "/feed");
  }
  return state;
}

/**
 * A moderator removes a post: the text stays for its author and moderators; its images are
 * deleted now unless something else still shows them (another post or a banner with the same
 * picture). A second removal (two moderators at once) changes nothing and tells nobody again.
 */
export async function removePost(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await moderator();
    const o = formObject(fd);
    const postId = id.parse(o.postId);
    const reason = reasonOf(o.reason, "The reason");
    const post = await postFacts(postId);
    if (!post) fail("That post no longer exists.");
    if (post.removed_at) return "Already removed.";
    const done = await transaction(async (c) => {
      // Only the first removal counts: media_removed is set once, from the images it had then.
      const upd = await c.query(
        `UPDATE posts SET removed_at = now(), removed_by = $1, removed_reason = $2,
                media_removed = EXISTS (SELECT 1 FROM post_media WHERE post_id = $3)
          WHERE id = $3 AND removed_at IS NULL`,
        [me.id, reason, postId]
      );
      if (!upd.rowCount) return null;
      const gone = await c.query<{ media_id: number }>("DELETE FROM post_media WHERE post_id = $1 RETURNING media_id", [postId]);
      const media = gone.rows.map((r) => r.media_id);
      const { rows } = await c.query(
        "UPDATE reports SET status = 'removed', handled_by = $1, handled_at = now() WHERE status = 'open' AND target_kind = 'post' AND target_id = $2 RETURNING id",
        [me.id, postId]
      );
      return { media, resolved: rows.length };
    });
    if (!done) return "Already removed.";
    const { media, resolved } = done;
    // Inappropriate pictures must not stay reachable at /media/<key>: exactly the rows taken off
    // the post, row first, then the object, whoever first uploaded them, unless still used elsewhere.
    const freed = await deleteUnusedFromDb(media, "moderation");
    if (post.author_id !== me.id) {
      await notify(post.author_id, "post.removed", "A moderator removed your post", `Reason: ${reason}`, `/posts/${postId}`);
    }
    await audit(me.id, "post.remove", "post", postId, {
      author: post.author_id,
      reason,
      excerpt: excerpt(post.body, 120) || null,
      images: freed,
      reports: resolved
    });
    refreshPosts(postId, post.author_id, "gone");
    refreshAll();
    return "Post removed. Its author has been told why.";
  });
}

/** The next page of a feed, for "Load more". */
export async function morePosts(scope: "everyone" | "following" | `author:${number}`, cursor: string): Promise<Result<FeedPage>> {
  return attempt(async () => {
    const at = parseCursor(cursor);
    if (!at) fail("That page can't be found. Reload the feed.");
    const me = await getCurrentUser();
    const s =
      scope === "everyone"
        ? ({ kind: "everyone" } as const)
        : scope === "following"
          ? ({ kind: "following" } as const)
          : ({ kind: "author", id: id.parse(scope.slice("author:".length)) } as const);
    return postsPage(s, me, at);
  });
}

// ---- Reactions -------------------------------------------------------------------------------

export type ReactionState = { mine: ReactionKind | null; counts: Record<ReactionKind, number> };

export async function react(postId: number, kind: string): Promise<Result<ReactionState>> {
  return attempt(async () => {
    const me = await member();
    const pid = id.parse(postId);
    if (!isReactionKind(kind)) fail("Pick one of the reactions.");
    const post = await one<{ author_id: number; body: string; removed_at: Date | null }>("SELECT author_id, body, removed_at FROM posts WHERE id = $1", [
      pid
    ]);
    if (!post || post.removed_at) fail("That post is no longer here.");
    const current = (await one<{ kind: ReactionKind }>("SELECT kind FROM post_reactions WHERE post_id = $1 AND user_id = $2", [pid, me.id]))?.kind ?? null;
    const next = nextReaction(current, kind);
    if (next === null) {
      await query("DELETE FROM post_reactions WHERE post_id = $1 AND user_id = $2", [pid, me.id]);
    } else {
      await query(
        `INSERT INTO post_reactions (post_id, user_id, kind) VALUES ($1, $2, $3)
         ON CONFLICT (post_id, user_id) DO UPDATE SET kind = EXCLUDED.kind, created_at = now()`,
        [pid, me.id, next]
      );
    }
    // A new reaction (not a change of kind or a take-back) tells the author, folded per post per
    // hour; a member taking a reaction back and giving it again isn't counted twice.
    if (current === null && next !== null && post.author_id !== me.id) {
      const k = next;
      await foldedNotify(
        post.author_id,
        `post-reactions:${pid}`,
        "post.reactions",
        (ex) => batchReactionNotice(ex, { actorId: me.id, actor: me.displayName, kind: k }, new Date()),
        excerpt(post.body) || "Your post with images",
        `/posts/${pid}`
      );
    }
    refreshPosts(pid, post.author_id, "stale");
    const rows = await query<{ kind: ReactionKind; n: number }>("SELECT kind, COUNT(*)::int AS n FROM post_reactions WHERE post_id = $1 GROUP BY kind", [pid]);
    const counts = Object.fromEntries(REACTION_KINDS.map((k) => [k, rows.find((r) => r.kind === k)?.n ?? 0])) as Record<ReactionKind, number>;
    return { mine: next, counts };
  });
}

// ---- Comments --------------------------------------------------------------------------------

/** A post's comments: the newest page, or the page before `before` ("Show older comments"). */
export async function loadComments(postId: number, before?: string): Promise<Result<CommentPage>> {
  return attempt(async () => {
    const me = await getCurrentUser();
    const pid = id.parse(postId);
    const at = before ? parseCursor(before) : null;
    if (before && !at) fail("Those comments can't be found. Reload the page.");
    if (!(await postById(pid, me))) fail("That post is no longer here.");
    return commentsFor(pid, me, at);
  });
}

export async function addComment(postId: number, text: string): Promise<Result<CommentView>> {
  return attempt(async () => {
    const me = await member();
    const pid = id.parse(postId);
    const r = validateBody(text, BODY_LIMITS.comment, "Your comment");
    if (!r.ok) fail(r.error);
    const post = await one<{ author_id: number; body: string; removed_at: Date | null }>("SELECT author_id, body, removed_at FROM posts WHERE id = $1", [
      pid
    ]);
    if (!post || post.removed_at) fail("That post is no longer here.");
    const { limit, windowMs } = RATE_LIMITS.comments;
    await withinLimit(me, "comment", limit, windowMs, `You can comment ${limit} times an hour. Try again a little later.`);
    const row = await transaction(async (c) => {
      const { rows } = await c.query<{ id: number }>("INSERT INTO post_comments (post_id, author_id, body) VALUES ($1, $2, $3) RETURNING id", [
        pid,
        me.id,
        r.body
      ]);
      await logActivity(c, me.id, "comment");
      return rows[0];
    });
    await pruneActivity(me.id);
    if (post.author_id !== me.id) {
      // Folded per post per hour; the newest comment is the snippet.
      await foldedNotify(
        post.author_id,
        `post-comments:${pid}`,
        "post.comment",
        (ex) => batchCommentNotice(ex, { actorId: me.id, actor: me.displayName }, new Date()),
        excerpt(r.body),
        `/posts/${pid}`
      );
    }
    refreshPosts(pid, post.author_id, "stale");
    return (await commentById(row!.id, me))!;
  }, "Comment posted.");
}

/** The comment's author deletes it. */
export async function deleteComment(commentId: number): Promise<Result<null>> {
  return attempt(async () => {
    const me = await member();
    const cid = id.parse(commentId);
    const c = await one<{ author_id: number; post_id: number; body: string; post_author: number }>(
      "SELECT c.author_id, c.post_id, c.body, p.author_id AS post_author FROM post_comments c JOIN posts p ON p.id = c.post_id WHERE c.id = $1",
      [cid]
    );
    if (!c) return null;
    if (c.author_id !== me.id) fail("You can only delete your own comments.");
    await query("DELETE FROM post_comments WHERE id = $1", [cid]);
    await closeReportsFor("comment", [cid], "dismissed", null);
    await scrubCommentNotice(c.post_author, c.post_id, c.body);
    await audit(me.id, "comment.delete", "comment", cid, { post: c.post_id, excerpt: excerpt(c.body, 120) });
    refreshPosts(c.post_id, c.post_author, "gone");
    refreshAll();
    return null;
  }, "Comment deleted.");
}

async function removeCommentAs(me: CurrentUser, commentId: number, reasonRaw: unknown): Promise<string> {
  const reason = reasonOf(reasonRaw, "The reason");
  const c = await one<{ author_id: number; post_id: number; body: string; removed_at: Date | null; post_author: number }>(
    `SELECT c.author_id, c.post_id, c.body, c.removed_at, p.author_id AS post_author
       FROM post_comments c JOIN posts p ON p.id = c.post_id WHERE c.id = $1`,
    [commentId]
  );
  if (!c) fail("That comment no longer exists.");
  if (c.removed_at) return "Already removed.";
  await query("UPDATE post_comments SET removed_at = now(), removed_by = $1, removed_reason = $2 WHERE id = $3", [me.id, reason, commentId]);
  const resolved = await closeReportsFor("comment", [commentId], "removed", me.id);
  await scrubCommentNotice(c.post_author, c.post_id, c.body);
  if (c.author_id !== me.id) {
    await notify(c.author_id, "comment.removed", "A moderator removed your comment", `Reason: ${reason}`, `/posts/${c.post_id}`);
  }
  await audit(me.id, "comment.remove", "comment", commentId, { post: c.post_id, author: c.author_id, reason, excerpt: excerpt(c.body, 120), reports: resolved });
  // Gone from the public cache at once, and the Reports page and lists re-render.
  refreshPosts(c.post_id, c.post_author, "gone");
  refreshAll();
  return "Comment removed. Its author has been told why.";
}

/** A moderator removes a comment, with a reason. Returns the comment as the moderator now sees it. */
export async function removeComment(commentId: number, reason: string): Promise<Result<CommentView | null>> {
  return attempt(async () => {
    const me = await moderator();
    const cid = id.parse(commentId);
    await removeCommentAs(me, cid, reason);
    return commentById(cid, me);
  }, "Comment removed. Its author has been told why.");
}

// ---- Reports ---------------------------------------------------------------------------------

export async function report(kind: "post" | "comment", targetId: number, reasonRaw: string): Promise<Result<null>> {
  return attempt(async () => {
    const me = await member();
    const k = z.enum(["post", "comment"]).parse(kind);
    const tid = id.parse(targetId);
    const reason = reasonOf(reasonRaw, "The reason");
    // A comment on a removed post counts as removed too: nobody but its author and moderators sees it.
    const target = await one<{ author_id: number; removed_at: Date | null }>(
      k === "post"
        ? "SELECT author_id, removed_at FROM posts WHERE id = $1"
        : `SELECT c.author_id, COALESCE(c.removed_at, p.removed_at) AS removed_at
             FROM post_comments c JOIN posts p ON p.id = c.post_id WHERE c.id = $1`,
      [tid]
    );
    if (!target) fail("That is no longer here.");
    const why = canReport(me.id, { authorId: target.author_id, removedAt: target.removed_at });
    if (why) fail(why);
    const { limit, windowMs } = RATE_LIMITS.reports;
    await withinLimit(me, "report", limit, windowMs, `You can send ${limit} reports an hour. Try again a little later.`);
    const row = await transaction(async (c) => {
      const { rows } = await c.query<{ id: number }>(
        `INSERT INTO reports (target_kind, target_id, reporter_id, reason) VALUES ($1, $2, $3, $4)
         ON CONFLICT (reporter_id, target_kind, target_id) WHERE status = 'open' DO NOTHING RETURNING id`,
        [k, tid, me.id, reason]
      );
      // Only a report actually filed counts toward the limit.
      if (rows[0]) await logActivity(c, me.id, "report");
      return rows[0] ?? null;
    });
    if (!row) fail("You've already reported this. A moderator will look at it.");
    await pruneActivity(me.id);
    await audit(me.id, "report.create", k, tid, { reason, report: row.id });
    return null;
  }, "Reported. A moderator will look at it.");
}

/** From the Reports page: remove the reported item with a reason, resolving all its open reports. */
export async function resolveRemove(_prev: ActionState, fd: FormData) {
  const o = formObject(fd);
  const kind = o.kind === "comment" ? "comment" : "post";
  if (kind === "post") return removePost(_prev, fd);
  return run(async () => {
    const me = await moderator();
    return removeCommentAs(me, id.parse(o.targetId), o.reason);
  });
}

/** From the Reports page: nothing to remove. All open reports on the item are dismissed. */
export async function dismissReports(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await moderator();
    const o = formObject(fd);
    const kind = z.enum(["post", "comment"]).parse(o.kind);
    const targetId = id.parse(o.targetId);
    const n = await closeReportsFor(kind, [targetId], "dismissed", me.id);
    if (!n) return "Nothing open on that any more.";
    await audit(me.id, "report.dismiss", kind, targetId, { reports: n });
    refreshAll();
    return n === 1 ? "Report dismissed." : `${n} reports dismissed.`;
  });
}
