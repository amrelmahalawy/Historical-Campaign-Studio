import "server-only";
import { revalidateTag, unstable_cache, updateTag } from "next/cache";
import { formatDate } from "@/components/ui";
import { can, type CurrentUser } from "@/lib/auth";
import { one, query } from "@/lib/db";
import type { PoolClient } from "pg";
import { PERMISSIONS } from "@/lib/permissions";
import {
  COMMENT_PAGE_SIZE,
  PAGE_SIZE,
  PEOPLE_PAGE_SIZE,
  REACTION_KINDS,
  canEdit,
  canReport,
  canSee,
  serializeCursor,
  type Cursor,
  type ReactionKind,
  type Viewer
} from "./rules";

/*
  Reads for followers, posts, comments and reports (design section 13). Reading is public.

  Caching: what a signed-out visitor sees is the same for everyone, so the first page of each
  public list, a single post and a post's first page of comments are cached with unstable_cache
  and tagged "posts", "user-posts:<author>" and "post:<id>". Deeper pages are read fresh.
  Anything that depends on the viewer (a moderator or author seeing removed items, my reaction,
  the Following feed) is read fresh and never cached.

  Which invalidation to use (every caller is a Server Action):
  - Something new or changed in a harmless way (a post, a comment, a reaction, an edit that
    keeps its images): refreshPosts(..., "stale") -> revalidateTag(tag, "max"). The next
    visitor may get the old copy once while it refreshes; that is fine for additions.
  - Something that must stop showing (a post or comment deleted or removed, images dropped by
    an edit): refreshPosts(..., "gone") -> updateTag(tag), which expires the entry at once, so
    no visitor is ever served the removed item from the cache. Stale-while-revalidate ("max")
    would serve it once more, so it is never used for removals.
*/

export type PostImage = { id: number; key: string; width: number; height: number };

/** A post as anyone may see it. Dates are ISO strings so the shape survives the JSON cache. */
export type PostView = {
  id: number;
  authorId: number;
  authorName: string;
  authorAvatar: string | null;
  body: string;
  createdAt: string;
  editedAt: string | null;
  removedAt: string | null;
  removedReason: string | null;
  mediaRemoved: boolean;
  images: PostImage[];
  reactions: Record<ReactionKind, number>;
  comments: number;
  /** Where the next page starts when this is the last post on a page. */
  cursor: string;
};

/** A post with what this viewer may do to it, ready for the client card. */
export type PostCardData = PostView & {
  when: string;
  mine: ReactionKind | null;
  canEdit: boolean;
  canDelete: boolean;
  canModerate: boolean;
  canReport: boolean;
  reported: boolean;
};

export type CommentView = {
  id: number;
  postId: number;
  authorId: number;
  authorName: string;
  authorAvatar: string | null;
  body: string;
  createdAt: string;
  when: string;
  removedAt: string | null;
  removedReason: string | null;
  canDelete: boolean;
  canModerate: boolean;
  canReport: boolean;
  reported: boolean;
};

export type FeedScope = { kind: "everyone" } | { kind: "author"; id: number } | { kind: "following" };

export type FeedPage = { posts: PostCardData[]; next: string | null };

export function isModerator(me: CurrentUser | null): boolean {
  return can(me, PERMISSIONS.POSTS_MODERATE);
}

export function viewerOf(me: CurrentUser | null): Viewer {
  return me ? { id: me.id, moderator: isModerator(me) } : null;
}

/**
 * After a write to posts, comments or reactions. "stale" for additions (stale-while-revalidate);
 * "gone" for deletions and removals, which expires the cached copies at once. See the note above.
 */
export function refreshPosts(postId: number | null, authorId: number | null, mode: "stale" | "gone") {
  const tags = ["posts", ...(postId !== null ? [`post:${postId}`] : []), ...(authorId !== null ? [`user-posts:${authorId}`] : [])];
  for (const tag of tags) {
    if (mode === "gone") updateTag(tag);
    else revalidateTag(tag, "max");
  }
}

// ---- Posts -----------------------------------------------------------------------------------

