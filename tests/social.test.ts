import { test } from "node:test";
import assert from "node:assert/strict";
import {
  imageUseSummary,
  BODY_LIMITS,
  EDIT_WINDOW_MS,
  RATE_LIMITS,
  MAX_ID,
  REACTION_WINDOW_MS,
  batchCommentNotice,
  batchReactionNotice,
  canEdit,
  canFollow,
  canReport,
  canSee,
  isReactionKind,
  linkify,
  nextReaction,
  parseCursor,
  rateOk,
  serializeCursor,
  validateBody
} from "@/lib/social/rules";
import { MAX_DB_INT, id as idSchema, optionalId } from "@/lib/validate";
import { ATTACH_WITHIN_MS, SWEEP_AFTER_MS, UPLOAD_LOG_KEEP_MS, UPLOAD_WINDOW_MS, holdsUpload, uploadedWithin, uploadsInWindow } from "@/lib/media/quota";

const now = new Date("2026-12-06T12:00:00Z");
const MIN = 60_000;
const ago = (ms: number) => new Date(now.getTime() - ms);

// ---- Edit window ---------------------------------------------------------------------------

test("the author may edit for exactly 15 minutes, not a millisecond more", () => {
  assert.equal(EDIT_WINDOW_MS, 15 * MIN);
  const post = (createdAt: Date) => ({ authorId: 7, createdAt, removedAt: null });
  assert.equal(canEdit(post(ago(0)), 7, now), true);
  assert.equal(canEdit(post(ago(15 * MIN - 1)), 7, now), true);
  assert.equal(canEdit(post(ago(15 * MIN)), 7, now), true);
  assert.equal(canEdit(post(ago(15 * MIN + 1)), 7, now), false);
});

test("only the author edits, never after removal, never signed out", () => {
  const post = { authorId: 7, createdAt: ago(MIN), removedAt: null };
  assert.equal(canEdit(post, 8, now), false);
  assert.equal(canEdit(post, null, now), false);
  assert.equal(canEdit({ ...post, removedAt: ago(1) }, 7, now), false);
  // Dates that came back from a JSON cache as strings still work.
  assert.equal(canEdit({ ...post, createdAt: ago(MIN).toISOString() }, 7, now), true);
});

// ---- Removed-item visibility ---------------------------------------------------------------

test("removed items show only to their author and to moderators", () => {
  const live = { authorId: 7, removedAt: null };
  const removed = { authorId: 7, removedAt: ago(MIN) };
  assert.equal(canSee(live, null), true);
  assert.equal(canSee(live, { id: 9, moderator: false }), true);
  assert.equal(canSee(removed, null), false);
  assert.equal(canSee(removed, { id: 9, moderator: false }), false);
  assert.equal(canSee(removed, { id: 7, moderator: false }), true);
  assert.equal(canSee(removed, { id: 9, moderator: true }), true);
});

// ---- Rate limits -----------------------------------------------------------------------------

test("10 posts an hour: the 11th is refused, and old ones fall out of the window", () => {
  const { posts } = RATE_LIMITS;
  assert.equal(posts.limit, 10);
  assert.equal(posts.windowMs, 60 * MIN);
  const nine = Array.from({ length: 9 }, (_, i) => ago(i * MIN));
  assert.equal(rateOk(nine, posts.limit, posts.windowMs, now), true);
  const ten = [...nine, ago(59 * MIN)];
  assert.equal(rateOk(ten, posts.limit, posts.windowMs, now), false);
  // The oldest is exactly an hour old: it no longer counts.
  const tenWithOld = [...nine, ago(60 * MIN)];
  assert.equal(rateOk(tenWithOld, posts.limit, posts.windowMs, now), true);
});

test("60 comments an hour", () => {
  const { comments } = RATE_LIMITS;
  assert.equal(comments.limit, 60);
  const times = (n: number) => Array.from({ length: n }, (_, i) => ago(i * 30_000));
  assert.equal(rateOk(times(59), comments.limit, comments.windowMs, now), true);
  assert.equal(rateOk(times(60), comments.limit, comments.windowMs, now), false);
  assert.equal(rateOk([], comments.limit, comments.windowMs, now), true);
});

