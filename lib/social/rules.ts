/*
  Followers, posts, reactions, comments and reports (design section 13). Pure, so the rules can
  be tested without a database: lib/social/queries.ts reads, lib/actions/social.ts writes, and
  both lean on these.
*/

/** Posts can be edited by their author for this long after posting (inclusive). */
export const EDIT_WINDOW_MS = 15 * 60_000;

/** Reaction and comment notices for one post fold into one unread notice for this long. */
export const REACTION_WINDOW_MS = 60 * 60_000;

/**
 * Counted from the database, never in memory: the append-only social_log (one row per post,
 * comment or report created), so deleting and posting again still counts.
 */
export const RATE_LIMITS = {
  posts: { limit: 10, windowMs: 60 * 60_000 },
  comments: { limit: 60, windowMs: 60 * 60_000 },
  reports: { limit: 20, windowMs: 60 * 60_000 }
} as const;

/** The largest id a Postgres `integer` holds. */
export const MAX_ID = 2_147_483_647;

/** Comments per page; "Show older comments" loads the next page before them. */
export const COMMENT_PAGE_SIZE = 200;

/** Characters (code points, as Postgres char_length counts them). */
export const BODY_LIMITS = { post: 2000, comment: 1000, report: 500 } as const;

/** Images a post may carry. */
export const MAX_POST_IMAGES = 4;

/** Posts per feed page, and members per follower-list page. */
export const PAGE_SIZE = 10;
export const PEOPLE_PAGE_SIZE = 30;

type When = Date | string;
const ms = (d: When) => (typeof d === "string" ? new Date(d) : d).getTime();

// ---- Who may do what --------------------------------------------------------------------------

/** The author, within 15 minutes of posting, and only while the post stands. */
export function canEdit(post: { authorId: number; createdAt: When; removedAt: When | null }, meId: number | null, now: Date): boolean {
  if (meId === null || post.authorId !== meId || post.removedAt) return false;
  return now.getTime() - ms(post.createdAt) <= EDIT_WINDOW_MS;
}

export type Viewer = { id: number; moderator: boolean } | null;

/** Removed posts and comments disappear for everyone but their author and moderators. */
export function canSee(item: { authorId: number; removedAt: When | null }, viewer: Viewer): boolean {
  if (!item.removedAt) return true;
  return !!viewer && (viewer.moderator || viewer.id === item.authorId);
}

/** Null when the follow may go ahead, otherwise why not. */
export function canFollow(followerId: number, followeeId: number): string | null {
  return followerId === followeeId ? "You can't follow yourself." : null;
}

/** Null when the member may report this post or comment, otherwise why not. */
export function canReport(reporterId: number, item: { authorId: number; removedAt: When | null }): string | null {
  if (item.authorId === reporterId) return "You can't report your own post or comment. Delete it instead.";
  if (item.removedAt) return "That has already been removed.";
  return null;
}

/** True while fewer than `limit` of the timestamps fall inside the last `windowMs`. */
export function rateOk(recent: When[], limit: number, windowMs: number, now: Date): boolean {
  const since = now.getTime() - windowMs;
  return recent.filter((t) => ms(t) > since).length < limit;
}

// ---- Text ---------------------------------------------------------------------------------------

export type BodyResult = { ok: true; body: string } | { ok: false; error: string };

/**
 * Bidirectional embedding, override and isolate controls (U+202A to U+202E, U+2066 to U+2069).
 * They can make text display in another order than it was written, so they are stripped.
 */
const BIDI_CONTROLS = /[‪-‮⁦-⁩]/g;

