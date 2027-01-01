import "server-only";
import type { PoolClient } from "pg";
import { one, query, transaction } from "@/lib/db";
import { audit } from "@/lib/events";
import { factionIdOf } from "@/lib/ranks";
import { syncLater } from "@/lib/titles/sync";
import { DEFAULT_PROFILE, applyDelta, isStatKey, levelFor, parseProfile, statOf, type GameProfile } from "./rules";

/*
  Reads and writes players' game profiles. Writes are optimistic: a save
  names the version it loaded and only lands if nobody wrote in between
  (like Roblox's UpdateAsync). Match results go through applyBatch, which
  adds deltas under a row lock so concurrent servers never lose a kill.
*/

export type StoredProfile = { version: number; profile: GameProfile };

/** Thrown by applyBatch when a delta would push a profile past its limits. */
export class ProfileLimitError extends Error {}

function normalise(raw: unknown): GameProfile {
  const merged = { ...DEFAULT_PROFILE, ...(raw && typeof raw === "object" ? (raw as Partial<GameProfile>) : {}) };
  return merged as GameProfile;
}

export async function getProfile(gameId: number, robloxUserId: string): Promise<StoredProfile> {
  const row = await one<{ version: number; profile: unknown }>(
    "SELECT version, profile FROM game_profiles WHERE game_id = $1 AND roblox_user_id = $2",
    [gameId, robloxUserId]
  );
  if (!row) return { version: 0, profile: { ...DEFAULT_PROFILE } };
  return { version: row.version, profile: normalise(row.profile) };
}

export async function saveProfile(
  gameId: number,
  robloxUserId: string,
  expectedVersion: number,
  profile: GameProfile,
  actor: { keyId: number | null } | { userId: number }
): Promise<{ ok: true; version: number } | { ok: false; current: StoredProfile }> {
  const body = JSON.stringify(profile);
  const row =
    expectedVersion === 0
      ? await one<{ version: number }>(
          `INSERT INTO game_profiles (game_id, roblox_user_id, profile, version) VALUES ($1, $2, $3::jsonb, 1)
           ON CONFLICT (game_id, roblox_user_id) DO NOTHING RETURNING version`,
          [gameId, robloxUserId, body]
        )
      : await one<{ version: number }>(
          `UPDATE game_profiles SET profile = $3::jsonb, version = version + 1, updated_at = now()
           WHERE game_id = $1 AND roblox_user_id = $2 AND version = $4 RETURNING version`,
          [gameId, robloxUserId, body, expectedVersion]
        );
  if (!row) return { ok: false, current: await getProfile(gameId, robloxUserId) };
  // Earned titles (game level, game stats) for the linked member, after the response.
  syncLater([robloxUserId]);

  // Staff corrections are audited; routine saves from game servers are not (there are too many).
  if ("userId" in actor) {
    await audit(actor.userId, "profile.update", "game_profile", `${gameId}:${robloxUserId}`, {
      game: gameId,
      roblox_user_id: robloxUserId,
      version: row.version
    });
  }
  return { ok: true, version: row.version };
}

export type BatchEntry = { robloxUserId: string; xp?: number; stats?: Record<string, number> };

/** Several entries for the same player become one. */
function mergeEntries(entries: BatchEntry[]): BatchEntry[] {
  const byUser = new Map<string, { xp: number; stats: Record<string, number> }>();
  for (const e of entries) {
    const cur = byUser.get(e.robloxUserId) ?? { xp: 0, stats: {} };
    cur.xp += e.xp ?? 0;
    for (const [k, v] of Object.entries(e.stats ?? {})) {
      if (isStatKey(k)) cur.stats[k] = statOf(cur.stats, k) + v;
    }
    byUser.set(e.robloxUserId, cur);
  }
  // A fixed lock order stops two batches touching the same players from deadlocking.
  return [...byUser.entries()]
    .sort(([a], [b]) => (a.length - b.length) || (a < b ? -1 : a > b ? 1 : 0))
    .map(([robloxUserId, d]) => ({ robloxUserId, ...d }));
}

function withDelta(profile: GameProfile, entry: BatchEntry): GameProfile {
  const next = applyDelta(profile, entry);
  next.level = Math.max(next.level, levelFor(next.xp));
  const checked = parseProfile(next);
  if (!checked.ok) throw new ProfileLimitError(`Player ${entry.robloxUserId}: ${checked.error}`);
  return checked.profile;
}