// ---- Body limits -----------------------------------------------------------------------------

test("bodies are trimmed and limited: posts 2,000, comments 1,000, report reasons 500", () => {
  assert.deepEqual(BODY_LIMITS, { post: 2000, comment: 1000, report: 500 });
  for (const max of [2000, 1000, 500]) {
    const ok = validateBody("  " + "a".repeat(max) + "\n ", max);
    assert.equal(ok.ok, true);
    if (ok.ok) assert.equal(ok.body, "a".repeat(max));
    const long = validateBody("a".repeat(max + 1), max);
    assert.equal(long.ok, false);
    if (!long.ok) assert.match(long.error, new RegExp(max.toLocaleString("en")));
  }
});

test("empty and blank bodies are refused", () => {
  for (const blank of ["", "   ", "\n\t \n", null, undefined]) {
    const r = validateBody(blank as string, 2000);
    assert.equal(r.ok, false);
  }
});

test("body length counts characters, not UTF-16 units, and CRLF becomes LF", () => {
  // Each of these is one character but two UTF-16 code units.
  const r = validateBody("\u{1F396}".repeat(500), 500);
  assert.equal(r.ok, true);
  const crlf = validateBody("one\r\ntwo", 10);
  assert.equal(crlf.ok && crlf.body, "one\ntwo");
});

// ---- Following ---------------------------------------------------------------------------------

test("no self-follow", () => {
  assert.match(canFollow(5, 5) ?? "", /yourself/);
  assert.equal(canFollow(5, 6), null);
});

test("members can't report their own posts", () => {
  assert.match(canReport(5, { authorId: 5, removedAt: null }) ?? "", /own/);
  assert.match(canReport(5, { authorId: 6, removedAt: ago(1) }) ?? "", /removed/);
  assert.equal(canReport(5, { authorId: 6, removedAt: null }), null);
});

// ---- Reactions ---------------------------------------------------------------------------------

test("one reaction per member: another kind replaces it, the same kind removes it", () => {
  assert.equal(nextReaction(null, "salute"), "salute");
  assert.equal(nextReaction("salute", "medal"), "medal");
  assert.equal(nextReaction("medal", "medal"), null);
  assert.equal(nextReaction("laugh", "flag"), "flag");
  assert.equal(isReactionKind("salute"), true);
  assert.equal(isReactionKind("like"), false);
  assert.equal(isReactionKind(""), false);
});

test("reaction notices batch per post per hour while unread", () => {
  assert.equal(REACTION_WINDOW_MS, 60 * MIN);
  const first = batchReactionNotice(null, { actorId: 1, actor: "Pvt Ryan", kind: "salute" }, now);
  assert.equal(first.op, "insert");
  assert.equal(first.count, 1);
  assert.deepEqual(first.actors, [1]);
  assert.match(first.title, /Pvt Ryan saluted your post/);

  const existing = { id: 42, actors: [1], createdAt: ago(10 * MIN), read: false };
  const second = batchReactionNotice(existing, { actorId: 2, actor: "Cpl Upham", kind: "laugh" }, now);
  assert.equal(second.op, "update");
  assert.equal(second.op === "update" && second.id, 42);
  assert.equal(second.count, 2);
  assert.deepEqual(second.actors, [1, 2]);
  assert.match(second.title, /Cpl Upham and 1 other reacted to your post/);

  const third = batchReactionNotice({ ...existing, actors: [1, 2, 3, 4] }, { actorId: 5, actor: "Sgt Horvath", kind: "medal" }, now);
  assert.match(third.title, /Sgt Horvath and 4 others reacted/);

  // Read, or quiet for an hour: start a new notice.
  assert.equal(batchReactionNotice({ ...existing, read: true }, { actorId: 9, actor: "A", kind: "flag" }, now).op, "insert");
  assert.equal(batchReactionNotice({ ...existing, createdAt: ago(60 * MIN) }, { actorId: 9, actor: "A", kind: "flag" }, now).op, "insert");
  assert.equal(batchReactionNotice({ ...existing, createdAt: ago(60 * MIN - 1) }, { actorId: 9, actor: "A", kind: "flag" }, now).op, "update");
});

