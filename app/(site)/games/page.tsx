import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { StatusTag, versionLabel } from "@/components/game-tags";
import { Empty, PageTitle, formatDate } from "@/components/ui";
import { plainSummary } from "@/lib/community";
import { latestRelease, listGames } from "@/lib/games/data";
import { publicUrl } from "@/lib/media/store";

export const metadata: Metadata = { title: "Games" };

export default async function GamesPage() {
  const games = await Promise.all((await listGames()).map(async (g) => ({ ...g, latest: await latestRelease(g.id) })));

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <PageTitle title="Games" lead="Every game the studio has shipped or is building, with its latest version. Open one for its full history and patch notes." />

      {games.length === 0 ? (
        <div className="mt-10">
          <Empty title="No games listed yet" />
        </div>
      ) : (
        <ul className="mt-10 border-t-2 border-ink">
          {games.map((g, i) => (
            <li key={g.id} className="border-b border-line">
              <Link href={`/games/${g.slug}`} className="group grid gap-4 py-5 sm:grid-cols-[15rem_minmax(0,1fr)] sm:gap-6">
                <span className="relative block aspect-[16/7] overflow-hidden rounded-[2px] border border-line" style={{ background: g.banner_color }}>
                  {g.banner && (
                    <Image
                      src={publicUrl(g.banner.key)}
                      alt=""
                      width={g.banner.width}
                      height={g.banner.height}
                      sizes="(min-width: 640px) 15rem, 100vw"
                      loading={i < 3 ? "eager" : "lazy"}
                      className="h-full w-full object-cover"
                    />
                  )}
                </span>
                <span className="min-w-0 self-center">
                  <StatusTag status={g.status} />
                  <span className="mt-1.5 block font-display text-3xl leading-none group-hover:text-sea">{g.title}</span>
                  <span className="mt-1.5 block text-sm text-muted">
                    {g.latest ? `${versionLabel(g.latest)}, ${formatDate(g.latest.published_at)}` : "No updates yet"}
                  </span>
                  {g.description && <span className="mt-1 line-clamp-2 block text-[0.95rem] text-muted">{plainSummary(g.description)}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
