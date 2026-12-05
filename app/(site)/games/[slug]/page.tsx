import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { Reveal } from "@/components/motion";
import { notFound } from "next/navigation";
import { Embers, Smoke, WEAPONS } from "@/components/arms";
import { Contours } from "@/components/contours";
import { PlayIcon } from "@/components/icons";
import { Markdown } from "@/components/markdown";
import { ButtonLink, buttonClass, formatDate } from "@/components/ui";
import { can, getCurrentUser } from "@/lib/auth";
import { gameBySlug, listGames, timeline } from "@/lib/games/data";
import { PERMISSIONS } from "@/lib/permissions";

const load = gameBySlug;

export async function generateMetadata({ params }: PageProps<"/games/[slug]">): Promise<Metadata> {
  const g = await load((await params).slug);
  return { title: g?.title || "Game" };
}

export default async function GamePage({ params }: PageProps<"/games/[slug]">) {
  const game = await load((await params).slug);
  if (!game) notFound();
  const Weapon = WEAPONS[game.id % WEAPONS.length];
  const [me, news, games] = await Promise.all([getCurrentUser(), timeline(game.id), listGames()]);
  const others = games.filter((g) => g.id !== game.id);

  return (
    <div data-theme="dark" className="-mb-24 bg-night pb-24 text-ink">
      {/* Launcher hero: key art area with the play button front and centre. */}
      <ViewTransition name={`game-art-${game.id}`} share="morph" default="none">
      <section className="relative overflow-hidden" style={{ background: `linear-gradient(120deg, ${game.banner_color} 0%, #0c151c 70%)` }}>
        <Contours animated seed={game.id * 13} hills={[[1050, 260, 10], [420, 520, 7]]} strokeOpacity={0.45} className="absolute inset-0 h-full w-full [--contour:#ffffff40]" />
        <Smoke />
        <Weapon className="weapon-in weapon-sheen pointer-events-none absolute -right-10 top-1/2 hidden w-[min(46rem,55vw)] -translate-y-1/2 text-white opacity-[0.09] md:block" />
        <Embers seed={game.id} count={22} />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-night to-transparent" />
        <div className="hero-copy relative mx-auto max-w-7xl px-5 pb-12 pt-20 sm:px-8 sm:pt-28">
          <Link href="/games" className="text-sm text-white/70 hover:text-white">
            Library
          </Link>
          <h1 className="mt-2 max-w-3xl text-6xl font-semibold text-white sm:text-7xl">{game.title}</h1>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {game.roblox_url ? (
              <a href={game.roblox_url} target="_blank" rel="noreferrer noopener" className={`${buttonClass("signal", "lg")} play-glow px-8 text-lg`}>
                <PlayIcon size={16} /> Play on Roblox
              </a>
            ) : (
              <span className="rounded-md border border-white/15 px-5 py-3 text-white/80">Not released yet</span>
            )}
            {can(me, PERMISSIONS.GAMES_MANAGE) && (
              <ButtonLink href={`/dashboard/games/${game.id}`} variant="ghost" className="text-white/70 hover:text-white">
                Manage game
              </ButtonLink>
            )}
          </div>
        </div>
      </section>
      </ViewTransition>

      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_20rem]">
        <section aria-labelledby="notes">
          <h2 id="notes" className="text-3xl">
            Patch notes and news
          </h2>
          {news.length === 0 ? (
            <p className="mt-4 text-muted">No updates posted yet.</p>
          ) : (
            <ol className="mt-6 space-y-4">
              {news.slice(0, 30).map((n, i) => (
                <Reveal as="li" key={n.id} delay={Math.min(i, 5) * 60} className="scroll-mt-24 rounded-lg border border-white/8 bg-night-2 transition-colors hover:border-white/15">
                  <span id={`news-${n.id}`} className="block scroll-mt-24" />
                  <details open={i === 0} className="group">
                    <summary className="flex cursor-pointer list-none items-baseline gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
                      <time className="shrink-0 font-record text-sm text-muted">{formatDate(n.published_at!)}</time>
                      <span className="flex-1 font-display text-xl">{n.title}</span>
                      <span className="text-muted transition-transform group-open:rotate-45" aria-hidden>
                        +
                      </span>
                    </summary>
                    <div className="border-t border-white/8 px-5 pb-5 pt-4">
                      <Markdown source={n.body} />
                      {n.author && <p className="mt-4 text-sm text-muted">Posted by {n.author}</p>}
                    </div>
                  </details>
                </Reveal>
              ))}
            </ol>
          )}
        </section>

        <aside className="space-y-10">
          {game.description && (
            <section>
              <h2 className="text-2xl">About</h2>
              <Markdown source={game.description} className="mt-3 text-[0.98rem] text-muted" />
            </section>
          )}
          {others.length > 0 && (
            <section>
              <h2 className="text-2xl">Also in the library</h2>
              <ul className="mt-3 space-y-2">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/games/${o.slug}`} className="flex items-center gap-3 rounded-md border border-white/8 px-3 py-2.5 hover:border-white/25">
                      <span className="h-8 w-1.5 rounded-full" style={{ background: o.banner_color }} />
                      {o.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