test("the same member reacting again is not counted twice", () => {
  const existing = { id: 42, actors: [1, 2], createdAt: ago(MIN), read: false };
  const again = batchReactionNotice(existing, { actorId: 2, actor: "Cpl Upham", kind: "salute" }, now);
  assert.equal(again.op, "update");
  assert.equal(again.count, 2);
  assert.deepEqual(again.actors, [1, 2]);
  assert.match(again.title, /Cpl Upham and 1 other reacted/);
  // Alone in the notice, again: still one.
  const solo = batchReactionNotice({ ...existing, actors: [2] }, { actorId: 2, actor: "Cpl Upham", kind: "flag" }, now);
  assert.equal(solo.count, 1);
  assert.match(solo.title, /^Cpl Upham raised a flag for your post$/);
});

test("comment notices fold per post per hour, each commenter once", () => {
  const first = batchCommentNotice(null, { actorId: 1, actor: "Pvt Ryan" }, now);
  assert.equal(first.op, "insert");
  assert.equal(first.title, "Pvt Ryan commented on your post");
  const ex = { id: 7, actors: [1], createdAt: ago(5 * MIN), read: false };
  const second = batchCommentNotice(ex, { actorId: 3, actor: "Cpl Upham" }, now);
  assert.equal(second.op === "update" && second.count, 2);
  assert.equal(second.title, "Cpl Upham and 1 other commented on your post");
  assert.equal(batchCommentNotice(ex, { actorId: 1, actor: "Pvt Ryan" }, now).count, 1);
  assert.equal(batchCommentNotice({ ...ex, read: true }, { actorId: 3, actor: "Cpl Upham" }, now).op, "insert");
});

// ---- Links -------------------------------------------------------------------------------------

test("links: http and https become links, the rest stays text", () => {
  assert.deepEqual(linkify("See https://example.com/a?b=1 now"), [
    { kind: "text", text: "See " },
    { kind: "link", text: "https://example.com/a?b=1", href: "https://example.com/a?b=1" },
    { kind: "text", text: " now" }
  ]);
  assert.deepEqual(linkify("http://x.org"), [{ kind: "link", text: "http://x.org", href: "http://x.org/" }]);
  assert.deepEqual(linkify("plain words"), [{ kind: "text", text: "plain words" }]);
  assert.deepEqual(linkify(""), []);
});

test("links: javascript:, data: and other schemes are never links", () => {
  for (const bad of [
    "javascript:alert(1)",
    "JavaScript:alert(document.cookie)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox",
    "ftp://example.com/file",
    "//evil.example.com"
  ]) {
    const tokens = linkify(bad);
    assert.ok(tokens.every((t) => t.kind === "text"), bad);
    assert.equal(tokens.map((t) => t.text).join(""), bad);
  }
  // A javascript: URL hidden after an http one does not ride along.
  const mixed = linkify("https://ok.example javascript:alert(1)");
  assert.equal(mixed.filter((t) => t.kind === "link").length, 1);
  assert.ok(mixed.some((t) => t.kind === "text" && t.text.includes("javascript:alert(1)")));
});

test("links: trailing punctuation and closing brackets stay outside the link", () => {
  assert.deepEqual(linkify("Go to https://example.com/x."), [
    { kind: "text", text: "Go to " },
    { kind: "link", text: "https://example.com/x", href: "https://example.com/x" },
    { kind: "text", text: "." }
  ]);
  const paren = linkify("(https://example.com/a)");
  assert.deepEqual(paren[1], { kind: "link", text: "https://example.com/a", href: "https://example.com/a" });
  assert.equal(paren[2].text, ")");
  // Text is kept exactly: joining the tokens gives the input back.
  const s = "a https://a.b/c, and http://d.e/f! end";
  assert.equal(linkify(s).map((t) => t.text).join(""), s);
});