type PostRow = {
  id: number;
  author_id: number;
  author_name: string;
  author_avatar: string | null;
  body: string;
  created_at: Date | string;
  created_key: string;
  edited_at: Date | string | null;
  removed_at: Date | string | null;
  removed_reason: string | null;
  media_removed: boolean;
  images: PostImage[];
  reactions: Partial<Record<string, number>>;
  comments: number;
};

const iso = (d: Date | string | null) => (d === null ? null : new Date(d).toISOString());

function toPost(r: PostRow): PostView {
  const reactions = Object.fromEntries(REACTION_KINDS.map((k) => [k, Number(r.reactions?.[k] ?? 0)])) as Record<ReactionKind, number>;
  return {
    id: r.id,
    authorId: r.author_id,
    authorName: r.author_name,
    authorAvatar: r.author_avatar,
    body: r.body,
    createdAt: iso(r.created_at)!,
    editedAt: iso(r.edited_at),
    removedAt: iso(r.removed_at),
    removedReason: r.removed_reason,
    mediaRemoved: r.media_removed,
    images: r.images ?? [],
    reactions,
    comments: r.comments,
    cursor: serializeCursor({ createdAt: r.created_key, id: r.id })
  };
}

// The visible-comment count leaves removed comments out for everyone (the post card's count).
const POST_SELECT = `SELECT p.id, p.author_id, u.display_name AS author_name, u.avatar_url AS author_avatar, p.body,
    p.created_at, to_char(p.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS created_key,
    p.edited_at, p.removed_at, p.removed_reason, p.media_removed,
    COALESCE((SELECT json_agg(json_build_object('id', m.id, 'key', m.key, 'width', m.width, 'height', m.height) ORDER BY pm.position)
              FROM post_media pm JOIN media m ON m.id = pm.media_id AND m.bucket = 'media' WHERE pm.post_id = p.id), '[]'::json) AS images,
    COALESCE((SELECT json_object_agg(kind, n) FROM (SELECT kind, COUNT(*)::int AS n FROM post_reactions WHERE post_id = p.id GROUP BY kind) k), '{}'::json) AS reactions,
    (SELECT COUNT(*)::int FROM post_comments c WHERE c.post_id = p.id AND c.removed_at IS NULL) AS comments
  FROM posts p JOIN users u ON u.id = p.author_id`;

/**
 * One page of posts, newest first, keyset-paged on (created_at, id). `viewer` decides whether
 * removed posts show (their author and moderators only); null reads what the public sees.
 */
async function readPage(scope: FeedScope, viewer: Viewer, cursor: Cursor | null): Promise<{ posts: PostView[]; next: string | null }> {
  const params: (string | number | boolean | null)[] = [];
  const add = (v: string | number | boolean | null) => {
    params.push(v);
    return `$${params.length}`;
  };
  const where: string[] = [];
  if (viewer?.moderator) {
    // Moderators see every post.
  } else if (viewer) {
    where.push(`(p.removed_at IS NULL OR p.author_id = ${add(viewer.id)})`);
  } else {
    where.push("p.removed_at IS NULL");
  }
  if (scope.kind === "author") where.push(`p.author_id = ${add(scope.id)}`);
  if (scope.kind === "following") {
    if (!viewer) return { posts: [], next: null };
    const me = add(viewer.id);
    // People I follow, and me.
    where.push(`(p.author_id = ${me} OR p.author_id IN (SELECT followee_id FROM follows WHERE follower_id = ${me}))`);
  }
  if (cursor) where.push(`(p.created_at, p.id) < (${add(cursor.createdAt)}::timestamptz, ${add(cursor.id)}::int)`);
  const rows = await query<PostRow>(
    `${POST_SELECT} ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY p.created_at DESC, p.id DESC LIMIT ${PAGE_SIZE + 1}`,
    params
  );
  const posts = rows.slice(0, PAGE_SIZE).map(toPost);
  return { posts, next: rows.length > PAGE_SIZE ? posts.at(-1)!.cursor : null };
}

