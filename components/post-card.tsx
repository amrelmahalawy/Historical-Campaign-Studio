"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { ActionForm, SubmitButton } from "./action-form";
import { Comments } from "./comments";
import { ImageDrop } from "./image-drop";
import { RemoveImageNote } from "./image-use";
import { Lightbox } from "./lightbox";
import { PostText } from "./post-text";
import { REACTION_GLYPHS } from "./reaction-icons";
import { ReasonDialog } from "./reason-dialog";
import { Avatar, cx } from "./ui";
import { deletePost, editPost, postCard, react, removePost, report } from "@/lib/actions/social";
import type { CommentPage, PostCardData } from "@/lib/social/queries";
import { BODY_LIMITS, MAX_POST_IMAGES, REACTION_KINDS, REACTION_LABELS, type ReactionKind } from "@/lib/social/rules";

/**
 * One post: author line, text with links, up to four images, the four reactions as toggle
 * buttons with counts, comments, and what this viewer may do (edit for 15 minutes, delete,
 * report, or remove as a moderator). A removed post shows to its author and moderators only,
 * marked with the reason.
 *
 * `onChanged` and `onDeleted` let a feed update the card in place after an edit, a removal or a
 * delete, even for posts loaded with "Load more". On a post's own page (`standalone`), deleting
 * goes to the author's record instead.
 */
