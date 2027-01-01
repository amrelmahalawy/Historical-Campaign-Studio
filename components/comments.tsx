"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { addComment, deleteComment, loadComments, removeComment, report } from "@/lib/actions/social";
import type { CommentPage, CommentView } from "@/lib/social/queries";
import { BODY_LIMITS } from "@/lib/social/rules";
import { PostText } from "./post-text";
import { ReasonDialog } from "./reason-dialog";
import { Avatar, Button, cx } from "./ui";

/**
 * One level of comments under a post, oldest first. The newest page loads when first opened
 * (or comes already loaded on a post's own page); "Show older comments" pages back by cursor.
 * Members comment; a comment's author deletes it; moderators remove it with a reason; anyone
 * signed in may report someone else's. One status region announces what happened.
 */
export function Comments({
  postId,
  initial,
  signedIn,
  open,
  onCount
}: {
  postId: number;
  initial?: CommentPage;
  signedIn: boolean;
  open: boolean;
  /** The visible count changed (a comment added, deleted or removed). */
  onCount?: (delta: number) => void;
}) {
  const [items, setItems] = useState<CommentView[] | null>(initial?.comments ?? null);
  const [older, setOlder] = useState<string | null>(initial?.older ?? null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [text, setText] = useState("");
  const [pending, start] = useTransition();
  const fieldId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const max = BODY_LIMITS.comment;
  const used = [...text].length;

  useEffect(() => {
    if (!open || items !== null) return;
    let live = true;
    void loadComments(postId).then((r) => {
      if (!live) return;
      if (r.ok) {
        setItems(r.data.comments);
        setOlder(r.data.older);
      } else setError(r.error);
    });
    return () => {
      live = false;
    };
  }, [open, items, postId]);

  if (!open) return null;

  const replace = (id: number, next: CommentView | null) => setItems((cur) => (cur ?? []).flatMap((c) => (c.id === id ? (next ? [next] : []) : [c])));
  // After a comment's controls go away, keep focus on something sensible.
  const focusComment = (id: number) => requestAnimationFrame(() => document.getElementById(`comment-${id}`)?.focus());
  const focusList = () => requestAnimationFrame(() => listRef.current?.focus());

  return (
    <div className="post-comments">
      {older && (
        <button
          type="button"
          className="post-action mb-3"
          aria-disabled={pending || undefined}
          onClick={() => {
            if (pending) return;
            start(async () => {
              const r = await loadComments(postId, older);
              if (!r.ok) return setError(r.error);
              setItems((cur) => [...r.data.comments, ...(cur ?? []).filter((c) => !r.data.comments.some((n) => n.id === c.id))]);
              setOlder(r.data.older);
              setStatus(`${r.data.comments.length} older comments shown.`);
            });
          }}
        >
          Show older comments
        </button>
      )}
      {items === null && !error && <p className="text-sm text-muted">Loading comments…</p>}
      {error && (
        <p role="alert" className="text-sm text-alert">
          {error}
        </p>
      )}
      <div ref={listRef} tabIndex={-1} className="outline-none">
        {items && items.length === 0 && <p className="text-sm text-muted">No comments yet.</p>}
        {items && items.length > 0 && (
          <ol className="space-y-3" aria-label="Comments">
            {items.map((c) => (
              <li key={c.id} id={`comment-${c.id}`} tabIndex={-1} className={cx("post-comment", c.removedAt && "is-removed")}>
                <Link href={`/profile/${c.authorId}`} className="shrink-0 rounded-full" tabIndex={-1} aria-hidden>
                  <Avatar src={c.authorAvatar} name={c.authorName} size={28} />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="text-sm">
                    <Link href={`/profile/${c.authorId}`} className="font-semibold hover:underline">
                      {c.authorName}
                    </Link>{" "}
                    <span className="text-muted">
                      <time dateTime={c.createdAt}>{c.when}</time>
                    </span>
                  </p>
                  {c.removedAt && (
                    <p className="post-removed-note">
                      Removed by a moderator{c.removedReason ? `: ${c.removedReason}` : ""}.{" "}
                      {c.canDelete ? "Only you and moderators see it." : "Only its author and moderators see it."}
                    </p>
                  )}
                  <PostText text={c.body} className="mt-0.5 text-[0.95rem]" />
                  <div className="mt-1 flex flex-wrap gap-x-3">
                    {c.canDelete && (
                      <button
                        type="button"
                        className="post-action"
                        aria-disabled={pending || undefined}
                        onClick={() => {
                          if (pending || !window.confirm("Delete this comment?")) return;
                          start(async () => {
                            const r = await deleteComment(c.id);
                            if (!r.ok) return setError(r.error);
                            replace(c.id, null);
                            if (!c.removedAt) onCount?.(-1);
                            setStatus("Comment deleted.");
                            focusList();
                          });
                        }}
                      >
                        Delete
                      </button>
                    )}
                    {c.canReport && !c.canModerate && (
                      <ReasonDialog
                        label={c.reported ? "Reported" : "Report"}
                        disabled={c.reported}
                        title="Report this comment"
                        lead="Tell the moderators what's wrong with it. They'll see your name and the reason."
                        submitLabel="Send report"
                        pendingLabel="Sending…"
                        onSubmit={async (reason) => {
                          const r = await report("comment", c.id, reason);
                          if (!r.ok) return r.error;
                          replace(c.id, { ...c, reported: true });
                          setStatus(r.message ?? "Reported.");
                          return null;
                        }}
                      />
                    )}
                    {c.canModerate && (
                      <ReasonDialog
                        label="Remove"
                        danger
                        title="Remove this comment"
                        lead="It disappears for everyone but its author and moderators. Its author is told the reason."
                        submitLabel="Remove comment"
                        pendingLabel="Removing…"
                        onSubmit={async (reason) => {
                          const r = await removeComment(c.id, reason);
                          if (!r.ok) return r.error;
                          replace(c.id, r.data);
                          onCount?.(-1);
                          setStatus(r.message ?? "Comment removed.");
                          focusComment(c.id);
                          return null;
                        }}
                      />
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>

      {signedIn ? (
        <form
          className="mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (pending) return;
            setError("");
            start(async () => {
              const r = await addComment(postId, text);
              if (!r.ok) return setError(r.error);
              setItems((cur) => [...(cur ?? []), r.data]);
              setText("");
              onCount?.(1);
              setStatus("Comment posted.");
            });
          }}
        >
          <label htmlFor={fieldId} className="sr-only">
            Write a comment
          </label>
          <textarea
            id={fieldId}
            className="field-input"
            rows={2}
            placeholder="Write a comment"
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-describedby={`${fieldId}-n`}
          />
          <div className="mt-2 flex items-center justify-between gap-3">
            <span id={`${fieldId}-n`} className={cx("text-xs", used > max ? "text-alert" : "text-muted")}>
              {used} of {max.toLocaleString("en")}
            </span>
            <Button type="submit" size="sm" variant="sea" disabled={pending || !text.trim() || used > max}>
              {pending ? "Posting…" : "Comment"}
            </Button>
          </div>
        </form>
      ) : (
        <p className="mt-3 text-sm text-muted">
          <a href={`/login?next=${encodeURIComponent(`/posts/${postId}`)}`} className="underline underline-offset-4 hover:text-ink">
            Sign in
          </a>{" "}
          to comment.
        </p>
      )}
      {/* The one live region for this post's comments. */}
      <p role="status" className="sr-only">
        {status}
      </p>
    </div>
  );
}