/** The public's first page (signed out), cached until a write invalidates it. */
function publicFirstPage(scope: Exclude<FeedScope, { kind: "following" }>) {
  const key = scope.kind === "author" ? `author:${scope.id}` : "everyone";
  const tags = scope.kind === "author" ? ["posts", `user-posts:${scope.id}`] : ["posts"];
  return unstable_cache(() => readPage(scope, null, null), ["social:page", key, "first"], { tags })();
}

/**
 * A page of posts for this viewer. Signed out, first page: the cached public page. Deeper
 * pages, and anyone signed in, read fresh (so the author's and moderators' removed posts show
 * to them, with their reactions).
 */
export async function postsPage(scope: FeedScope, me: CurrentUser | null, cursor: Cursor | null): Promise<FeedPage> {
  const viewer = viewerOf(me);
  const page =
    viewer === null && cursor === null && scope.kind !== "following" ? await publicFirstPage(scope) : await readPage(scope, viewer, cursor);
  return { posts: await decorate(page.posts, me), next: page.next };
}

/** One post, if this viewer may see it. */
export async function postById(postId: number, me: CurrentUser | null): Promise<PostCardData | null> {
  const viewer = viewerOf(me);
  const read = async () => {
    const r = await one<PostRow>(`${POST_SELECT} WHERE p.id = $1`, [postId]);
    return r ? toPost(r) : null;
  };
  const post = viewer === null ? await unstable_cache(read, ["social:post", String(postId)], { tags: ["posts", `post:${postId}`] })() : await read();
  if (!post) return null;
  if (!canSee(post, viewer)) return null;
  return (await decorate([post], me))[0];
}

/** Add what this viewer may do: their reaction, edit and delete, report and remove. */
async function decorate(posts: PostView[], me: CurrentUser | null): Promise<PostCardData[]> {
  const now = new Date();
  const ids = posts.map((p) => p.id);
  const mod = isModerator(me);
  const [mine, reported] =
    me && ids.length
      ? await Promise.all([
          query<{ post_id: number; kind: ReactionKind }>("SELECT post_id, kind FROM post_reactions WHERE user_id = $1 AND post_id = ANY($2::int[])", [
            me.id,
            ids
          ]),
          query<{ target_id: number }>(
            "SELECT target_id FROM reports WHERE reporter_id = $1 AND target_kind = 'post' AND status = 'open' AND target_id = ANY($2::int[])",
            [me.id, ids]
          )
        ])
      : [[], []];
  const mineBy = new Map(mine.map((r) => [r.post_id, r.kind]));
  const reportedIds = new Set(reported.map((r) => r.target_id));
  return posts.map((p) => ({
    ...p,
    when: formatDate(p.createdAt, true),
    mine: mineBy.get(p.id) ?? null,
    canEdit: canEdit(p, me?.id ?? null, now),
    canDelete: !!me && me.id === p.authorId,
    canModerate: mod && !p.removedAt,
    canReport: !!me && canReport(me.id, p) === null,
    reported: reportedIds.has(p.id)
  }));
}

/** Who posted it, whether it stands, and its images: what the actions check before a change. */
export async function postFacts(postId: number) {
  return one<{ id: number; author_id: number; body: string; created_at: Date; removed_at: Date | null; media_ids: number[] }>(
    `SELECT p.id, p.author_id, p.body, p.created_at, p.removed_at,
            COALESCE(ARRAY(SELECT media_id FROM post_media WHERE post_id = p.id ORDER BY position), '{}') AS media_ids
       FROM posts p WHERE p.id = $1`,
    [postId]
  );
}

// ---- Comments --------------------------------------------------------------------------------

type CommentRow = {
  id: number;
  post_id: number;
  author_id: number;
  author_name: string;
  author_avatar: string | null;
  body: string;
  created_at: Date | string;
  created_key: string;
  removed_at: Date | string | null;
  removed_reason: string | null;
};

const COMMENT_SELECT = `SELECT c.id, c.post_id, c.author_id, u.display_name AS author_name, u.avatar_url AS author_avatar,
    c.body, c.created_at, to_char(c.created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS created_key,
    c.removed_at, c.removed_reason
  FROM post_comments c JOIN users u ON u.id = c.author_id`;

export type CommentPage = { comments: CommentView[]; older: string | null };

