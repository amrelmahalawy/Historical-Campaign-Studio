import { linkify } from "@/lib/social/rules";
import { cx } from "./ui";

/**
 * A post or comment's plain text with its http(s) links made clickable. Built from tokens as
 * React elements, never HTML, so nothing the member typed is ever interpreted as markup.
 */
export function PostText({ text, className }: { text: string; className?: string }) {
  if (!text) return null;
  return (
    <p className={cx("post-text whitespace-pre-line break-words", className)}>
      {linkify(text).map((t, i) =>
        t.kind === "link" ? (
          <a key={i} href={t.href} target="_blank" rel="nofollow ugc noopener noreferrer" className="post-link">
            {t.text}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          <span key={i}>{t.text}</span>
        )
      )}
    </p>
  );
}
