import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KindTag, StatusTag, versionLabel } from "@/components/game-tags";
import { Lightbox } from "@/components/lightbox";
import { Markdown } from "@/components/markdown";
import { formatDate } from "@/components/ui";
import { plainSummary } from "@/lib/community";
import { gameBySlug, timeline } from "@/lib/games/data";
import { publicUrl } from "@/lib/media/store";

async function load(params: Promise<{ slug: string; entry: string }>) {
  const { slug, entry } = await params;
  const game = await gameBySlug(slug);
  if (!game) return null;
  // Newest first, published only: drafts never reach this list.
  const entries = await timeline(game.id);
  const at = entries.findIndex((e) => e.slug === entry);
  if (at < 0) return null;
  return { game, entry: entries[at], newer: entries[at - 1] ?? null, older: entries[at + 1] ?? null };
}

export async function generateMetadata({ params }: PageProps<"/games/[slug]/[entry]">): Promise<Metadata> {
  const found = await load(params);
  if (!found) return { title: "Update" };
  const { game, entry } = found;
  return { title: `${entry.title} (${game.title} ${versionLabel(entry)})`, description: plainSummary(entry.body, 160) || undefined };
}

export default async function EntryPage({ params }: PageProps<"/games/[slug]/[entry]">) {
  const found = await load(params);
  if (!found) notFound();
  const { game, entry, newer, older } = found;
  const shots = entry.media.map((m, i) => ({ src: publicUrl(m.key), width: m.width, height: m.height, alt: `${entry.title}, screenshot ${i + 1}` }));

  return (
    <article className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/games" className="hover:text-ink">
          Games
        </Link>
        <span aria-hidden> / </span>
        <Link href={`/games/${game.slug}`} className="hover:text-ink">
          {game.title}
        </Link>{" "}
        <StatusTag status={game.status} className="ml-1 align-middle" />
      </nav>

      <header className="mt-6 border-t-2 border-ink pt-4">
        <p className="flex flex-wrap items-center gap-2 text-muted">
          <KindTag kind={entry.kind} />
          <span className="font-semibold text-ink">{versionLabel(entry)}</span>
          <span aria-hidden>·</span>
          <time dateTime={entry.published_at!.toISOString()}>{formatDate(entry.published_at)}</time>
          {entry.author && (
            <>
              <span aria-hidden>·</span>
              <span>{entry.author}</span>
            </>
          )}
        </p>
        <h1 className="mt-2 text-5xl leading-none">{entry.title}</h1>
      </header>

      <Markdown source={entry.body} className="mt-8" />

      {shots.length > 0 && (
        <section aria-labelledby="screenshots" className="mt-10">
          <h2 id="screenshots" className="ruled text-2xl">
            Screenshots
          </h2>
          <Lightbox shots={shots} className="mt-4" sizes="(min-width: 768px) 15rem, 33vw" />
        </section>
      )}

      <nav aria-label="More updates" className="mt-14 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
        {older ? (
          <Link href={`/games/${game.slug}/${older.slug}`} className="group block">
            <span className="text-sm text-muted">Previous: {versionLabel(older)}</span>
            <span className="block font-semibold group-hover:text-sea">{older.title}</span>
          </Link>
        ) : (
          <span className="text-sm text-muted">This is the first update.</span>
        )}
        {newer ? (
          <Link href={`/games/${game.slug}/${newer.slug}`} className="group block sm:text-right">
            <span className="text-sm text-muted">Next: {versionLabel(newer)}</span>
            <span className="block font-semibold group-hover:text-sea">{newer.title}</span>
          </Link>
        ) : (
          <span className="text-sm text-muted sm:text-right">This is the latest update.</span>
        )}
      </nav>
    </article>
  );
}