/**
 * One page of a post's comments for this viewer, shown oldest first: the newest
 * COMMENT_PAGE_SIZE before `before` (or the newest of all), keyset-paged on (created_at, id).
 * `older` is where "Show older comments" continues, or null when there are none.
 */
async function readComments(postId: number, viewer: Viewer, before: Cursor | null): Promise<{ rows: CommentRow[]; older: string | null }> {
  const params: (string | number | boolean)[] = [postId];
  let where = "c.post_id = $1";
  if (viewer === null) where += " AND c.removed_at IS NULL";
  else if (!viewer.moderator) {
    params.push(viewer.id);
    where += ` AND (c.removed_at IS NULL OR c.author_id = $${params.length})`;
  }
  if (before) {
    params.push(before.createdAt, before.id);
    where += ` AND (c.created_at, c.id) < ($${params.length - 1}::timestamptz, $${params.length}::int)`;
  }
  const rows = await query<CommentRow>(
    `${COMMENT_SELECT} WHERE ${where} ORDER BY c.created_at DESC, c.id DESC LIMIT ${COMMENT_PAGE_SIZE + 1}`,
    params
  );
  const page = rows.slice(0, COMMENT_PAGE_SIZE);
  const oldest = page.at(-1);
  return {
    rows: page.reverse(),
    older: rows.length > COMMENT_PAGE_SIZE && oldest ? serializeCursor({ createdAt: oldest.created_key, id: oldest.id }) : null
  };
}

/** Comments for this viewer. Signed out, newest page: cached (tags "posts", "post:<id>"). */
export async function commentsFor(postId: number, me: CurrentUser | null, before: Cursor | null = null): Promise<CommentPage> {
  const viewer = viewerOf(me);
  const { rows, older } =
    viewer === null && before === null
      ? await unstable_cache(() => readComments(postId, null, null), ["social:comments", String(postId)], { tags: ["posts", `post:${postId}`] })()
      : await readComments(postId, viewer, before);
  const reported =
    me && rows.length
      ? new Set(
          (
            await query<{ target_id: number }>(
              "SELECT target_id FROM reports WHERE reporter_id = $1 AND target_kind = 'comment' AND status = 'open' AND target_id = ANY($2::int[])",
              [me.id, rows.map((r) => r.id)]
            )
          ).map((r) => r.target_id)
        )
      : new Set<number>();
  return { comments: rows.map((r) => toComment(r, me, reported.has(r.id))), older };
}

export function toComment(r: CommentRow, me: CurrentUser | null, reported = false): CommentView {
  const removedAt = iso(r.removed_at);
  return {
    id: r.id,
    postId: r.post_id,
    authorId: r.author_id,
    authorName: r.author_name,
    authorAvatar: r.author_avatar,
    body: r.body,
    createdAt: iso(r.created_at)!,
    when: formatDate(r.created_at, true),
    removedAt,
    removedReason: r.removed_reason,
    canDelete: !!me && me.id === r.author_id,
    canModerate: isModerator(me) && !removedAt,
    canReport: !!me && canReport(me.id, { authorId: r.author_id, removedAt }) === null,
    reported
  };
}

export async function commentById(commentId: number, me: CurrentUser | null): Promise<CommentView | null> {
  const r = await one<CommentRow>(`${COMMENT_SELECT} WHERE c.id = $1`, [commentId]);
  return r ? toComment(r, me) : null;
}

// ---- Followers -------------------------------------------------------------------------------

export async function followCounts(userId: number): Promise<{ followers: number; following: number }> {
  const r = await one<{ followers: number; following: number }>(
    `SELECT (SELECT COUNT(*)::int FROM follows WHERE followee_id = $1) AS followers,
            (SELECT COUNT(*)::int FROM follows WHERE follower_id = $1) AS following`,
    [userId]
  );
  return r ?? { followers: 0, following: 0 };
}

export async function isFollowing(followerId: number, followeeId: number): Promise<boolean> {
  return !!(await one("SELECT 1 FROM follows WHERE follower_id = $1 AND followee_id = $2", [followerId, followeeId]));
}

