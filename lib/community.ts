import "server-only";
import { query } from "@/lib/db";

/** Announcements are for members: callers check the visitor is signed in before showing these. */
export async function latestAnnouncements(limit: number) {
  return query<{ id: number; title: string; body: string; pinned: boolean; created_at: Date; author: string | null }>(
    `SELECT a.id, a.title, a.body, a.pinned, a.created_at, u.display_name AS author
     FROM announcements a LEFT JOIN users u ON u.id = a.author_user_id
     ORDER BY a.pinned DESC, a.created_at DESC LIMIT $1`,
    [limit]
  );
}

/** The forum threads with the most recent posts. */
export async function latestThreads(limit: number) {
  return query<{ id: number; title: string; category: string; last_post_at: Date; replies: number }>(
    `SELECT t.id, t.title, c.name AS category, t.last_post_at,
            GREATEST((SELECT COUNT(*)::int FROM forum_posts p WHERE p.thread_id = t.id) - 1, 0) AS replies
     FROM forum_threads t JOIN forum_categories c ON c.id = t.category_id
     ORDER BY t.last_post_at DESC LIMIT $1`,
    [limit]
  );
}

/** Newest members on the roll: public directory fields only (name, avatar, joined). */
export async function newestPlayers(limit: number) {
  return query<{ id: number; display_name: string; avatar_url: string | null; created_at: Date }>(
    "SELECT id, display_name, avatar_url, created_at FROM users ORDER BY created_at DESC, id DESC LIMIT $1",
    [limit]
  );
}

/** "First line of the Markdown, as plain text", for one-line summaries. */
export function plainSummary(markdown: string, max = 180): string {
  const para = markdown
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .find((p) => p && !p.startsWith("#") && !p.startsWith("!["));
  const text = (para ?? "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^[-*+]\s+/gm, "")
    .replace(/[#*_>`~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max - 1).replace(/\s+\S*$/, "")}…` : text;
}
