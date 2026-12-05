import type { Metadata } from "next";
import Link from "next/link";
import { Empty, PageTitle, formatDate } from "@/components/ui";
import { query } from "@/lib/db";

export const metadata: Metadata = { title: "Forums" };

export default async function ForumPage() {
  const cats = await query<{
    id: number;
    name: string;
    description: string | null;
    threads: number;
    posts: number;
    last_title: string | null;
    last_id: number | null;
    last_at: Date | null;
  }>(
    `SELECT c.id, c.name, c.description,
            (SELECT COUNT(*)::int FROM forum_threads t WHERE t.category_id = c.id) AS threads,
            (SELECT COUNT(*)::int FROM forum_posts p JOIN forum_threads t ON t.id = p.thread_id WHERE t.category_id = c.id) AS posts,
            l.title AS last_title, l.id AS last_id, l.last_post_at AS last_at
     FROM forum_categories c
     LEFT JOIN LATERAL (SELECT id, title, last_post_at FROM forum_threads WHERE category_id = c.id ORDER BY last_post_at DESC LIMIT 1) l ON true
     ORDER BY c.position, c.id`
  );

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
      <PageTitle title="Forums" lead="Talk about the games, recruit for your unit, or ask the studio a question." />
      {cats.length === 0 ? (
        <div className="mt-10">
          <Empty title="No categories yet">Staff can add categories from the dashboard.</Empty>
        </div>
      ) : (
        <ul className="mt-10 divide-y divide-line border-y border-line">
          {cats.map((c) => (
            <li key={c.id} className="grid gap-3 py-6 sm:grid-cols-[1fr_7rem_16rem] sm:items-center">
              <div>
                <h2 className="text-2xl">
                  <Link href={`/forum/${c.id}`} className="hover:text-sea">
                    {c.name}
                  </Link>
                </h2>
                {c.description && <p className="mt-1 text-muted">{c.description}</p>}
              </div>
              <p className="text-sm text-muted sm:text-right">
                <span className="font-semibold tabular-nums text-ink">{c.threads}</span> threads
                <br className="hidden sm:block" /> <span className="tabular-nums">{c.posts}</span> posts
              </p>
              <div className="min-w-0 text-sm">
                {c.last_id ? (
                  <>
                    <Link href={`/forum/thread/${c.last_id}`} className="block truncate hover:text-sea">
                      {c.last_title}
                    </Link>
                    <span className="text-muted">{formatDate(c.last_at, true)}</span>
                  </>
                ) : (
                  <span className="text-muted">No threads yet</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
