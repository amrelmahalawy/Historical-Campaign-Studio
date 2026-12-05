import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { Reveal, Tilt } from "@/components/motion";
import { WEAPONS } from "@/components/arms";
import { Contours } from "@/components/contours";
import { PlayIcon } from "@/components/icons";
import { Empty, buttonClass, formatDate } from "@/components/ui";
import { latestRelease, listGames } from "@/lib/games/data";

export const metadata: Metadata = { title: "Games" };

export default async function GamesPage() {
  const games = await Promise.all(
    (await listGames()).map(async (g) => ({ ...g, latest: (await latestRelease(g.id))?.published_at ?? null }))
  );

  return (
    // Game pages always use the dark launcher surface.
    <div data-theme="dark" className="-mb-24 bg-night pb-24 text-ink">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <h1 className="hero-copy text-5xl sm:text-6xl"><span className="inline-block">Library</span></h1>
        <p className="mt-3 max-w-xl text-lg text-muted">Every title the studio has shipped or is building. Pick one for patch notes and the play link.</p>

        {games.length === 0 ? (
          <div className="mt-10">
            <Empty title="No games listed yet" />
          </div>
        ) : (
          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {games.map((g, i) => (
              <Reveal as="li" key={g.id} delay={i * 80} className={i === 0 ? "md:col-span-2" : undefined}>
                <Tilt className="rounded-xl" max={i === 0 ? 3 : 5}>
                <article className="group relative overflow-hidden rounded-xl border border-white/8 bg-night-2 transition-[border-color] duration-300 hover:border-white/20">
                  <Link href={`/games/${g.slug}`} className="absolute inset-0 z-10" aria-label={g.title} />
                  <ViewTransition name={`game-art-${g.id}`} share="morph" default="none">
                  <div
                    className={`relative overflow-hidden ${i === 0 ? "h-64 sm:h-80" : "h-44"}`}
                    style={{ background: `linear-gradient(135deg, ${g.banner_color}, #0c151c 85%)` }}
                  >
                    <Contours
                      seed={g.id * 13}
                      hills={[[1000, 200, 9], [300, 500, 6]]}
                      strokeOpacity={0.5}
                      className="absolute inset-0 h-full w-full [--contour:#ffffff33] transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    {(() => {
                      const Weapon = WEAPONS[g.id % WEAPONS.length];
                      return (
                        <Weapon
                          className={`absolute right-4 top-1/2 -translate-y-1/2 text-black opacity-30 transition-[translate,opacity] duration-700 ease-out group-hover:-translate-x-4 group-hover:opacity-45 ${i === 0 ? "w-[min(34rem,60%)]" : "w-[55%]"}`}
                        />
                      );
                    })()}
                    <h2 className={`absolute bottom-5 left-6 right-6 font-semibold text-white ${i === 0 ? "text-5xl sm:text-6xl" : "text-4xl"}`}>
                      {g.title}
                    </h2>
                  </div>
                  </ViewTransition>
                  <div className="flex flex-wrap items-center gap-4 px-6 py-4">
                    <p className="min-w-0 flex-1 text-muted">
                      {g.description ? g.description.replace(/[#*_>`]/g, "").slice(0, 160) : "No description yet."}
                    </p>
                    {g.latest && <span className="text-sm text-muted">Updated {formatDate(g.latest)}</span>}
                    {g.roblox_url && (
                      <a
                        href={g.roblox_url}
                        target="_blank"
                        rel="noreferrer noopener"
                        className={`${buttonClass("signal")} relative z-20`}
                      >
                        <PlayIcon size={14} /> Play
                      </a>
                    )}
                  </div>
                </article>
                </Tilt>
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
