"use client";

import { useId, useState } from "react";
import { createPost } from "@/lib/actions/social";
import { BODY_LIMITS, MAX_POST_IMAGES } from "@/lib/social/rules";
import { ActionForm, SubmitButton } from "./action-form";
import { ImageDrop } from "./image-drop";
import { cx } from "./ui";

/**
 * Write a post: plain text with links (up to 2,000 characters) and up to four images through
 * the usual upload pipeline (resized in the browser, stored in the public bucket). The images
 * are checked again on the server: the member's own, recent and not used anywhere else.
 */
export function PostComposer({ name }: { name: string }) {
  const [text, setText] = useState("");
  const [images, setImages] = useState(0);
  const [showImages, setShowImages] = useState(false);
  // A new ImageDrop after each post, so the next one starts empty.
  const [round, setRound] = useState(0);
  const id = useId();
  const used = [...text].length;
  const over = used > BODY_LIMITS.post;

  return (
    <ActionForm
      action={createPost}
      className="post-composer"
      resetOnSuccess
      onSuccess={() => {
        setText("");
        setImages(0);
        setShowImages(false);
        setRound((r) => r + 1);
      }}
    >
      <label htmlFor={id} className="block font-display text-xl">
        Post to your record
      </label>
      <textarea
        id={id}
        name="body"
        rows={3}
        className="field-input mt-2"
        placeholder={`What's happening on the front, ${name}?`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-describedby={`${id}-n`}
      />
      {showImages && (
        <div className="mt-3">
          <ImageDrop key={round} name="images[]" bucket="media" max={MAX_POST_IMAGES} onChange={(list) => setImages(list.length)} />
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <SubmitButton size="sm" pendingLabel="Posting…">
          Post
        </SubmitButton>
        {!showImages && (
          <button type="button" className="post-action" onClick={() => setShowImages(true)}>
            Add images
          </button>
        )}
        <span id={`${id}-n`} className={cx("ml-auto text-xs", over ? "text-alert" : "text-muted")}>
          {used.toLocaleString("en")} of {BODY_LIMITS.post.toLocaleString("en")}
          {images > 0 && ` · ${images} of ${MAX_POST_IMAGES} images`}
        </span>
      </div>
    </ActionForm>
  );
}