/** Trimmed, line endings made plain, bidi controls stripped, between 1 and `max` characters. */
export function validateBody(text: string | null | undefined, max: number, label = "The text"): BodyResult {
  const body = String(text ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(BIDI_CONTROLS, "")
    .trim();
  if (!body) return { ok: false, error: `${label} can't be empty.` };
  const length = [...body].length;
  if (length > max) {
    return { ok: false, error: `${label} is ${length.toLocaleString("en")} characters; the limit is ${max.toLocaleString("en")}.` };
  }
  return { ok: true, body };
}

export type Token = { kind: "text"; text: string } | { kind: "link"; text: string; href: string };

// http(s) only. Anything else (javascript:, data:, protocol-relative) never matches, so it stays text.
const URL_RE = /\bhttps?:\/\/[^\s<>"'`]+/gi;
const TRAILING = /[.,;:!?'"*_~]+$/;

function trimUrl(raw: string): string {
  let url = raw.replace(TRAILING, "");
  // A closing bracket belongs to the link only if the link opened one.
  for (const [open, close] of [
    ["(", ")"],
    ["[", "]"],
    ["{", "}"]
  ]) {
    while (url.endsWith(close) && url.split(open).length < url.split(close).length) {
      url = url.slice(0, -1).replace(TRAILING, "");
    }
  }
  return url;
}

/** Plain text split into text and http(s) links. Joining every token's text gives the input back. */
export function linkify(input: string): Token[] {
  const out: Token[] = [];
  const pushText = (text: string) => {
    if (!text) return;
    const last = out.at(-1);
    if (last?.kind === "text") last.text += text;
    else out.push({ kind: "text", text });
  };
  let at = 0;
  for (const m of input.matchAll(URL_RE)) {
    const start = m.index ?? 0;
    const url = trimUrl(m[0]);
    let href: string | null = null;
    try {
      const u = new URL(url);
      if ((u.protocol === "http:" || u.protocol === "https:") && u.hostname) href = u.href;
    } catch {
      href = null;
    }
    if (!href) continue; // stays in the text run
    pushText(input.slice(at, start));
    out.push({ kind: "link", text: url, href });
    at = start + url.length;
  }
  pushText(input.slice(at));
  return out;
}

/** A short single-line excerpt for notifications and the reports page. */
export function excerpt(text: string, max = 80): string {
  const flat = text.replace(/\s+/g, " ").trim();
  const chars = [...flat];
  return chars.length > max ? chars.slice(0, max - 1).join("").trimEnd() + "…" : flat;
}

// ---- Reactions ----------------------------------------------------------------------------------

export const REACTION_KINDS = ["salute", "medal", "flag", "laugh"] as const;
export type ReactionKind = (typeof REACTION_KINDS)[number];

export const REACTION_LABELS: Record<ReactionKind, { label: string; verb: string }> = {
  salute: { label: "Salute", verb: "saluted" },
  medal: { label: "Medal", verb: "pinned a medal on" },
  flag: { label: "Flag", verb: "raised a flag for" },
  laugh: { label: "Laugh", verb: "laughed at" }
};

export function isReactionKind(v: unknown): v is ReactionKind {
  return typeof v === "string" && (REACTION_KINDS as readonly string[]).includes(v);
}

/** One per member per post: picking another kind replaces it, picking the same kind takes it back. */
export function nextReaction(current: ReactionKind | null, picked: ReactionKind): ReactionKind | null {
  return current === picked ? null : picked;
}

/** An unread notice that folds several members' reactions or comments on one post. */
export type FoldedNotice = { id: number; actors: number[]; createdAt: When; read: boolean };

export type NoticeChange =
  | { op: "insert"; count: 1; actors: number[]; title: string }
  | { op: "update"; id: number; count: number; actors: number[]; title: string };

/**
 * Activity on one post folds into one notice: while the author's latest notice for the post is
 * unread and its last activity is under an hour old, it is updated (the caller bumps its time
 * to now), otherwise a new one starts. Each member counts once: the same member again only
 * moves their name to the front.
 */
export function foldNotice(
  existing: FoldedNotice | null,
  event: { actorId: number; actor: string },
  now: Date,
  words: { one: string; many: string }
): NoticeChange {
  if (existing && !existing.read && now.getTime() - ms(existing.createdAt) < REACTION_WINDOW_MS) {
    const actors = existing.actors.includes(event.actorId) ? existing.actors : [...existing.actors, event.actorId];
    const count = Math.max(1, actors.length);
    const others = count - 1;
    const title = others > 0 ? `${event.actor} and ${others} ${others === 1 ? "other" : "others"} ${words.many}` : `${event.actor} ${words.one}`;
    return { op: "update", id: existing.id, count, actors, title };
  }
  return { op: "insert", count: 1, actors: [event.actorId], title: `${event.actor} ${words.one}` };
}

/** Reactions on one post, folded per post per hour. */
export function batchReactionNotice(
  existing: FoldedNotice | null,
  reaction: { actorId: number; actor: string; kind: ReactionKind },
  now: Date
): NoticeChange {
  return foldNotice(existing, reaction, now, { one: `${REACTION_LABELS[reaction.kind].verb} your post`, many: "reacted to your post" });
}

/** Comments on one post, folded per post per hour. The caller keeps the latest comment as the snippet. */
export function batchCommentNotice(existing: FoldedNotice | null, comment: { actorId: number; actor: string }, now: Date): NoticeChange {
  return foldNotice(existing, comment, now, { one: "commented on your post", many: "commented on your post" });
}

// ---- Feed cursor --------------------------------------------------------------------------------

/**
 * Keyset pagination on (created_at, id), newest first. created_at travels as the text Postgres
 * gave (microseconds kept), so rows with the same millisecond are never skipped or repeated.
 */
export type Cursor = { createdAt: string; id: number };

export function serializeCursor(c: Cursor): string {
  return `${c.createdAt}_${c.id}`;
}

export function parseCursor(raw: unknown): Cursor | null {
  if (typeof raw !== "string" || raw.length > 64) return null;
  const at = raw.lastIndexOf("_");
  if (at <= 0) return null;
  const createdAt = raw.slice(0, at);
  const idText = raw.slice(at + 1);
  if (!/^\d{1,10}$/.test(idText)) return null;
  const id = Number(idText);
  if (!Number.isSafeInteger(id) || id <= 0 || id > MAX_ID) return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,6})?Z$/.test(createdAt) || Number.isNaN(Date.parse(createdAt))) return null;
  return { createdAt, id };
}

/**
 * What a moderator is told about one of a post's pictures before removing the post: where else
 * the same picture shows (identical files share one row), since those copies stay. Null when it
 * shows nowhere else, so removing the post deletes it.
 */
export function imageUseSummary(u: { otherPosts: number[]; banners: number; elsewhere: boolean }): string | null {
  const parts: string[] = [];
  const n = u.otherPosts.length;
  if (n > 0) parts.push(`on ${n} other ${n === 1 ? "post" : "posts"}`);
  if (u.banners === 1) parts.push("as a member's banner");
  else if (u.banners > 1) parts.push(`as ${u.banners} members' banners`);
  if (u.elsewhere) parts.push("elsewhere on the site");
  if (!parts.length) return null;
  const list = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  return `This picture also appears ${list}.`;
}