export type Person = { id: number; name: string; avatarUrl: string | null; since: Date };

/** One page of a member's followers or the people they follow, newest first. */
export async function peoplePage(userId: number, which: "followers" | "following", page: number): Promise<{ people: Person[]; more: boolean }> {
  const [me, them] = which === "followers" ? ["followee_id", "follower_id"] : ["follower_id", "followee_id"];
  const rows = await query<{ id: number; name: string; avatar_url: string | null; since: Date }>(
    `SELECT u.id, u.display_name AS name, u.avatar_url, f.created_at AS since
       FROM follows f JOIN users u ON u.id = f.${them}
      WHERE f.${me} = $1
      ORDER BY f.created_at DESC, u.id DESC
      LIMIT $2 OFFSET $3`,
    [userId, PEOPLE_PAGE_SIZE + 1, (page - 1) * PEOPLE_PAGE_SIZE]
  );
  return {
    people: rows.slice(0, PEOPLE_PAGE_SIZE).map((r) => ({ id: r.id, name: r.name, avatarUrl: r.avatar_url, since: r.since })),
    more: rows.length > PEOPLE_PAGE_SIZE
  };
}

// ---- Reports ---------------------------------------------------------------------------------

/**
 * Where else a post's pictures show (identical files share one media row): the other posts,
 * banners and staff uses (insignia, medal or game art, release or task attachments). Removing
 * the post deletes only the pictures nothing else uses, so moderators are told about the rest.
 */
export type ImageUse = { mediaId: number; position: number; otherPosts: number[]; banners: number; elsewhere: boolean };

export async function imageUseFor(postIds: number[]): Promise<Map<number, ImageUse[]>> {
  const out = new Map<number, ImageUse[]>();
  if (!postIds.length) return out;
  const rows = await query<{ post_id: number; media_id: number; position: number; other_posts: number[]; banners: number; elsewhere: boolean }>(
    `SELECT pm.post_id, pm.media_id, pm.position,
            COALESCE(ARRAY(SELECT o.post_id FROM post_media o WHERE o.media_id = pm.media_id AND o.post_id <> pm.post_id ORDER BY o.post_id), '{}') AS other_posts,
            (SELECT COUNT(*)::int FROM users u WHERE u.banner_media_id = pm.media_id) AS banners,
            (EXISTS (SELECT 1 FROM faction_ranks r WHERE r.insignia_media_id = pm.media_id)
             OR EXISTS (SELECT 1 FROM medals md WHERE md.ribbon_media_id = pm.media_id OR md.image_media_id = pm.media_id)
             OR EXISTS (SELECT 1 FROM games g WHERE g.banner_media_id = pm.media_id)
             OR EXISTS (SELECT 1 FROM release_media rm WHERE rm.media_id = pm.media_id)
             OR EXISTS (SELECT 1 FROM task_media tm WHERE tm.media_id = pm.media_id)) AS elsewhere
       FROM post_media pm WHERE pm.post_id = ANY($1::int[]) ORDER BY pm.post_id, pm.position`,
    [postIds]
  );
  for (const r of rows) {
    const list = out.get(r.post_id) ?? [];
    list.push({ mediaId: r.media_id, position: r.position, otherPosts: r.other_posts, banners: r.banners, elsewhere: r.elsewhere });
    out.set(r.post_id, list);
  }
  return out;
}

export type ReportGroup = {
  kind: "post" | "comment";
  targetId: number;
  postId: number | null;
  authorId: number | null;
  authorName: string | null;
  body: string | null;
  removedAt: Date | null;
  images: number;
  first: Date;
  reports: { id: number; reporter: string; reporterId: number; reason: string; at: Date }[];
};