test("links: a malformed http-looking string stays text", () => {
  const tokens = linkify("https://");
  assert.ok(tokens.every((t) => t.kind === "text"));
});

// ---- Feed cursor -------------------------------------------------------------------------------

test("feed cursor round-trips (created_at, id) and rejects junk", () => {
  const c = { createdAt: "2026-12-06T11:59:59.123456Z", id: 42 };
  assert.deepEqual(parseCursor(serializeCursor(c)), c);
  for (const junk of ["", "abc", "x:1", "2026-12-06T11:59:59Z:", "2026-12-06T11:59:59Z:-1", "2026-12-06T11:59:59Z:1.5", null, undefined, 5]) {
    assert.equal(parseCursor(junk), null, String(junk));
  }
});

test("feed cursor ids stop at the largest Postgres integer", () => {
  const at = "2026-12-06T11:59:59.123456Z";
  assert.equal(MAX_ID, 2 ** 31 - 1);
  assert.deepEqual(parseCursor(`${at}_${MAX_ID}`), { createdAt: at, id: MAX_ID });
  assert.equal(parseCursor(`${at}_${MAX_ID + 1}`), null);
  assert.equal(parseCursor(`${at}_9999999999`), null);
  assert.equal(parseCursor(`${at}_0`), null);
  assert.equal(parseCursor(`${at}_1`)?.id, 1);
  // The timestamp must be a real UTC instant with up to microseconds.
  assert.equal(parseCursor("2026-13-40T99:99:99Z_1"), null);
  assert.equal(parseCursor("2026-12-06T11:59:59.1234567Z_1"), null);
  assert.equal(parseCursor("x".repeat(70)), null);
});

test("ids from forms stop at the largest Postgres integer (lib/validate)", () => {
  assert.equal(MAX_DB_INT, 2 ** 31 - 1);
  assert.equal(idSchema.parse(String(MAX_DB_INT)), MAX_DB_INT);
  assert.equal(idSchema.safeParse(MAX_DB_INT + 1).success, false);
  assert.equal(idSchema.safeParse("1e12").success, false);
  assert.equal(idSchema.safeParse(0).success, false);
  assert.equal(optionalId.parse(""), null);
  assert.equal(optionalId.safeParse(String(MAX_DB_INT + 1)).success, false);
});

test("bidi control characters are stripped from bodies", () => {
  const bidi = ["\u202A", "\u202B", "\u202C", "\u202D", "\u202E", "\u2066", "\u2067", "\u2068", "\u2069"];
  const r = validateBody(`safe${bidi.join("")} text\u202Etxt.exe`, 100);
  assert.equal(r.ok && r.body, "safe texttxt.exe");
  // Only controls: nothing left, so it's empty.
  assert.equal(validateBody(bidi.join(""), 100).ok, false);
  // Ordinary right-to-left text is kept.
  const hebrew = validateBody("\u05e9\u05dc\u05d5\u05dd", 100);
  assert.equal(hebrew.ok && hebrew.body, "\u05e9\u05dc\u05d5\u05dd");
});

test("reports are limited to 20 an hour", () => {
  assert.equal(RATE_LIMITS.reports.limit, 20);
  const times = (n: number) => Array.from({ length: n }, (_, i) => ago(i * MIN));
  assert.equal(rateOk(times(19), 20, RATE_LIMITS.reports.windowMs, now), true);
  assert.equal(rateOk(times(20), 20, RATE_LIMITS.reports.windowMs, now), false);
});

// ---- Uploads (lib/media/quota.ts) --------------------------------------------------------------

test("the daily upload count reads logged upload times in the last 24 hours", () => {
  assert.equal(UPLOAD_WINDOW_MS, 24 * 60 * MIN);
  const times = [ago(MIN), ago(23 * 60 * MIN), ago(24 * 60 * MIN), ago(48 * 60 * MIN)];
  assert.equal(uploadsInWindow(times, now), 2);
  assert.equal(uploadsInWindow([], now), 0);
  assert.equal(uploadsInWindow([ago(MIN).toISOString()], now), 1);
  assert.equal(UPLOAD_LOG_KEEP_MS, 7 * 24 * 60 * MIN);
  assert.ok(UPLOAD_LOG_KEEP_MS > UPLOAD_WINDOW_MS, "the log keeps longer than the window it counts");
});