export function PostCard({
  post,
  signedIn,
  commentsOpen = false,
  initialComments,
  showAuthor = true,
  standalone = false,
  onChanged,
  onDeleted
}: {
  post: PostCardData;
  signedIn: boolean;
  commentsOpen?: boolean;
  initialComments?: CommentPage;
  showAuthor?: boolean;
  standalone?: boolean;
  onChanged?: (post: PostCardData) => void;
  onDeleted?: (id: number) => void;
}) {
  const article = useRef<HTMLElement>(null);
  const [mine, setMine] = useState<ReactionKind | null>(post.mine);
  const [counts, setCounts] = useState(post.reactions);
  const [commentCount, setCommentCount] = useState(post.comments);
  const [open, setOpen] = useState(commentsOpen);
  const [editing, setEditing] = useState(false);
  const [reported, setReported] = useState(post.reported);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [text, setText] = useState(post.body);
  const used = [...text].length;
  const titleId = `post-${post.id}-by`;

  // A newer copy from the server (after a refresh) replaces this card's own state, unless a
  // reaction is on its way or the author is editing. Adjusted during render, not in an effect.
  const sig = cardSignature(post);
  const [seen, setSeen] = useState(sig);
  if (sig !== seen && !pending) {
    setSeen(sig);
    setMine(post.mine);
    setCounts(post.reactions);
    setCommentCount(post.comments);
    setReported(post.reported);
    if (!editing) setText(post.body);
  }

  /** Fetch this card again as the viewer sees it now, and hand it to the feed. */
  const reload = async (focus: boolean) => {
    const r = await postCard(post.id);
    if (r.ok && r.data) onChanged?.(r.data);
    else if (r.ok && !r.data) onDeleted?.(post.id);
    if (focus) requestAnimationFrame(() => article.current?.focus());
  };

  const pick = (kind: ReactionKind) => {
    // Ignore clicks while a reaction is on its way (the buttons stay focusable: aria-disabled).
    if (pending) return;
    start(async () => {
      setError("");
      // Show the change straight away; the server's counts replace it.
      const before = { mine, counts };
      const next = mine === kind ? null : kind;
      setMine(next);
      setCounts((c) => {
        const out = { ...c };
        if (mine) out[mine] = Math.max(0, out[mine] - 1);
        if (next) out[next] += 1;
        return out;
      });
      const r = await react(post.id, kind);
      if (r.ok) {
        setMine(r.data.mine);
        setCounts(r.data.counts);
      } else {
        setMine(before.mine);
        setCounts(before.counts);
        setError(r.error);
      }
    });
  };

  const shots = post.images.map((img, i) => ({
    src: `/media/${img.key}`,
    width: img.width,
    height: img.height,
    alt: `Image ${i + 1} of ${post.images.length} in ${post.authorName}'s post`
  }));

  return (
    <article ref={article} tabIndex={-1} id={`post-${post.id}`} className={cx("post", post.removedAt && "is-removed")} aria-labelledby={titleId}>
      <header className="flex items-start gap-3">
        {showAuthor && (
          <Link href={`/profile/${post.authorId}`} className="shrink-0 rounded-full" tabIndex={-1} aria-hidden>
            <Avatar src={post.authorAvatar} name={post.authorName} size={40} />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <p id={titleId} className="leading-tight">
            {showAuthor ? (
              <Link href={`/profile/${post.authorId}`} className="font-semibold hover:underline">
                {post.authorName}
              </Link>
            ) : (
              <span className="sr-only">Post by {post.authorName}</span>
            )}
          </p>
          <p className="text-sm text-muted">
            <Link href={`/posts/${post.id}`} className="hover:underline">
              <time dateTime={post.createdAt}>{post.when}</time>
            </Link>
            {post.editedAt && <span> · edited</span>}
          </p>
        </div>
      </header>

      {post.removedAt && (
        <p className="post-removed-note mt-3">
          Removed by a moderator{post.removedReason ? `: ${post.removedReason}` : ""}.{" "}
          {post.canDelete ? "Only you and moderators see it." : "Only its author and moderators see it."}
          {post.mediaRemoved && <span className="block">Images removed by moderation.</span>}
        </p>
      )}

      {editing ? (
        <ActionForm
          action={editPost}
          className="mt-3 space-y-3"
          onSuccess={() => {
            setEditing(false);
            setStatus("Post updated.");
            void reload(true);
          }}
        >
          <input type="hidden" name="postId" value={post.id} />
          <label className="block">
            <span className="sr-only">Post text</span>
            <textarea name="body" className="field-input" rows={4} value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          <p className={cx("text-xs", used > BODY_LIMITS.post ? "text-alert" : "text-muted")}>
            {used.toLocaleString("en")} of {BODY_LIMITS.post.toLocaleString("en")}
          </p>
          <ImageDrop
            name="images[]"
            bucket="media"
            max={MAX_POST_IMAGES}
            initial={post.images.map((m) => ({ ...m, bucket: "media" as const, bytes: 0 }))}
          />
          <div className="flex gap-2">
            <SubmitButton size="sm" pendingLabel="Saving…">
              Save
            </SubmitButton>
            <button type="button" className="post-action" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </ActionForm>
      ) : (
        <>
          <PostText text={post.body} className="mt-3 text-[1.02rem] leading-relaxed" />
          {shots.length > 0 && <Lightbox shots={shots} className={`post-images post-images-${Math.min(shots.length, 4)} mt-3`} sizes="(min-width: 768px) 36rem, 100vw" />}
        </>
      )}

      {!post.removedAt && (
        <div className="post-reactions mt-3" role="group" aria-label="Reactions">
          {REACTION_KINDS.map((kind) => {
            const Glyph = REACTION_GLYPHS[kind];
            const { label } = REACTION_LABELS[kind];
            const n = counts[kind];
            return signedIn ? (
              <button
                key={kind}
                type="button"
                className="reaction"
                aria-pressed={mine === kind}
                aria-label={`${label}, ${n}`}
                aria-disabled={pending || undefined}
                title={label}
                onClick={() => pick(kind)}
              >
                <Glyph size={18} />
                <span className="tabular-nums">{n}</span>
              </button>
            ) : (
              <span key={kind} className="reaction is-static" title={label}>
                <Glyph size={18} />
                <span className="tabular-nums">{n}</span>
                <span className="sr-only">{label}</span>
              </span>
            );
          })}
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        <button type="button" className="post-action" aria-expanded={open} aria-controls={`post-${post.id}-comments`} onClick={() => setOpen((o) => !o)}>
          {commentCount === 0 ? "Comment" : `${commentCount} ${commentCount === 1 ? "comment" : "comments"}`}
        </button>
        {post.canEdit && !editing && (
          <button type="button" className="post-action" onClick={() => setEditing(true)}>
            Edit
          </button>
        )}
        {post.canDelete && (
          <ActionForm
            action={deletePost}
            confirm="Delete this post? Its images and comments go with it."
            onSuccess={() => onDeleted?.(post.id)}
          >
            <input type="hidden" name="postId" value={post.id} />
            {standalone && <input type="hidden" name="from" value="post" />}
            <SubmitButton variant="ghost" size="sm" pendingLabel="Deleting…" className="post-action !h-auto !px-0">
              Delete
            </SubmitButton>
          </ActionForm>
        )}
        {post.canReport && !post.canModerate && (
          <ReasonDialog
            label={reported ? "Reported" : "Report"}
            disabled={reported}
            title="Report this post"
            lead="Tell the moderators what's wrong with it. They'll see your name and the reason."
            submitLabel="Send report"
            pendingLabel="Sending…"
            onSubmit={async (reason) => {
              const r = await report("post", post.id, reason);
              if (!r.ok) return r.error;
              setReported(true);
              setStatus(r.message ?? "Reported.");
              return null;
            }}
          />
        )}
        {post.canModerate && (
          <ReasonDialog
            label="Remove"
            danger
            title="Remove this post"
            lead="Images not used elsewhere are deleted now. The text stays for its author and moderators, and its author is told the reason."
            extra={post.images.length > 0 ? <RemoveImageNote postId={post.id} /> : undefined}
            submitLabel="Remove post"
            pendingLabel="Removing…"
            onSubmit={async (reason) => {
              const fd = new FormData();
              fd.set("postId", String(post.id));
              fd.set("reason", reason);
              const r = await removePost(null, fd);
              if (!r?.ok) return r?.error ?? "Something went wrong.";
              setStatus(r.message ?? "Removed.");
              // The Remove button goes away; focus the post, which now shows the removal note.
              void reload(true);
              return null;
            }}
          />
        )}
      </div>

      {error && (
        <p role="alert" className="mt-2 text-sm text-alert">
          {error}
        </p>
      )}
      <p role="status" className="sr-only">
        {status}
      </p>

      <div id={`post-${post.id}-comments`}>
        <Comments postId={post.id} initial={initialComments} signedIn={signedIn && !post.removedAt} open={open} onCount={(d) => setCommentCount((c) => Math.max(0, c + d))} />
      </div>
    </article>
  );
}

/** What a card shows that can change on the server: a different value means a newer copy. */
export function cardSignature(p: PostCardData): string {
  return JSON.stringify([p.body, p.editedAt, p.removedAt, p.mediaRemoved, p.images.map((i) => i.key), p.reactions, p.mine, p.comments, p.reported]);
}
