"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { actor, can } from "@/lib/auth";
import { fail, run, type ActionState } from "@/lib/action";
import { one, query, transaction } from "@/lib/db";
import { audit, notify, rateLimit } from "@/lib/events";
import { PERMISSIONS } from "@/lib/permissions";
import { refreshAll } from "@/lib/refresh";
import { checkbox, formObject, id, optionalText, position, text } from "@/lib/validate";

const body = text(10_000, "Your post");

export async function createThread(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    const input = z
      .object({
        categoryId: id,
        title: text(120, "Title"),
        body,
        tags: z.string().max(200).default("")
      })
      .parse(formObject(fd));
    if (!rateLimit(`thread:${me.id}`, 5, 10 * 60_000)) fail("You're starting threads very quickly. Wait a few minutes.");
    const cat = await one("SELECT id FROM forum_categories WHERE id = $1", [input.categoryId]);
    if (!cat) fail("That category no longer exists.");
    const tags = input.tags
      .split(",")
      .map((t) => t.trim().slice(0, 24))
      .filter(Boolean)
      .slice(0, 5);

    const threadId = await transaction(async (tx) => {
      const t = await tx.query(
        "INSERT INTO forum_threads (category_id, title, author_user_id, tags) VALUES ($1, $2, $3, $4) RETURNING id",
        [input.categoryId, input.title, me.id, JSON.stringify(tags)]
      );
      await tx.query("INSERT INTO forum_posts (thread_id, author_user_id, body) VALUES ($1, $2, $3)", [
        t.rows[0].id,
        me.id,
        input.body
      ]);
      return t.rows[0].id as number;
    });
    refreshAll();
    redirect(`/forum/thread/${threadId}`);
  });
}

export async function replyToThread(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    const input = z.object({ threadId: id, body }).parse(formObject(fd));
    if (!rateLimit(`post:${me.id}`, 10, 60_000)) fail("You're posting very quickly. Wait a moment.");
    const thread = await one<{ locked: boolean; title: string; author_user_id: number | null }>(
      "SELECT locked, title, author_user_id FROM forum_threads WHERE id = $1",
      [input.threadId]
    );
    if (!thread) fail("That thread no longer exists.");
    if (thread.locked && !can(me, PERMISSIONS.FORUMS_MANAGE)) fail("This thread is locked.");
    await query("INSERT INTO forum_posts (thread_id, author_user_id, body) VALUES ($1, $2, $3)", [
      input.threadId,
      me.id,
      input.body
    ]);
    await query("UPDATE forum_threads SET last_post_at = now() WHERE id = $1", [input.threadId]);
    if (thread.author_user_id && thread.author_user_id !== me.id) {
      await notify(
        thread.author_user_id,
        "forum.reply",
        `${me.displayName} replied to “${thread.title}”`,
        null,
        `/forum/thread/${input.threadId}`
      );
    }
    refreshAll();
    return "Reply posted.";
  });
}

export async function editPost(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    const input = z.object({ postId: id, body }).parse(formObject(fd));
    const post = await one<{ author_user_id: number | null }>("SELECT author_user_id FROM forum_posts WHERE id = $1", [
      input.postId
    ]);
    if (!post) fail("That post no longer exists.");
    const mod = can(me, PERMISSIONS.FORUMS_MANAGE);
    if (post.author_user_id !== me.id && !mod) fail("You can only edit your own posts.");
    await query("UPDATE forum_posts SET body = $1 WHERE id = $2", [input.body, input.postId]);
    if (post.author_user_id !== me.id) await audit(me.id, "forum.post.edit", "forum_post", input.postId);
    refreshAll();
    return "Post updated.";
  });
}

export async function deletePost(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    const postId = id.parse(fd.get("postId"));
    const post = await one<{ author_user_id: number | null; thread_id: number; first: boolean }>(
      `SELECT p.author_user_id, p.thread_id,
              p.id = (SELECT id FROM forum_posts WHERE thread_id = p.thread_id ORDER BY created_at, id LIMIT 1) AS first
       FROM forum_posts p WHERE p.id = $1`,
      [postId]
    );
    if (!post) fail("That post no longer exists.");
    const mod = can(me, PERMISSIONS.FORUMS_MANAGE);
    if (post.author_user_id !== me.id && !mod) fail("You can only delete your own posts.");
    if (post.first) fail("This is the opening post. Delete the whole thread instead.");
    await query("DELETE FROM forum_posts WHERE id = $1", [postId]);
    await audit(me.id, "forum.post.delete", "forum_post", postId, { thread: post.thread_id });
    refreshAll();
    return "Post deleted.";
  });
}

export async function moderateThread(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.FORUMS_MANAGE);
    const input = z
      .object({ threadId: id, pinned: checkbox, locked: checkbox, categoryId: id })
      .parse(formObject(fd));
    await query("UPDATE forum_threads SET pinned = $1, locked = $2, category_id = $3 WHERE id = $4", [
      input.pinned,
      input.locked,
      input.categoryId,
      input.threadId
    ]);
    await audit(me.id, "forum.thread.moderate", "forum_thread", input.threadId, input);
    refreshAll();
    return "Thread updated.";
  });
}

export async function deleteThread(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor();
    const threadId = id.parse(fd.get("threadId"));
    const t = await one<{ author_user_id: number | null; category_id: number; title: string; replies: number }>(
      `SELECT author_user_id, category_id, title,
              (SELECT COUNT(*)::int - 1 FROM forum_posts WHERE thread_id = t.id) AS replies
       FROM forum_threads t WHERE id = $1`,
      [threadId]
    );
    if (!t) fail("That thread no longer exists.");
    const mod = can(me, PERMISSIONS.FORUMS_MANAGE);
    // Authors can withdraw their own thread until someone replies.
    if (!mod && !(t.author_user_id === me.id && t.replies === 0)) fail("Only moderators can delete this thread.");
    await query("DELETE FROM forum_threads WHERE id = $1", [threadId]);
    await audit(me.id, "forum.thread.delete", "forum_thread", threadId, { title: t.title });
    refreshAll();
    redirect(`/forum/${t.category_id}`);
  });
}

// ---- Categories (staff) --------------------------------------------------

export async function saveCategory(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.FORUMS_MANAGE);
    const input = z
      .object({
        id: z.union([z.literal(""), id]).default(""),
        name: text(60, "Name"),
        description: optionalText(200),
        position
      })
      .parse(formObject(fd));
    if (input.id) {
      await query("UPDATE forum_categories SET name = $1, description = $2, position = $3 WHERE id = $4", [
        input.name,
        input.description,
        input.position,
        input.id
      ]);
      await audit(me.id, "forum.category.update", "forum_category", input.id, { name: input.name });
    } else {
      const row = await one<{ id: number }>(
        "INSERT INTO forum_categories (name, description, position) VALUES ($1, $2, $3) RETURNING id",
        [input.name, input.description, input.position]
      );
      await audit(me.id, "forum.category.create", "forum_category", row!.id, { name: input.name });
    }
    refreshAll();
    return input.id ? "Category saved." : "Category created.";
  });
}

export async function deleteCategory(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.FORUMS_MANAGE);
    const catId = id.parse(fd.get("id"));
    await query("DELETE FROM forum_categories WHERE id = $1", [catId]);
    await audit(me.id, "forum.category.delete", "forum_category", catId);
    refreshAll();
    return "Category deleted.";
  });
}