test("posts take uploads under 23 hours old; the sweep only takes unused ones over 48 hours", () => {
  assert.equal(ATTACH_WITHIN_MS, 23 * 60 * MIN);
  assert.equal(SWEEP_AFTER_MS, 48 * 60 * MIN);
  assert.ok(SWEEP_AFTER_MS - ATTACH_WITHIN_MS >= 24 * 60 * MIN, "at least a day between the last attachable moment and the sweep");
});

test("an identical re-upload makes an old picture recent again (attach and sweep)", () => {
  const now = new Date("2026-12-06T12:00:00Z");
  const ago = (ms: number) => new Date(now.getTime() - ms);
  const old = ago(30 * 60 * MIN); // first uploaded 30 hours ago
  assert.equal(uploadedWithin(old, [], now, ATTACH_WITHIN_MS), false, "too old to attach on its own");
  assert.equal(uploadedWithin(old, [old], now, ATTACH_WITHIN_MS), false, "its first log entry is just as old");
  assert.equal(uploadedWithin(old, [old, ago(MIN)], now, ATTACH_WITHIN_MS), true, "re-uploaded a minute ago: attachable");
  assert.equal(uploadedWithin(ago(MIN), [], now, ATTACH_WITHIN_MS), true, "a new row is attachable");
  // The sweep takes only what is NOT uploaded within SWEEP_AFTER_MS.
  const older = ago(72 * 60 * MIN);
  assert.equal(uploadedWithin(older, [], now, SWEEP_AFTER_MS), false, "unused for 3 days: may be swept");
  assert.equal(uploadedWithin(older, [ago(40 * 60 * MIN)], now, SWEEP_AFTER_MS), true, "re-uploaded 40 hours ago: kept");
  assert.equal(uploadedWithin(older, [ago(50 * 60 * MIN)], now, SWEEP_AFTER_MS), false, "re-uploaded 50 hours ago: may be swept");
  assert.ok(UPLOAD_LOG_KEEP_MS > SWEEP_AFTER_MS, "the log is kept longer than the sweep looks back");
});

test("uploading the same bytes recently is proof enough of holding a shared picture", () => {
  const now = new Date("2026-12-06T12:00:00Z");
  const ago = (ms: number) => new Date(now.getTime() - ms);
  const A = 1;
  const B = 2;
  assert.equal(holdsUpload(A, A, [], now, ATTACH_WITHIN_MS), true, "its first uploader holds it");
  assert.equal(holdsUpload(A, B, [], now, ATTACH_WITHIN_MS), false, "someone who never uploaded it doesn't");
  assert.equal(holdsUpload(A, B, [ago(MIN)], now, ATTACH_WITHIN_MS), true, "someone who uploaded the same bytes a minute ago does");
  assert.equal(holdsUpload(A, B, [ago(30 * 60 * MIN)], now, ATTACH_WITHIN_MS), false, "but not on an upload from 30 hours ago");
  assert.equal(holdsUpload(null, B, [ago(MIN)], now, ATTACH_WITHIN_MS), true, "a row with no uploader left, re-uploaded just now");
});

test("moderators are told where else a post's picture shows", () => {
  const none = { otherPosts: [], banners: 0, elsewhere: false };
  assert.equal(imageUseSummary(none), null, "shown nowhere else: removing the post deletes it");
  assert.equal(imageUseSummary({ ...none, otherPosts: [7] }), "This picture also appears on 1 other post.");
  assert.equal(imageUseSummary({ ...none, otherPosts: [7, 9] }), "This picture also appears on 2 other posts.");
  assert.equal(imageUseSummary({ ...none, banners: 1 }), "This picture also appears as a member's banner.");
  assert.equal(
    imageUseSummary({ otherPosts: [7], banners: 2, elsewhere: true }),
    "This picture also appears on 1 other post, as 2 members' banners and elsewhere on the site."
  );
});