/** Open reports gathered by target, the most reported (then the oldest) first. */
export async function openReports(): Promise<ReportGroup[]> {
  const rows = await query<{
    id: number;
    target_kind: "post" | "comment";
    target_id: number;
    reason: string;
    created_at: Date;
    reporter_id: number;
    reporter: string;
    post_id: number | null;
    author_id: number | null;
    author_name: string | null;
    body: string | null;
    removed_at: Date | null;
    images: number;
  }>(
    `SELECT r.id, r.target_kind, r.target_id, r.reason, r.created_at, r.reporter_id, ru.display_name AS reporter,
            COALESCE(p.id, c.post_id) AS post_id,
            COALESCE(p.author_id, c.author_id) AS author_id,
            au.display_name AS author_name,
            COALESCE(p.body, c.body) AS body,
            COALESCE(p.removed_at, c.removed_at) AS removed_at,
            CASE WHEN p.id IS NULL THEN 0 ELSE (SELECT COUNT(*)::int FROM post_media pm WHERE pm.post_id = p.id) END AS images
       FROM reports r
       JOIN users ru ON ru.id = r.reporter_id
       LEFT JOIN posts p ON r.target_kind = 'post' AND p.id = r.target_id
       LEFT JOIN post_comments c ON r.target_kind = 'comment' AND c.id = r.target_id
       LEFT JOIN users au ON au.id = COALESCE(p.author_id, c.author_id)
      WHERE r.status = 'open'
      ORDER BY r.created_at
      LIMIT 500`
  );
  const groups = new Map<string, ReportGroup>();
  for (const r of rows) {
    const key = `${r.target_kind}:${r.target_id}`;
    let g = groups.get(key);
    if (!g) {
      g = {
        kind: r.target_kind,
        targetId: r.target_id,
        postId: r.post_id,
        authorId: r.author_id,
        authorName: r.author_name,
        body: r.body,
        removedAt: r.removed_at,
        images: r.images,
        first: r.created_at,
        reports: []
      };
      groups.set(key, g);
    }
    g.reports.push({ id: r.id, reporter: r.reporter, reporterId: r.reporter_id, reason: r.reason, at: r.created_at });
  }
  return [...groups.values()].sort((a, b) => b.reports.length - a.reports.length || a.first.getTime() - b.first.getTime());
}

export async function recentlyHandled(limit = 15) {
  return query<{
    target_kind: "post" | "comment";
    target_id: number;
    status: "removed" | "dismissed";
    handled_at: Date;
    handler: string | null;
    reports: number;
  }>(
    `SELECT r.target_kind, r.target_id, r.status, MAX(r.handled_at) AS handled_at, hu.display_name AS handler, COUNT(*)::int AS reports
       FROM reports r LEFT JOIN users hu ON hu.id = r.handled_by
      WHERE r.status <> 'open'
      GROUP BY r.target_kind, r.target_id, r.status, hu.display_name
      ORDER BY MAX(r.handled_at) DESC
      LIMIT $1`,
    [limit]
  );
}

/** Latest public posts for the Community page. */
export async function latestPublicPosts(n: number): Promise<PostView[]> {
  return (await publicFirstPage({ kind: "everyone" })).posts.slice(0, n);
}

// ---- Rate limits -----------------------------------------------------------------------------

export type ActivityKind = "post" | "comment" | "report";

/**
 * When this member created posts, comments or reports in the last `windowMs`, from the
 * append-only social_log: deleting what they made doesn't take it off the count.
 */
export async function recentActivity(userId: number, kind: ActivityKind, windowMs: number): Promise<Date[]> {
  const rows = await query<{ created_at: Date }>(
    "SELECT created_at FROM social_log WHERE user_id = $1 AND kind = $2 AND created_at > now() - ($3::bigint * interval '1 millisecond') ORDER BY created_at DESC LIMIT 500",
    [userId, kind, windowMs]
  );
  return rows.map((r) => r.created_at);
}

/**
 * Count one more, inside the transaction that creates the post, comment or report, so the two
 * are written together or not at all.
 */
export async function logActivity(c: PoolClient, userId: number, kind: ActivityKind): Promise<void> {
  await c.query("INSERT INTO social_log (user_id, kind) VALUES ($1, $2)", [userId, kind]);
}

/** Now and then (after the transaction) prune this member's log rows older than a week. Never throws. */
export async function pruneActivity(userId: number): Promise<void> {
  if (Math.random() >= 0.1) return;
  await query("DELETE FROM social_log WHERE user_id = $1 AND created_at < now() - interval '7 days'", [userId]).catch(() => undefined);
}
