"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { imageUse } from "@/lib/actions/social";
import type { ImageUse } from "@/lib/social/queries";
import { imageUseSummary } from "@/lib/social/rules";

/**
 * For moderators: where else a post's pictures show. Removing the post deletes only the
 * pictures nothing else uses; this says which stay, with links to the other posts.
 */
export function ImageUseList({ uses, className }: { uses: ImageUse[]; className?: string }) {
  const shared = uses.map((u, i) => ({ u, i, text: imageUseSummary(u) })).filter((x) => x.text);
  if (!shared.length) return null;
  const single = uses.length === 1;
  return (
    <ul className={className ?? "mt-2 space-y-1 text-sm text-muted"}>
      {shared.map(({ u, i, text }) => (
        <li key={u.mediaId}>
          {single ? "" : `Image ${i + 1}: `}
          {text}
          {u.otherPosts.length > 0 && (
            <>
              {" "}
              {u.otherPosts.map((p, j) => (
                <span key={p}>
                  {j > 0 && ", "}
                  <Link href={`/posts/${p}`} className="text-sea underline-offset-4 hover:underline">
                    Post {p}
                  </Link>
                </span>
              ))}
              .
            </>
          )}{" "}
          Removing this post doesn&apos;t delete those.
        </li>
      ))}
    </ul>
  );
}

/** The same, fetched when a moderator opens the Remove dialog on a post card. */
export function RemoveImageNote({ postId }: { postId: number }) {
  const [uses, setUses] = useState<ImageUse[] | null>(null);
  useEffect(() => {
    let live = true;
    void imageUse(postId).then((r) => {
      if (live && r.ok) setUses(r.data);
    });
    return () => {
      live = false;
    };
  }, [postId]);
  return uses ? <ImageUseList uses={uses} /> : null;
}
