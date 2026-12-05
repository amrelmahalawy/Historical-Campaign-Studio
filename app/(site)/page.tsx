import Link from "next/link";
import { ViewTransition } from "react";
import { Rifle } from "@/components/arms";
import { CampaignMap, geoStyle } from "@/components/campaign-map";
import { DiscordIcon } from "@/components/icons";
import { CountUp, MapStage, Reveal } from "@/components/motion";
import { ButtonLink, Notice, buttonClass, cx, formatDate } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { CAMPAIGNS, campaignById, projector } from "@/lib/campaigns";
import { getSettings, getUnits } from "@/lib/data";
import { listGames, timeline } from "@/lib/games/data";

async function recentEntries() {
  const perGame = await Promise.all(
    (await listGames()).map(async (g) => (await timeline(g.id)).map((r) => ({ id: r.id, title: r.title, published_at: r.published_at!, game_title: g.title, game_slug: g.slug })))
  );
  return perGame.flat().sort((a, b) => b.published_at.getTime() - a.published_at.getTime()).slice(0, 4);
}

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const [me, settings, units, sp] = await Promise.all([getCurrentUser(), getSettings(), getUnits(), searchParams]);
  // The campaign on the map: the visitor's pick, or the one staff chose in settings.
  const home = campaignById(settings.home_campaign || "normandy");
  const campaign = typeof sp.campaign === "string" ? campaignById(sp.campaign) : home;
  const proj = projector(campaign);
  const factions = units.filter((u) => !u.parent_id).slice(0, campaign.hq.length);
  const subCount = (id: number) => units.filter((u) => u.parent_id === id).length;

  const news = await recentEntries();

  const stats = [1, 2, 3]
    .map((n) => ({ label: settings[`hero_stat_${n}_label`], value: settings[`hero_stat_${n}_value`] }))
    .filter((s) => s.label && s.value);

  return (
    <>
      {/* The map: a real campaign, with each faction's headquarters on it and the battle played out live. */}
      <MapStage key={campaign.id} campaignId={campaign.id} className="relative overflow-hidden bg-surface">
        <CampaignMap campaign={campaign} />
        <div className="relative z-[2] mx-auto grid min-h-[34rem] max-w-7xl items-center px-5 py-16 sm:px-8 lg:min-h-[38rem] lg:grid-cols-[minmax(0,34rem)_1fr]">
          <div className="hero-copy">
            <h1 className="text-[clamp(2.7rem,6vw,4.6rem)] font-semibold leading-[0.95]">{settings.hero_title}</h1>
            {settings.hero_subtitle && <p className="mt-5 max-w-[34rem] text-lg text-muted">{settings.hero_subtitle}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              {me ? (
                <ButtonLink href={`/profile/${me.id}`} variant="signal" size="lg">
                  Open your service record
                </ButtonLink>
              ) : (
                <a href="/login" className={buttonClass("signal", "lg")}>
                  <DiscordIcon /> Enlist with Discord
                </a>
              )}
              <ButtonLink href="/factions" size="lg">
                Choose a faction
              </ButtonLink>
            </div>

            <nav aria-label="Battle on the map" className="mt-8">
              <p className="text-sm text-muted">
                On the map: {campaign.operation}, {campaign.date.day} {campaign.date.month} {campaign.date.year}
              </p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {CAMPAIGNS.map((k) => (
                  <li key={k.id}>
                    <Link
                      href={k.id === home.id ? "/" : `/?campaign=${k.id}`}
                      scroll={false}
                      aria-current={k.id === campaign.id ? "true" : undefined}
                      className={cx(
                        "flex items-baseline gap-1.5 rounded-md border px-2.5 py-1 text-[0.92rem] transition-colors",
                        k.id === campaign.id
                          ? "border-ink bg-ink text-paper"
                          : "border-line bg-raised/85 text-ink backdrop-blur hover:border-sea hover:text-sea"
                      )}
                    >
                      <span className="font-display">{k.name}</span>
                      <span className={cx("font-record text-[0.72rem]", k.id === campaign.id ? "text-paper/70" : "text-muted")}>{k.date.year}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* The M1 Garand, laid on the map table beside the briefing. */}
            <Rifle className="table-rifle mt-10 hidden w-[27rem] -rotate-[4deg] drop-shadow-[0_12px_9px_rgb(18_32_43/0.35)] lg:block" />

            {/* Small screens: factions as a list instead of map pins. */}
            {factions.length > 0 && (
              <ul className="mt-10 grid gap-2 lg:hidden">
                {factions.map((f) => (
                  <li key={f.id}>
                    <Link href={`/factions/${f.slug}`} className="flex items-center gap-3 rounded-md border border-line bg-raised/80 px-3 py-2.5">
                      <span className="size-3 rounded-full ring-2 ring-raised" style={{ background: f.banner_color }} />
                      <span className="font-display text-lg">{f.name}</span>
                      <span className="ml-auto text-sm text-muted">{f.member_count} enlisted</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Faction headquarters on the map. The first two factions are the sides in the battle. */}
        <div className="pointer-events-none absolute inset-0 z-[2] hidden lg:block">
          {factions.map((f, i) => {
            const units = subCount(f.id);
            return (
              <div key={f.id} className="hq geo -translate-x-[14px] -translate-y-1/2" style={geoStyle(proj, campaign.hq[i])}>
                <Link
                  data-obstacle
                  href={`/factions/${f.slug}`}
                  className="animate-marker group pointer-events-auto flex items-center gap-2.5 whitespace-nowrap"
                  style={{ animationDelay: `${700 + i * 160}ms` }}
                >
                  <span className="relative grid size-7 shrink-0 place-items-center">
                    <span className="marker-ping absolute inset-0 rounded-full" style={{ background: f.banner_color, ["--ping-delay" as string]: `${i * 700}ms` }} />
                    <span className="absolute inset-0 rounded-full opacity-25 transition-transform duration-300 group-hover:scale-150" style={{ background: f.banner_color }} />
                    <span data-target data-name={f.name} data-color={f.banner_color} className="relative size-3.5 rounded-full ring-[3px] ring-raised" style={{ background: f.banner_color }} />
                  </span>
                  <span className="rounded-md border border-line bg-raised/95 px-2.5 py-1 shadow-[0_6px_18px_-10px_rgb(18_32_43/0.5)] transition-[border-color,box-shadow,translate] duration-300 group-hover:-translate-y-0.5 group-hover:border-sea group-hover:shadow-[0_14px_30px_-14px_rgb(18_32_43/0.6)]">
                    <ViewTransition name={`unit-name-${f.id}`} share="morph" default="none">
                      <span className="block font-display text-base leading-tight">{f.name}</span>
                    </ViewTransition>
                    <span className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr]">
                      <span className="overflow-hidden text-[0.78rem]">
                        <span className="block text-muted">
                          Headquarters, {f.member_count} enlisted{units ? `, ${units} units` : ""}
                        </span>
                        <span className="block text-sea">Open roster and staff</span>
                      </span>
                    </span>
                  </span>
                </Link>
              </div>
            );
          })}
        </div>

        {/* Map legend doubles as the studio's key facts. */}
        {stats.length > 0 && (
          <dl data-obstacle className="map-legend relative z-[2] mx-5 mb-6 flex flex-wrap gap-x-8 gap-y-3 rounded-md border border-line bg-raised/90 px-4 py-3 backdrop-blur sm:mx-8 lg:absolute lg:bottom-6 lg:left-auto lg:right-6 lg:mx-0 lg:mb-0 lg:w-fit">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="text-[0.78rem] text-muted">{s.label}</dt>
                <dd className="font-display text-xl leading-tight">
                  <CountUp value={s.value} />
                </dd>
              </div>
            ))}
          </dl>
        )}
      </MapStage>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {sp.denied && (
          <div className="pt-8">
            <Notice tone="error">The staff console is for staff, command staff and members holding a task.</Notice>
          </div>
        )}

        {news.length > 0 && (
          <Reveal as="section" className="border-t border-line py-14">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-3xl sm:text-4xl">Dispatches from the studio</h2>
              <Link href="/games" className="text-sea underline-offset-4 hover:underline">
                All games
              </Link>
            </div>
            <ol className="mt-6 divide-y divide-line border-y border-line">
              {news.map((n) => (
                <li key={n.id}>
                  <Link href={`/games/${n.game_slug}#news-${n.id}`} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr_auto] sm:items-baseline sm:gap-6">
                    <time className="font-record text-sm text-muted">{formatDate(n.published_at)}</time>
                    <span className="font-display text-xl">{n.title}</span>
                    <span className="text-sm text-muted">{n.game_title}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </Reveal>
        )}
      </div>
    </>
  );
}
