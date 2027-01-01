"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "./icons";
import { cx } from "./ui";

export type Shot = { src: string; width: number; height: number; alt: string };

/**
 * Screenshots as a row of thumbnails; choosing one opens it large in a modal
 * dialog (Escape or the backdrop closes it, arrow keys step through). The
 * native <dialog> traps focus and hands it back to the thumbnail on close.
 */
export function Lightbox({
  shots,
  show = shots.length,
  sizes = "(min-width: 1024px) 14rem, 30vw",
  className
}: {
  shots: Shot[];
  /** How many thumbnails to show inline; the last one notes how many more there are. */
  show?: number;
  sizes?: string;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState<number | null>(null);
  const visible = shots.slice(0, show);
  const hidden = shots.length - visible.length;

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (at !== null && !d.open) d.showModal();
    if (at === null && d.open) d.close();
  }, [at]);

  if (shots.length === 0) return null;
  const step = (by: number) => setAt((i) => (i === null ? i : (i + by + shots.length) % shots.length));
  const current = at === null ? null : shots[at];

  return (
    <>
      <ul className={cx("lightbox-thumbs", className)}>
        {visible.map((s, i) => (
          <li key={s.src}>
            <button type="button" className="lightbox-thumb" onClick={() => setAt(i)}
              aria-label={i === visible.length - 1 && hidden > 0 ? `${hidden} more: open ${s.alt}` : `Open ${s.alt}`}
            >
              <Image src={s.src} alt="" width={s.width} height={s.height} sizes={sizes} className="h-full w-full object-cover" />
              {i === visible.length - 1 && hidden > 0 && <span className="lightbox-more">{hidden} more</span>}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={current ? current.alt : "Screenshot"}
        onClose={() => setAt(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setAt(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {current && (
          <figure className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <figcaption className="text-muted">
                {current.alt}
                {shots.length > 1 && ` (${at! + 1} of ${shots.length})`}
              </figcaption>
              <div className="flex items-center gap-1.5">
                {shots.length > 1 && (
                  <>
                    <button type="button" className="lightbox-btn" onClick={() => step(-1)}>
                      Previous
                    </button>
                    <button type="button" className="lightbox-btn" onClick={() => step(1)}>
                      Next
                    </button>
                  </>
                )}
                <button type="button" className="lightbox-btn" onClick={() => setAt(null)} aria-label="Close" autoFocus>
                  <CloseIcon size={18} />
                </button>
              </div>
            </div>
            <div className="relative min-h-0 flex-1 px-4 pb-4">
              <Image
                key={current.src}
                src={current.src}
                alt={current.alt}
                width={current.width}
                height={current.height}
                sizes="100vw"
                className="mx-auto h-full max-h-full w-auto max-w-full object-contain"
              />
            </div>
          </figure>
        )}
      </dialog>
    </>
  );
}
