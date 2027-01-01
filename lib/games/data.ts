import "server-only";
import { unstable_cache } from "next/cache";
import { query } from "@/lib/db";
import type { MediaRow } from "@/lib/media/rules";
import type { GameStatus, ReleaseKind } from "./labels";

export type Game = {
  id: number;
  title: string;
  slug: string;
  description: string | null;
  roblox_url: string | null;
  status: GameStatus;
  banner: MediaRow | null;
  position: number;
  /** Fallback tint for games without a banner image. */
  banner_color: string;
};

export type ReleaseWithMedia = {
  id: number;
  game_id: number;
  kind: ReleaseKind;
  version: string | null;
  title: string;
  slug: string;
  body: string;
  draft: boolean;
  published_at: Date | null;
  author: string | null;
  media: MediaRow[];
};

type GameRow = Omit<Game, "banner"> & {
  b_id: number | null;
  b_bucket: MediaRow["bucket"] | null;
  b_key: string | null;
  b_width: number | null;
  b_height: number | null;
  b_bytes: number | null;
};

const GAME_SELECT = `SELECT g.id, g.title, g.slug, g.description, g.roblox_url, g.status, g.position, g.banner_color,
    m.id AS b_id, m.bucket AS b_bucket, m.key AS b_key, m.width AS b_width, m.height AS b_height, m.bytes AS b_bytes
  FROM games g LEFT JOIN media m ON m.id = g.banner_media_id`;

function toGame(r: GameRow): Game {
  const { b_id, b_bucket, b_key, b_width, b_height, b_bytes, ...rest } = r;
  const banner =
    b_id === null ? null : ({ id: b_id, bucket: b_bucket!, key: b_key!, width: b_width!, height: b_height!, bytes: b_bytes! } satisfies MediaRow);
  return { ...rest, banner };
}

/** unstable_cache stores JSON, so dates come back as strings. Turn them back into Dates. */
function revive(r: ReleaseWithMedia): ReleaseWithMedia {
  return { ...r, published_at: r.published_at ? new Date(r.published_at) : null };
}

async function loadGames(): Promise<Game[]> {
  return (await query<GameRow>(`${GAME_SELECT} ORDER BY g.position, g.id`)).map(toGame);
}

const cachedGames = unstable_cache(
  loadGames,
  ["games:list"],
  { tags: ["games"] }
);

export async function listGames(): Promise<Game[]> {
  return cachedGames();
}

/** Uncached, for the dashboard: staff must see their own edit straight away. */
export async function gameById(id: number): Promise<Game | null> {
  return (await loadGames()).find((g) => g.id === id) ?? null;
}

export async function gameBySlug(slug: string): Promise<Game | null> {
  return (await listGames()).find((g) => g.slug === slug) ?? null;
}

/** Newest-first published entries. Drafts and unpublished rows never leave SQL. */
const RELEASE_SELECT = `SELECT r.id, r.game_id, r.kind, r.version, r.title, r.slug, r.body, r.draft, r.published_at,
    u.display_name AS author,
    COALESCE((
      SELECT json_agg(json_build_object('id', m.id, 'bucket', m.bucket, 'key', m.key, 'width', m.width, 'height', m.height, 'bytes', m.bytes) ORDER BY rm.position)
      FROM release_media rm JOIN media m ON m.id = rm.media_id WHERE rm.release_id = r.id
    ), '[]'::json) AS media
  FROM game_releases r LEFT JOIN users u ON u.id = r.author_user_id
  WHERE r.game_id = $1 AND r.draft = false AND r.published_at IS NOT NULL`;

function cachedTimeline(gameId: number) {
  return unstable_cache(
    async () => query<ReleaseWithMedia>(`${RELEASE_SELECT} ORDER BY r.published_at DESC, r.id DESC`, [gameId]),
    ["games:timeline", String(gameId)],
    { tags: ["games", `game:${gameId}`] }
  )();
}

export async function timeline(gameId: number): Promise<ReleaseWithMedia[]> {
  return (await cachedTimeline(gameId)).map(revive);
}

export async function entry(gameId: number, slug: string): Promise<ReleaseWithMedia | null> {
  return (await timeline(gameId)).find((r) => r.slug === slug) ?? null;
}

export async function latestRelease(gameId: number): Promise<ReleaseWithMedia | null> {
  return (await timeline(gameId))[0] ?? null;
}

/** The game to feature: first released game with a Roblox link, otherwise the first in early access. */
export async function flagshipGame(): Promise<Game | null> {
  const games = (await listGames()).filter((g) => g.roblox_url);
  return games.find((g) => g.status === "released") ?? games.find((g) => g.status === "early_access") ?? null;
}

export type RecentEntry = ReleaseWithMedia & { game: Pick<Game, "id" | "title" | "slug" | "status"> };

/** The newest published entries across every game that isn't retired, newest first. */
export async function recentReleases(limit: number): Promise<RecentEntry[]> {
  const games = (await listGames()).filter((g) => g.status !== "retired");
  const perGame = await Promise.all(
    games.map(async (g) => (await timeline(g.id)).slice(0, limit).map((r) => ({ ...r, game: { id: g.id, title: g.title, slug: g.slug, status: g.status } })))
  );
  return perGame
    .flat()
    .sort((a, b) => b.published_at!.getTime() - a.published_at!.getTime())
    .slice(0, limit);
}
