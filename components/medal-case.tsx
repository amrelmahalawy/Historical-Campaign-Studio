import Image from "next/image";
import type { ReactNode } from "react";
import { formatDate } from "@/components/ui";
import type { Award } from "@/lib/medals/queries";
import { fallbackRibbon } from "./ribbon-rack";

/** Without a picture: a short drape of ribbon in the medal's colour over a plain disc. */
function DrawnMedal({ color }: { color: string }) {
  return (
    <span aria-hidden className="flex flex-col items-center">
      <span className="h-12 w-9 [clip-path:polygon(0_0,100%_0,100%_80%,50%_100%,0_80%)]" style={{ background: fallbackRibbon(color) }} />
      <span
        className="-mt-2 size-16 rounded-full border-4 shadow-[inset_0_-4px_8px_rgb(0_0_0/0.3),0_2px_4px_rgb(0_0_0/0.3)]"
        style={{ background: `radial-gradient(circle at 35% 30%, #f6e7b0, ${color} 70%)`, borderColor: "#b08a3a" }}
      />
    </span>
  );
}

/**
 * The medal case on a service record: each standing award with its large picture (transparent
 * backgrounds show the record behind), name, citation, date and who awarded it. `actions` adds
 * controls under an award, keyed by award id.
 */
export function MedalCase({ awards, actions }: { awards: Award[]; actions?: Map<number, ReactNode> }) {
  return (
    <ul className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      {awards.map((a) => (
        <li key={a.id} className="flex gap-4">
          <div className="flex h-36 w-28 shrink-0 items-center justify-center">
            {a.image ? (
              <Image
                src={`/media/${a.image.key}`}
                alt={a.name}
                width={a.image.width}
                height={a.image.height}
                sizes="112px"
                className="max-h-36 w-auto max-w-28 object-contain drop-shadow-[0_3px_4px_rgb(0_0_0/0.35)]"
              />
            ) : (
              <DrawnMedal color={a.color} />
            )}
          </div>
          <div className="min-w-0 self-center">
            <h3 className="font-display text-xl leading-tight">{a.name}</h3>
            {a.citation && <p className="mt-1 font-record text-[0.95rem]">{a.citation}</p>}
            <p className="mt-1 text-sm opacity-70">
              Awarded {formatDate(a.awardedAt)}
              {a.awardedBy && ` by ${a.awardedBy}`}
            </p>
            {actions?.get(a.id)}
          </div>
        </li>
      ))}
    </ul>
  );
}
