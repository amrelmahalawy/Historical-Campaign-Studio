import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Avatar } from "@/components/ui";

/*
  The top of a member's service record (design section 13): banner, polaroid, name with the
  rank and its insignia beside it, the chosen title under it, unit and faction, the dog tags,
  and slots for the follower counts with the Follow button and the staff actions menu.
*/

export type Picture = { key: string; width: number; height: number };

export function ProfileHeader({
  name,
  avatarUrl,
  active,
  banner,
  bannerColor,
  title,
  titleHref,
  rank,
  unit,
  faction,
  ribbons,
  tags,
  social,
  actions
}: {
  name: string;
  avatarUrl: string | null;
  /** Serving in a unit: stamped "Active service", otherwise "In reserve". */
  active: boolean;
  banner: Picture | null;
  bannerColor: string;
  title: { name: string; color: string; description: string | null } | null;
  /** Where the title links: the About tab, which lists each title with what it means. */
  titleHref: string;
  rank: { name: string; insignia: Picture | null } | null;
  unit: { name: string; slug: string } | null;
  faction: { name: string; slug: string } | null;
  ribbons?: ReactNode;
  tags: ReactNode;
  /** Follower and following counts, linking to the lists, with the Follow button. */
  social?: ReactNode;
  /** Edit link for the member, the staff actions menu for staff. */
  actions?: ReactNode;
}) {
  return (
    <header>
      <div
        className="profile-banner relative h-36 overflow-hidden rounded-t-sm sm:h-52"
        style={{ "--banner": bannerColor } as CSSProperties}
      >
        {banner && (
          <Image src={`/media/${banner.key}`} alt="" fill priority sizes="(min-width: 1152px) 1152px, 100vw" className="object-cover" />
        )}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent" />
      </div>

      <div className="relative grid gap-x-8 gap-y-6 px-5 pb-8 sm:px-10 lg:grid-cols-[auto_1fr_17rem]">
        {/* Polaroid, clipped to the file over the banner's lower edge. */}
        <div className="relative -mt-16 w-fit -rotate-2 transition-transform duration-500 hover:rotate-0 sm:-mt-20">
          <div className="bg-white p-2 pb-6 shadow-md dark:bg-[#ece5d0]">
            <Avatar src={avatarUrl} name={name} size={128} className="rounded-none" />
          </div>
          <span className="absolute -top-3 left-1/2 h-8 w-3 -translate-x-1/2 rounded-full border-2 border-[#8a8a86]" aria-hidden />
        </div>

        <div className="min-w-0 lg:pt-5">
          <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
            <h1 className="min-w-0 break-words text-4xl text-current sm:text-6xl">{name}</h1>
            {rank && (
              <p className="mb-1 inline-flex items-center gap-2 rounded-sm border border-current/25 bg-white/30 px-2 py-1 dark:bg-white/5">
                {rank.insignia && (
                  <Image
                    src={`/media/${rank.insignia.key}`}
                    alt=""
                    width={rank.insignia.width}
                    height={rank.insignia.height}
                    sizes="32px"
                    className="h-7 w-auto max-w-10 object-contain"
                  />
                )}
                <span className="font-record text-[0.95rem] font-semibold">{rank.name}</span>
              </p>
            )}
          </div>
          {title && (
            // The staff-picked colour marks the title (swatch and underline) but never colours the
            // text, so any colour stays readable on the folder. What it means is in the About tab.
            <p className="mt-2 text-lg font-medium italic">
              <span className="sr-only">Title: </span>
              <Link
                href={titleHref}
                className="inline-flex items-center gap-2 underline decoration-2 underline-offset-[6px] hover:decoration-[3px]"
                style={{ textDecorationColor: title.color }}
              >
                <span aria-hidden className="size-3 shrink-0 rounded-full border border-current/30" style={{ background: title.color }} />
                {title.name}
              </Link>
            </p>
          )}
          <p className="mt-2 font-record text-[0.95rem] opacity-85">
            {unit ? (
              <>
                <Link href={`/factions/${unit.slug}`} className="underline-offset-4 hover:underline">
                  {unit.name}
                </Link>
                {faction && faction.slug !== unit.slug && (
                  <>
                    <span className="mx-2 opacity-50" aria-hidden>
                      ·
                    </span>
                    <Link href={`/factions/${faction.slug}`} className="underline-offset-4 hover:underline">
                      {faction.name}
                    </Link>
                  </>
                )}
              </>
            ) : (
              "Unassigned"
            )}
          </p>
          {ribbons && <div className="mt-4">{ribbons}</div>}
          {social && <div className="mt-4">{social}</div>}
          {actions && <div className="mt-5 flex flex-wrap items-start gap-3">{actions}</div>}
        </div>

        <div className="relative lg:-mt-6">
          <div
            aria-hidden
            className="stamp pointer-events-none absolute -top-2 right-0 z-10 w-fit rotate-[-6deg] rounded-sm border-[3px] border-double px-3 py-1 font-record text-lg font-bold tracking-wide"
            style={{ color: active ? "#2f6b45" : "#a83a28", borderColor: "currentColor" }}
          >
            {active ? "Active service" : "In reserve"}
          </div>
          <div className="mx-auto max-w-64 pt-4 sm:max-w-72 lg:mt-10 lg:pt-0">{tags}</div>
        </div>
      </div>
    </header>
  );
}
