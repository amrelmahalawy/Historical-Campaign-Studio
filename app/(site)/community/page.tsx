import type { Metadata } from "next";
import Link from "next/link";
import { Avatar, PageTitle, formatDate } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { latestAnnouncements, latestThreads, newestPlayers, plainSummary } from "@/lib/community";
import { latestPublicPosts } from "@/lib/social/queries";
import { excerpt } from "@/lib/social/rules";

export const metadata: Metadata = {
  title: "Community",
  description: "Members' posts, announcements from staff, the forums and the roll of players."
};

function Heading({ id, title, href, more }: { id: string; title: string; href: string; more: string }) {
  return (
    <div className="ruled flex items-baseline justify-between gap-4">
      <h2 id={id} className="text-3xl">
        <Link href={href} className="hover:text-sea">
          {title}
        </Link>
      </h2>
      <Link href={href} className="text-sea underline-offset-4 hover:underline">
        {more}
      </Link>
    </div>
  );
}

export default async function CommunityPage() {
  const me = await getCurrentUser();
  const [notes, threads, players, posts] = await Promise.all([
    me ? latestAnnouncements(3) : Promise.resolve([]),
    latestThreads(5),
    newestPlayers(8),
    latestPublicPosts(4)
  ]);

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <PageTitle title="Community" lead="What members are posting, orders and news from staff, talk on the forums, and everyone on the roll." />

      <div className="mt-12 grid gap-14 lg:grid-cols-2">
        <section aria-labelledby="c-feed" className="lg:col-span-2">
          <Heading id="c-feed" title="Feed" href="/feed" more="Open the feed" />
          {posts.length === 0 ? (
            <p className="mt-4 text-muted">
              No posts yet.{" "}
              {me ? (
                <Link href="/feed" className="text-sea underline underline-offset-4">
                  Write the first one
                </Link>
              ) : (
                <a href="/login?next=/feed" className="text-sea underline underline-offset-4">
                  Sign in to post
                </a>
              )}
              .
            </p>
          ) : (
            <ol className="mt-2 grid gap-x-10 divide-y divide-line md:grid-cols-2 md:divide-y-0">
              {posts.map((p) => (
                <li key={p.id} className="flex gap-3 py-4">
                  <Avatar src={p.authorAvatar} name={p.authorName} size={32} />
                  <div className="min-w-0">
                    <p className="text-sm text-muted">
                      <Link href={`/profile/${p.authorId}`} className="font-medium text-ink hover:text-sea">
                        {p.authorName}
                      </Link>{" "}
                      · <time dateTime={p.createdAt}>{formatDate(p.createdAt)}</time>
                    </p>
                    <Link href={`/posts/${p.id}`} className="mt-0.5 block hover:text-sea">
                      {excerpt(p.body, 140) || (p.images.length === 1 ? "An image" : `${p.images.length} images`)}
                    </Link>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section aria-labelledby="c-announcements" className="lg:col-span-2">
          <Heading id="c-announcements" title="Announcements" href="/announcements" more="All announcements" />
          {!me ? (
            <p className="mt-4 text-muted">
              Announcements are for members.{" "}
              <a href="/login?next=/announcements" className="text-sea underline underline-offset-4">
                Sign in with Discord
              </a>{" "}
              to read them.
            </p>
          ) : notes.length === 0 ? (
            <p className="mt-4 text-muted">Nothing posted yet.</p>
          ) : (
            <ol className="mt-2 grid gap-x-10 divide-y divide-line md:grid-cols-3 md:divide-y-0">
              {notes.map((a) => (
                <li key={a.id} className="py-4">
                  <p className="text-sm text-muted">
                    {a.pinned && "Pinned · "}
                    <time dateTime={a.created_at.toISOString()}>{formatDate(a.created_at)}</time>
                  </p>
                  <h3 className="mt-1 text-xl">
                    <Link href={`/announcements#announcement-${a.id}`} className="hover:text-sea">
                      {a.title}
                    </Link>
                  </h3>
                  {plainSummary(a.body) && <p className="mt-1 line-clamp-3 text-[0.95rem] text-muted">{plainSummary(a.body)}</p>}
                </li>
              ))}
            </ol>
          )}
        </section>

        <section aria-labelledby="c-forums">
          <Heading id="c-forums" title="Forums" href="/forum" more="All forums" />
          {threads.length === 0 ? (
            <p className="mt-4 text-muted">No threads yet. Start one on the forums.</p>
          ) : (
            <ol className="mt-2 divide-y divide-line">
              {threads.map((t) => (
                <li key={t.id}>
                  <Link href={`/forum/thread/${t.id}`} className="group block py-3">
                    <span className="block font-medium group-hover:text-sea">{t.title}</span>
                    <span className="text-sm text-muted">
                      {t.category} · {t.replies} {t.replies === 1 ? "reply" : "replies"} · last post {formatDate(t.last_post_at)}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section aria-labelledby="c-players">
          <Heading id="c-players" title="Players" href="/players" more="All players" />
          {players.length === 0 ? (
            <p className="mt-4 text-muted">Nobody has enlisted yet.</p>
          ) : (
            <>
              <p className="mt-3 text-sm text-muted">Newest on the roll</p>
              <ul className="mt-1 grid gap-x-6 sm:grid-cols-2">
                {players.map((p) => (
                  <li key={p.id} className="border-b border-line">
                    <Link href={`/profile/${p.id}`} className="flex items-center gap-3 py-2.5 hover:text-sea">
                      <Avatar src={p.avatar_url} name={p.display_name} size={32} />
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{p.display_name}</span>
                        <span className="block text-sm text-muted">Joined {formatDate(p.created_at)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
