import type { Metadata } from "next";
import Link from "next/link";
import { Button, Empty, Field, Input, Notice, PageTitle, Select, formatDate } from "@/components/ui";
import { staffPage } from "@/lib/dashboard";
import { query } from "@/lib/db";
import { PERMISSIONS } from "@/lib/permissions";
import { ROBLOX_USER_ID } from "@/lib/profiles/api";

export const metadata: Metadata = { title: "Player profiles" };

type Row = {
  roblox_user_id: string;
  version: number;
  level: number | null;
  xp: string | null;
  updated_at: Date;
  user_id: number | null;
  display_name: string | null;
};

const likeEscape = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

export default async function PlayerProfiles({ searchParams }: PageProps<"/dashboard/profiles">) {
  await staffPage("/dashboard/profiles", PERMISSIONS.PROFILES_MANAGE);
  const sp = await searchParams;
  const games = await query<{ id: number; title: string }>("SELECT id, title FROM games ORDER BY position, id");
  const gameId = Number(typeof sp.game === "string" ? sp.game : "") || games[0]?.id;
  const game = games.find((g) => g.id === gameId);
  const q = (typeof sp.q === "string" ? sp.q : "").trim().slice(0, 60);

  if (!game) {
    return (
      <div className="space-y-8">
        <PageTitle title="Player profiles" />
        <Notice>
          Add a game first in <Link href="/dashboard/games" className="text-sea underline">Games</Link>.
        </Notice>
      </div>
    );
  }

  const rows = await query<Row>(
    `SELECT p.roblox_user_id, p.version, (p.profile->>'level')::int AS level, p.profile->>'xp' AS xp, p.updated_at,
            u.id AS user_id, u.display_name
     FROM game_profiles p
     LEFT JOIN linked_accounts l ON l.provider = 'roblox' AND l.provider_account_id = p.roblox_user_id
     LEFT JOIN users u ON u.id = l.user_id
     WHERE p.game_id = $1
       AND ($2 = '' OR p.roblox_user_id = $2 OR u.display_name ILIKE '%' || $3 || '%')
     ORDER BY p.updated_at DESC LIMIT 50`,
    [game.id, q, likeEscape(q)]
  );
  const isId = ROBLOX_USER_ID.test(q);

  return (
    <div className="space-y-8">
      <PageTitle title="Player profiles" lead="Each player's level, xp, stats and unlocks, per game. Corrections are versioned and audited." />

      <form className="grid gap-4 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
        <Field label="Game">
          <Select name="game" defaultValue={game.id}>
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Find a player" hint="Roblox user id, or the linked member's name.">
          <Input name="q" defaultValue={q} maxLength={60} />
        </Field>
        <Button type="submit">Search</Button>
      </form>

      {rows.length === 0 ? (
        <Empty title={q ? "No matching profiles" : "No profiles yet"}>
          {isId ? (
            <>
              Roblox user {q} has no profile in {game.title} yet.{" "}
              <Link href={`/dashboard/profiles/${game.id}/${q}`} className="text-sea underline">
                Open it anyway
              </Link>{" "}
              to create one.
            </>
          ) : (
            "Profiles appear here once the game saves them."
          )}
        </Empty>
      ) : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.roblox_user_id}>
              <Link
                href={`/dashboard/profiles/${game.id}/${r.roblox_user_id}`}
                className="flex flex-wrap items-center gap-4 rounded-lg border border-line bg-raised px-4 py-3 hover:border-sea"
              >
                <span className="flex-1">
                  <span className="font-medium">{r.display_name ?? "Not linked"}</span>
                  <span className="block font-mono text-sm text-muted">Roblox {r.roblox_user_id}</span>
                </span>
                <span className="text-sm text-muted">
                  Level {r.level ?? 1} · {r.xp ?? 0} xp · version {r.version} · {formatDate(r.updated_at, true)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
