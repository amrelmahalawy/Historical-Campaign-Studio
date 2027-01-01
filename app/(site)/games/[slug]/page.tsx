import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KindTag, StatusTag, playersLine, versionLabel } from "@/components/game-tags";
import { PlayIcon } from "@/components/icons";
import { Lightbox } from "@/components/lightbox";
import { Markdown } from "@/components/markdown";
import { ButtonLink, buttonClass, formatDate } from "@/components/ui";
import { can, getCurrentUser } from "@/lib/auth";
import { plainSummary } from "@/lib/community";
import { gameBySlug, listGames, timeline, type Game } from "@/lib/games/data";
import { publicPlayerCount } from "@/lib/games/players";
import { publicUrl } from "@/lib/media/store";
import { PERMISSIONS } from "@/lib/permissions";

export async function generateMetadata({ params }: PageProps<"/games/[slug]">): Promise<Metadata> {
  const g = await gameBySlug((await params).slug);
  return { title: g?.title || "Game", description: g?.description ? plainSummary(g.description, 160) : undefined };
}

/** The era line under a game's title ("North Africa 1941–42"): the description's first line, when it is that short. */
function eraLine(g: Game): string | null {
  const first = g.description?.split("\n").find((l) => l.trim())?.replace(/[#*_>`]/g, "").trim();
  return first && first.length <= 48 ? first : null;
}

export default async function GamePage({ params }: PageProps<"/games/[slug]">) {
  const game = await gameBySlug((await params).slug);
  if (!game) notFound();
  const [me, entries, games, players] = await Promise.all([getCurrentUser(), timeline(game.id), listGames(), publicPlayerCount(game.id)]);
  const others = games.filter((g) => g.id !== game.id && g.status !== "retired");
  const era = eraLine(game);
  const latest = entries.find((e) => e.version) ?? null;
  const playing = playersLine(players);
  const shots = (e: (typeof entries)[number]) =>
    e.media.map((m, i) => ({ src: publicUrl(m.key), width: m.width, height: m.height, alt: `${e.title}, screenshot ${i + 1}` }));

  return (
    <>
      <section data-theme="dark" className="relative overflow-hidden bg-paper text-ink">
        <div className="absolute inset-0" style={{ background: game.banner_color }} aria-hidden>
          {game.banner && (
            <Image
              src={publicUrl(game.banner.key)}
              alt=""
              width={game.banner.width}
              height={game.banner.height}
              sizes="100vw"
              preload
              className="h-full w-full object-cover"
            />
          )}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-paper via-paper/70 to-paper/10" aria-hidden />
        <div className="relative mx-auto flex min-h-[18rem] max-w-6xl flex-wrap items-end justify-between gap-6 px-5 pb-8 pt-24 sm:min-h-[22rem] sm:px-8">
          <div className="min-w-0">
            <Link href="/games" className="text-sm text-muted hover:text-ink">
              Games
            </Link>
            <div className="mt-3">
              <StatusTag status={game.status} />
            </div>
            <h1 className="mt-2 text-5xl leading-none sm:text-6xl">{game.title}</h1>
            <p className="mt-2 text-muted">{[era, latest && versionLabel(latest)].filter(Boolean).join(" · ") || "No version released yet"}</p>
            {playing && <p className="mt-0.5 text-sm text-muted">{playing}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {can(me, PERMISSIONS.GAMES_MANAGE) && (
              <ButtonLink href={`/dashboard/games/${game.id}`} variant="ghost">
                Manage game
              </ButtonLink>
            )}
            {game.roblox_url ? (
              <a href={game.roblox_url} target="_blank" rel="noreferrer noopener" className={buttonClass("signal", "lg")}>
                <PlayIcon size={15} /> Play on Roblox<span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <span className="rounded-[3px] border border-line px-4 py-2.5 text-muted">Not playable yet</span>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <section aria-labelledby="versions">
          <h2 id="versions" className="ruled text-3xl">
            Version history
          </h2>
          {entries.length === 0 ? (
            <p className="mt-4 text-muted">No updates yet.</p>
          ) : (
            <ol className="timeline mt-6">
              {entries.map((e) => (
                <li key={e.id}>
                  <div className="timeline-when">
                    <span className="block font-semibold">{versionLabel(e)}</span>
                    <time dateTime={e.published_at!.toISOString()} className="block text-sm text-muted">
                      {formatDate(e.published_at)}
                    </time>
                  </div>
                  <div className="min-w-0">
                    <KindTag kind={e.kind} />
                    <h3 className="mt-1.5 text-2xl leading-tight">
                      <Link href={`/games/${game.slug}/${e.slug}`} className="hover:text-sea">
                        {e.title}
                      </Link>
                    </h3>
                    {plainSummary(e.body) && <p className="mt-1 line-clamp-3 text-muted">{plainSummary(e.body, 240)}</p>}
                    {e.media.length > 0 && <Lightbox shots={shots(e)} show={3} className="mt-3 max-w-xl" />}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        <aside className="space-y-10">
          {game.description && (
            <section aria-labelledby="about">
              <h2 id="about" className="ruled text-2xl">
                About
              </h2>
              <Markdown source={game.description} className="mt-3 text-[0.98rem] text-muted" />
            </section>
          )}
          {others.length > 0 && (
            <section aria-labelledby="other-games">
              <h2 id="other-games" className="ruled text-2xl">
                Other games
              </h2>
              <ul className="mt-2 divide-y divide-line">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/games/${o.slug}`} className="flex items-center justify-between gap-3 py-2.5 hover:text-sea">
                      <span className="min-w-0 truncate font-medium">{o.title}</span>
                      <StatusTag status={o.status} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </>
  );
}