async function applyOne(client: PoolClient, gameId: number, entry: BatchEntry): Promise<number> {
  const fresh = withDelta({ ...DEFAULT_PROFILE }, entry);
  const inserted = await client.query(
    `INSERT INTO game_profiles (game_id, roblox_user_id, profile, version) VALUES ($1, $2, $3::jsonb, 1)
     ON CONFLICT (game_id, roblox_user_id) DO NOTHING RETURNING version`,
    [gameId, entry.robloxUserId, JSON.stringify(fresh)]
  );
  if (inserted.rowCount) return 1;

  const { rows } = await client.query<{ profile: unknown }>(
    "SELECT profile FROM game_profiles WHERE game_id = $1 AND roblox_user_id = $2 FOR UPDATE",
    [gameId, entry.robloxUserId]
  );
  const next = withDelta(normalise(rows[0].profile), entry);
  const updated = await client.query<{ version: number }>(
    `UPDATE game_profiles SET profile = $3::jsonb, version = version + 1, updated_at = now()
     WHERE game_id = $1 AND roblox_user_id = $2 RETURNING version`,
    [gameId, entry.robloxUserId, JSON.stringify(next)]
  );
  return updated.rows[0].version;
}

/**
 * Adds every entry's xp and stat deltas in one transaction: all land or none
 * do. Level only ever rises to match xp (staff may have set it higher).
 * Returns each updated player's new version, keyed by Roblox user id.
 */
export async function applyBatch(gameId: number, entries: BatchEntry[]): Promise<Record<string, number>> {
  const merged = mergeEntries(entries);
  const versions = await transaction(async (client) => {
    const out: Record<string, number> = {};
    for (const entry of merged) out[entry.robloxUserId] = await applyOne(client, gameId, entry);
    return out;
  });
  // Committed: check earned titles for players linked to a site account, after the response.
  syncLater(Object.keys(versions));
  return versions;
}

export type LinkedMember = {
  userId: number;
  displayName: string;
  faction: string | null;
  unit: string | null;
  rank: string | null;
  roles: string[];
};

/** The site member who linked this Roblox account, with their main unit and rank, or null. */
export async function memberFor(robloxUserId: string): Promise<LinkedMember | null> {
  const user = await one<{ id: number; display_name: string }>(
    `SELECT u.id, u.display_name FROM linked_accounts l JOIN users u ON u.id = l.user_id
     WHERE l.provider = 'roblox' AND l.provider_account_id = $1`,
    [robloxUserId]
  );
  if (!user) return null;
  const [membership, roles] = await Promise.all([
    // Their highest-ranked membership, oldest first on a tie.
    one<{ unit_id: number; unit: string; rank: string | null }>(
      `SELECT m.org_unit_id AS unit_id, o.name AS unit, r.name AS rank
       FROM member_org_units m JOIN org_units o ON o.id = m.org_unit_id
       LEFT JOIN faction_ranks r ON r.id = m.rank_id
       WHERE m.user_id = $1 ORDER BY r.rank_order DESC NULLS LAST, m.joined_at LIMIT 1`,
      [user.id]
    ),
    query<{ name: string }>(
      "SELECT r.name FROM roles r JOIN user_roles ur ON ur.role_id = r.id WHERE ur.user_id = $1 ORDER BY r.position DESC",
      [user.id]
    )
  ]);
  let faction: string | null = null;
  if (membership) {
    const factionId = await factionIdOf(membership.unit_id);
    if (factionId !== null) {
      faction = (await one<{ name: string }>("SELECT name FROM org_units WHERE id = $1", [factionId]))?.name ?? null;
    }
  }
  return {
    userId: user.id,
    displayName: user.display_name,
    faction,
    unit: membership?.unit ?? null,
    rank: membership?.rank ?? null,
    roles: roles.map((r) => r.name)
  };
}

/** Every game profile held for a Roblox account, for the member's service record. */
export async function profilesFor(robloxUserId: string): Promise<{ gameId: number; title: string; profile: GameProfile }[]> {
  const rows = await query<{ game_id: number; title: string; profile: unknown }>(
    `SELECT p.game_id, g.title, p.profile FROM game_profiles p JOIN games g ON g.id = p.game_id
     WHERE p.roblox_user_id = $1 ORDER BY g.position, g.id`,
    [robloxUserId]
  );
  return rows.map((r) => ({ gameId: r.game_id, title: r.title, profile: normalise(r.profile) }));
}
