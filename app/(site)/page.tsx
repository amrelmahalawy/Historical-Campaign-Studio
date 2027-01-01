import Link from "next/link";
import { CampaignMap } from "@/components/campaign-map";
import { KindTag, StatusTag, playersLine, versionLabel } from "@/components/game-tags";
import { Notice, buttonClass, formatDate, timeAgo } from "@/components/ui";
import { WarRoom } from "@/components/war-room";
import { getCurrentUser } from "@/lib/auth";
import { projector } from "@/lib/campaigns";
import { latestAnnouncements, plainSummary } from "@/lib/community";
import { getSettings, getUnits } from "@/lib/data";
import { latestRelease, listGames, recentReleases } from "@/lib/games/data";
import { publicPlayerCount } from "@/lib/games/players";
import { fitScript, warSceneId } from "@/lib/landing/fit";
import { sceneMeta, type WarFaction } from "@/lib/landing/scene-meta";
import { pickCampaign } from "@/lib/landing/shuffle";
import { loadTactical, tacticalSceneIds } from "@/lib/war/load";

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const [me, settings, units, sp] = await Promise.all([getCurrentUser(), getSettings(), getUnits(), searchParams]);
  // The War room opens on a random battle scene from the catalogue and shuffles from there; choosing one is for the battle pages.
  const candidates = tacticalSceneIds();
  const startId = pickCampaign(candidates, Math.random) ?? candidates[0];
  const start = (await loadTactical(startId))!;
  const siteName = settings.site_name || "Historical Campaign Studio";
  // The site's factions pinned on the maps; the battle takes its two sides' names and colours from the first two.
  const factions: WarFaction[] = units
    .filter((u) => !u.parent_id)
    .map((f) => ({ id: f.id, name: f.name, slug: f.slug, color: f.banner_color }));

  const [strip, releases, notes] = await Promise.all([
    Promise.all(
      (await listGames())
        .filter((g) => g.status !== "retired")
        .map(async (g) => ({ ...g, latest: await latestRelease(g.id), players: await publicPlayerCount(g.id) }))
    ),
    recentReleases(5),
    me ? latestAnnouncements(3) : Promise.resolve([])
  ]);
  const now = new Date();

  return (
    <>
      <section aria-label="Live battle" className="bg-paper text-ink" data-theme="dark">
        <WarRoom
          candidates={candidates}
          start={sceneMeta(startId, start, factions)}
          factions={factions}
          poster={<CampaignMap campaign={start} />}
          siteName={siteName}
          links={
            <Link href="/battles" className={`${buttonClass("ghost", "lg")} px-3 underline underline-offset-4`}>
              All battles
            </Link>
          }
        />
        {/* Before the first paint: fit the opening map to this screen, so nothing moves when scripts arrive. */}
        <script dangerouslySetInnerHTML={{ __html: fitScript(warSceneId(0), projector(start).box) }} />

        <div className="mx-auto max-w-7xl px-5 pb-10 pt-4 sm:px-8 lg:pt-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-3xl">Our games</h2>
          </div>
          {strip.length === 0 ? (
            <p className="mt-4 text-muted">No games announced yet.</p>
          ) : (
            <ul className="games-strip mt-5">
              {strip.map((g) => {
                const players = playersLine(g.players);
                return (
                  <li key={g.id}>
                    <Link href={`/games/${g.slug}`}>
                      <StatusTag status={g.status} />
                      <span className="mt-2 block font-display text-2xl leading-tight">{g.title}</span>
                      <span className="mt-1 block text-sm text-muted">
                        {g.latest ? `${versionLabel(g.latest)} · ${timeAgo(g.latest.published_at!, now)}` : "No updates yet"}
                      </span>
                      {players && <span className="mt-0.5 block text-sm text-muted">{players}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {sp.denied && (
          <div className="pt-8">
            <Notice tone="error">The staff console is for staff, command staff and members holding a task.</Notice>
          </div>
        )}

        <div className="grid gap-12 py-14 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <section aria-labelledby="latest-releases">
            <div className="ruled flex items-baseline justify-between gap-4">
              <h2 id="latest-releases" className="text-3xl">
                Latest releases
              </h2>
              <Link href="/games" className="text-sea underline-offset-4 hover:underline">
                All games
              </Link>
            </div>
            {releases.length === 0 ? (
              <p className="mt-4 text-muted">No updates yet.</p>
            ) : (
              <ol className="mt-2 divide-y divide-line">
                {releases.map((r) => (
                  <li key={r.id}>
                    <Link href={`/games/${r.game.slug}/${r.slug}`} className="group grid gap-x-5 gap-y-1 py-4 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
                      <span className="text-sm text-muted">
                        <time dateTime={r.published_at!.toISOString()}>{formatDate(r.published_at)}</time>
                        <span className="block">{r.game.title}</span>
                      </span>
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-2">
                          <KindTag kind={r.kind} />
                          {r.version && <span className="text-sm tabular-nums text-muted">{versionLabel(r)}</span>}
                        </span>
                        <span className="mt-1 block text-lg font-semibold leading-snug group-hover:text-sea">{r.title}</span>
                        {plainSummary(r.body) && <span className="mt-0.5 line-clamp-2 block text-[0.95rem] text-muted">{plainSummary(r.body)}</span>}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section aria-labelledby="landing-announcements">
            <div className="ruled flex items-baseline justify-between gap-4">
              <h2 id="landing-announcements" className="text-3xl">
                Announcements
              </h2>
              {me && (
                <Link href="/announcements" className="text-sea underline-offset-4 hover:underline">
                  All announcements
                </Link>
              )}
            </div>
            {!me ? (
              <p className="mt-4 text-muted">
                Announcements are for members.{" "}
                <a href="/login" className="text-sea underline underline-offset-4">
                  Sign in with Discord
                </a>{" "}
                to read orders and news from staff.
              </p>
            ) : notes.length === 0 ? (
              <p className="mt-4 text-muted">Nothing posted yet.</p>
            ) : (
              <ol className="mt-2 divide-y divide-line">
                {notes.map((a) => (
                  <li key={a.id} className="py-4">
                    <p className="text-sm text-muted">
                      {a.pinned && "Pinned · "}
                      <time dateTime={a.created_at.toISOString()}>{formatDate(a.created_at)}</time>
                      {a.author && ` · ${a.author}`}
                    </p>
                    <h3 className="mt-1 text-xl">
                      <Link href={`/announcements#announcement-${a.id}`} className="hover:text-sea">
                        {a.title}
                      </Link>
                    </h3>
                    {plainSummary(a.body) && <p className="mt-1 line-clamp-2 text-[0.95rem] text-muted">{plainSummary(a.body)}</p>}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
