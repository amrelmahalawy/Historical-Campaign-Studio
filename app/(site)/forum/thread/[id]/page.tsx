import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { LockIcon } from "@/components/icons";
import { Markdown } from "@/components/markdown";
import { Avatar, Checkbox, Field, RoleChip, Select, Textarea, formatDate } from "@/components/ui";
import { deletePost, deleteThread, moderateThread, replyToThread } from "@/lib/actions/forum";
import { can, getCurrentUser } from "@/lib/auth";
import { one, query } from "@/lib/db";
import { PERMISSIONS } from "@/lib/permissions";

type Thread = {
  id: number;
  title: string;
  pinned: boolean;
  locked: boolean;
  category_id: number;
  category: string;
  author_user_id: number | null;
};

async function load(raw: string) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) return null;
  return one<Thread>(
    `SELECT t.id, t.title, t.pinned, t.locked, t.category_id, c.name AS category, t.author_user_id
     FROM forum_threads t JOIN forum_categories c ON c.id = t.category_id WHERE t.id = $1`,
    [id]
  );
}

export async function generateMetadata({ params }: PageProps<"/forum/thread/[id]">): Promise<Metadata> {
  return { title: (await load((await params).id))?.title || "Thread" };
}

export default async function ThreadPage({ params }: PageProps<"/forum/thread/[id]">) {
  const thread = await load((await params).id);
  if (!thread) notFound();
  const [me, posts, cats] = await Promise.all([
    getCurrentUser(),
    query<{ id: number; body: string; created_at: Date; author_id: number | null; author: string | null; avatar: string | null; role: string | null; role_color: string | null }>(
      `SELECT p.id, p.body, p.created_at, u.id AS author_id, u.display_name AS author, u.avatar_url AS avatar,
              r.name AS role, r.color AS role_color
       FROM forum_posts p LEFT JOIN users u ON u.id = p.author_user_id
       LEFT JOIN LATERAL (SELECT r.name, r.color FROM roles r JOIN user_roles ur ON ur.role_id = r.id
                          WHERE ur.user_id = u.id ORDER BY r.position DESC LIMIT 1) r ON true
       WHERE p.thread_id = $1 ORDER BY p.created_at, p.id`,
      [thread.id]
    ),
    query<{ id: number; name: string }>("SELECT id, name FROM forum_categories ORDER BY position, id")
  ]);
  const mod = can(me, PERMISSIONS.FORUMS_MANAGE);
  const canReply = me && (!thread.locked || mod);
  const authorCanWithdraw = me && thread.author_user_id === me.id && posts.length === 1;

  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/forum" className="hover:text-ink">
          Forums
        </Link>
        {" / "}
        <Link href={`/forum/${thread.category_id}`} className="hover:text-ink">
          {thread.category}
        </Link>
      </nav>
      <h1 className="mt-2 flex items-center gap-3 text-4xl sm:text-5xl">
        {thread.locked && <LockIcon size={26} className="shrink-0 text-muted" aria-label="Locked" />}
        {thread.title}
      </h1>

      <ol className="mt-8 space-y-6">
        {posts.map((p, i) => (
          <li key={p.id} id={`post-${p.id}`} className="scroll-mt-24 rounded-lg border border-line bg-raised">
            <header className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
              <Avatar src={p.avatar} name={p.author || "?"} size={34} />
              <div className="min-w-0 flex-1">
                {p.author_id ? (
                  <Link href={`/profile/${p.author_id}`} className="font-medium hover:text-sea">
                    {p.author}
                  </Link>
                ) : (
                  <span className="font-medium text-muted">Former member</span>
                )}
                <p className="text-sm text-muted">
                  <a href={`#post-${p.id}`}>{formatDate(p.created_at, true)}</a>
                  {i === 0 && ", opening post"}
                </p>
              </div>
              {p.role && <RoleChip name={p.role} color={p.role_color || "#2F5D6E"} />}
            </header>
            <div className="px-5 py-4">
              <Markdown source={p.body} />
            </div>
            {me && i > 0 && (mod || p.author_id === me.id) && (
              <footer className="border-t border-line px-5 py-2 text-right">
                <ActionForm action={deletePost} confirm="Delete this post?">
                  <input type="hidden" name="postId" value={p.id} />
                  <SubmitButton variant="ghost" size="sm" pendingLabel="Deleting…">
                    Delete
                  </SubmitButton>
                </ActionForm>
              </footer>
            )}
          </li>
        ))}
      </ol>

      <section className="mt-10 border-t border-line pt-8">
        {canReply ? (
          <ActionForm action={replyToThread} resetOnSuccess className="space-y-3">
            <input type="hidden" name="threadId" value={thread.id} />
            <Field label="Your reply" hint="Markdown works. Be decent; moderators can remove posts.">
              <Textarea name="body" rows={6} maxLength={10000} required />
            </Field>
            <SubmitButton pendingLabel="Posting…">Post reply</SubmitButton>
          </ActionForm>
        ) : me ? (
          <p className="text-muted">This thread is locked. Only moderators can reply.</p>
        ) : (
          <p className="text-muted">
            <a href={`/login?next=/forum/thread/${thread.id}`} className="text-sea underline underline-offset-4">
              Sign in
            </a>{" "}
            to reply.
          </p>
        )}
      </section>

      {(mod || authorCanWithdraw) && (
        <section className="mt-10 rounded-lg border border-dashed border-line p-5">
          <h2 className="text-xl">{mod ? "Moderation" : "Your thread"}</h2>
          {mod && (
            <ActionForm action={moderateThread} className="mt-4 flex flex-wrap items-end gap-5">
              <input type="hidden" name="threadId" value={thread.id} />
              <Checkbox name="pinned" defaultChecked={thread.pinned} label="Pinned to the top" />
              <Checkbox name="locked" defaultChecked={thread.locked} label="Locked" />
              <Field label="Category" className="min-w-48">
                <Select name="categoryId" defaultValue={thread.category_id}>
                  {cats.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <SubmitButton variant="quiet">Save</SubmitButton>
            </ActionForm>
          )}
          <ActionForm action={deleteThread} confirm="Delete this whole thread and every reply? This can't be undone." className="mt-4">
            <input type="hidden" name="threadId" value={thread.id} />
            <SubmitButton variant="danger" size="sm" pendingLabel="Deleting…">
              Delete thread
            </SubmitButton>
          </ActionForm>
        </section>
      )}
    </div>
  );
}
