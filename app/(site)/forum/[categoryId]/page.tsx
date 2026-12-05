import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { LockIcon, PinIcon } from "@/components/icons";
import { Empty, Field, Input, Textarea, buttonClass, formatDate } from "@/components/ui";
import { createThread } from "@/lib/actions/forum";
import { getCurrentUser } from "@/lib/auth";
import { one, query } from "@/lib/db";

async function load(raw: string) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) return null;
  return one<{ id: number; name: string; description: string | null }>("SELECT id, name, description FROM forum_categories WHERE id = $1", [id]);
}

export async function generateMetadata({ params }: PageProps<"/forum/[categoryId]">): Promise<Metadata> {
  return { title: (await load((await params).categoryId))?.name || "Forum" };
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/forum/[categoryId]">) {
  const cat = await load((await params).categoryId);
  if (!cat) notFound();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const PER = 30;

  const [me, threads, total] = await Promise.all([
    getCurrentUser(),
    query<{
      id: number;
      title: string;
      pinned: boolean;
      locked: boolean;
      tags: string[];
      last_post_at: Date;
      author: string | null;
      replies: number;
    }>(
      `SELECT t.id, t.title, t.pinned, t.locked, t.tags, t.last_post_at, u.display_name AS author,
              (SELECT COUNT(*)::int - 1 FROM forum_posts p WHERE p.thread_id = t.id) AS replies
       FROM forum_threads t LEFT JOIN users u ON u.id = t.author_user_id
       WHERE t.category_id = $1 ORDER BY t.pinned DESC, t.last_post_at DESC LIMIT $2 OFFSET $3`,
      [cat.id, PER, (page - 1) * PER]
    ),
    one<{ n: number }>("SELECT COUNT(*)::int AS n FROM forum_threads WHERE category_id = $1", [cat.id])
  ]);
  const pages = Math.max(1, Math.ceil(total!.n / PER));

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
      <Link href="/forum" className="text-sm text-muted hover:text-ink">
        Forums
      </Link>
      <h1 className="mt-1 text-5xl">{cat.name}</h1>
      {cat.description && <p className="mt-2 text-lg text-muted">{cat.description}</p>}

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_20rem]">
        <section aria-label="Threads">
          {threads.length === 0 ? (
            <Empty title="No threads yet">Start the first conversation in this category.</Empty>
          ) : (
            <ul className="divide-y divide-line border-y border-line">
              {threads.map((t) => (
                <li key={t.id} className="flex items-start gap-4 py-4">
                  <div className="min-w-0 flex-1">
                    <Link href={`/forum/thread/${t.id}`} className="flex items-center gap-2 font-display text-xl hover:text-sea">
                      {t.pinned && <PinIcon size={16} className="shrink-0 text-signal" aria-label="Pinned" />}
                      {t.locked && <LockIcon size={15} className="shrink-0 text-muted" aria-label="Locked" />}
                      <span className="truncate">{t.title}</span>
                    </Link>
                    <p className="mt-0.5 text-sm text-muted">
                      {t.author || "Former member"}, last post {formatDate(t.last_post_at, true)}
                    </p>
                    {t.tags.length > 0 && (
                      <ul className="mt-1.5 flex flex-wrap gap-1.5">
                        {t.tags.map((tag) => (
                          <li key={tag} className="rounded border border-line px-1.5 text-xs text-muted">
                            {tag}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <span className="shrink-0 text-sm tabular-nums text-muted">
                    {t.replies} {t.replies === 1 ? "reply" : "replies"}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {pages > 1 && (
            <nav aria-label="Pages" className="mt-6 flex gap-2">
              {page > 1 && (
                <Link href={`?page=${page - 1}`} className={buttonClass("quiet", "sm")}>
                  Newer
                </Link>
              )}
              <span className="px-2 py-1 text-sm text-muted">
                Page {page} of {pages}
              </span>
              {page < pages && (
                <Link href={`?page=${page + 1}`} className={buttonClass("quiet", "sm")}>
                  Older
                </Link>
              )}
            </nav>
          )}
        </section>

        <aside>
          <h2 className="text-2xl">Start a thread</h2>
          {me ? (
            <ActionForm action={createThread} className="mt-4 space-y-4">
              <input type="hidden" name="categoryId" value={cat.id} />
              <Field label="Title">
                <Input name="title" maxLength={120} required />
              </Field>
              <Field label="Post" hint="Markdown works: **bold**, *italic*, [links](https://…), lists.">
                <Textarea name="body" rows={7} maxLength={10000} required />
              </Field>
              <Field label="Tags" hint="Optional, separated by commas.">
                <Input name="tags" maxLength={200} placeholder="recruitment, pacific" />
              </Field>
              <SubmitButton pendingLabel="Posting…">Post thread</SubmitButton>
            </ActionForm>
          ) : (
            <p className="mt-3 text-muted">
              <a href={`/login?next=/forum/${cat.id}`} className="text-sea underline underline-offset-4">
                Sign in
              </a>{" "}
              to start a thread.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
