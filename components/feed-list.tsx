"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { morePosts } from "@/lib/actions/social";
import type { PostCardData } from "@/lib/social/queries";
import { PostCard, cardSignature } from "./post-card";
import { Button } from "./ui";

type Scope = "everyone" | "following" | `author:${number}`;

/**
 * A feed: the first page rendered on the server, then "Load more" fetches the next page by
 * cursor (created_at, id), never by offset.
 *
 * - When the server sends a first page with different posts (someone posted, or a post was
 *   deleted), the loaded pages start over from it, so nothing shows twice. A refresh with the
 *   same posts (a reaction, an edit) keeps what was loaded.
 * - Cards edited, removed or deleted are updated here at once, wherever they are in the list.
 *   A local copy only stands until the server sends a newer one of that post (after a refresh).
 * - After a delete, focus moves to the next card, or to the list's heading if it was the last.
 */
export function FeedList({
  scope,
  posts,
  next,
  signedIn,
  showAuthor = true,
  empty
}: {
  scope: Scope;
  posts: PostCardData[];
  next: string | null;
  signedIn: boolean;
  showAuthor?: boolean;
  empty: React.ReactNode;
}) {
  const [more, setMore] = useState<PostCardData[]>([]);
  const [cursor, setCursor] = useState(next);
  // Local changes: a newer copy of a card (with the server copy it replaced), or null once deleted.
  const [local, setLocal] = useState<Record<number, { card: PostCardData; base: string } | null>>({});
  const headingId = useId();
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const firstIds = posts.map((p) => p.id).join(",");

  useEffect(() => {
    setMore([]);
    setCursor(next);
    setError("");
    setLocal({});
    // Only when the first page's posts change, not on every refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firstIds]);

  const source = [...posts, ...more.filter((m) => !posts.some((p) => p.id === m.id))];
  const all = source
    .map((p) => {
      if (!(p.id in local)) return p;
      const l = local[p.id];
      // Deleted stays deleted; an edited copy gives way once the server's copy has moved on.
      return l === null ? null : l.base === cardSignature(p) ? l.card : p;
    })
    .filter((p): p is PostCardData => p !== null);

  const deleted = (postId: number) => {
    const at = all.findIndex((p) => p.id === postId);
    const next = all[at + 1] ?? null;
    setLocal((cur) => ({ ...cur, [postId]: null }));
    requestAnimationFrame(() => (next ? document.getElementById(`post-${next.id}`) : document.getElementById(headingId))?.focus());
  };

  const heading = (
    <h2 id={headingId} tabIndex={-1} className="sr-only">
      Posts
    </h2>
  );
  if (all.length === 0)
    return (
      <>
        {heading}
        {empty}
      </>
    );

  return (
    <div>
      {heading}
      <ol className="post-list" aria-labelledby={headingId}>
        {all.map((p) => (
          <li key={p.id}>
            <PostCard
              post={p}
              signedIn={signedIn}
              showAuthor={showAuthor}
              onChanged={(fresh) => {
                const server = source.find((s) => s.id === fresh.id);
                setLocal((cur) => ({ ...cur, [fresh.id]: { card: fresh, base: server ? cardSignature(server) : "" } }));
              }}
              onDeleted={deleted}
            />
          </li>
        ))}
      </ol>
      {error && (
        <p role="alert" className="mt-3 text-sm text-alert">
          {error}
        </p>
      )}
      {cursor ? (
        <div className="mt-6 flex justify-center">
          <Button
            type="button"
            aria-disabled={pending || undefined}
            onClick={() => {
              if (pending) return;
              start(async () => {
                setError("");
                const r = await morePosts(scope, cursor);
                if (!r.ok) return setError(r.error);
                setMore((cur) => [...cur, ...r.data.posts]);
                setCursor(r.data.next);
              });
            }}
          >
            {pending ? "Loading…" : "Load more"}
          </Button>
        </div>
      ) : (
        all.length > 3 && <p className="mt-6 text-center text-sm text-muted">That's everything.</p>
      )}
    </div>
  );
}
