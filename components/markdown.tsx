import ReactMarkdown from "react-markdown";
import { cx } from "./ui";

/**
 * Staff-written content (pages, custom tabs, announcements, news, forum
 * posts) is Markdown. Raw HTML in the source is ignored and unsafe link
 * protocols are stripped, so nothing anyone types can run script.
 */
export function Markdown({ source, className }: { source: string | null | undefined; className?: string }) {
  if (!source) return null;
  return (
    <div className={cx("prose-hcs", className)}>
      <ReactMarkdown
        skipHtml
        components={{
          a: ({ href, children }) => {
            const external = href?.startsWith("http");
            return (
              <a href={href} {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}>
                {children}
              </a>
            );
          },
          // eslint-disable-next-line @next/next/no-img-element
          img: ({ src, alt }) => <img src={typeof src === "string" ? src : undefined} alt={alt || ""} loading="lazy" className="rounded-md" />
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
