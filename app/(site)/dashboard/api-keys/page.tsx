import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ApiKeyCreate } from "@/components/api-key-create";
import { Empty, Input, Notice, PageTitle, formatDate } from "@/components/ui";
import { revokeApiKey, updateApiKeyLimit } from "@/lib/actions/apikeys";
import { staffPage } from "@/lib/dashboard";
import { query } from "@/lib/db";
import { PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: "API keys" };

type Key = {
  id: number;
  name: string;
  prefix: string;
  game: string;
  creator: string | null;
  created_at: Date;
  last_used_at: Date | null;
  revoked_at: Date | null;
  rate_limit: number;
};

export default async function ApiKeysAdmin() {
  await staffPage("/dashboard/api-keys", PERMISSIONS.APIKEYS_MANAGE);
  const [games, keys] = await Promise.all([
    query<{ id: number; title: string }>("SELECT id, title FROM games ORDER BY position, id"),
    query<Key>(
      `SELECT k.id, k.name, k.prefix, g.title AS game, u.display_name AS creator, k.created_at, k.last_used_at, k.revoked_at, k.rate_limit
       FROM api_keys k JOIN games g ON g.id = k.game_id LEFT JOIN users u ON u.id = k.created_by
       ORDER BY k.revoked_at IS NOT NULL, k.created_at DESC`
    )
  ]);

  return (
    <div className="space-y-8">
      <PageTitle
        title="API keys"
        lead="Roblox game servers use these to read and save player profiles and report matches. Each key works for one game only, up to its own number of requests a minute."
      />
      <section className="rounded-lg border border-line bg-raised p-5">
        <h2 className="mb-4 text-xl">Create a key</h2>
        {games.length === 0 ? (
          <Notice>
            Add a game first in <Link href="/dashboard/games" className="text-sea underline">Games</Link>.
          </Notice>
        ) : (
          <ApiKeyCreate games={games} />
        )}
        <p className="mt-4 text-sm text-muted">
          How to call the API from Roblox: see <code>docs/roblox-api.md</code> in the site&apos;s repository.
        </p>
      </section>

      {keys.length === 0 ? (
        <Empty title="No keys yet">Create one above and paste it into your game&apos;s server-only secret store.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full text-left text-[0.95rem]">
            <thead className="bg-raised text-sm text-muted">
              <tr className="[&_th]:px-4 [&_th]:py-2.5 [&_th]:font-medium">
                <th>Name</th>
                <th>Key</th>
                <th>Game</th>
                <th>Created by</th>
                <th>Last used</th>
                <th>Requests a minute</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="[&_td]:px-4 [&_td]:py-3 [&_tr]:border-t [&_tr]:border-line">
              {keys.map((k) => (
                <tr key={k.id} className={k.revoked_at ? "opacity-60" : undefined}>
                  <td className="font-medium">{k.name}</td>
                  <td className="font-mono text-sm">hcs_{k.prefix}…</td>
                  <td>{k.game}</td>
                  <td>
                    {k.creator ?? "Former member"}
                    <span className="block text-sm text-muted">{formatDate(k.created_at)}</span>
                  </td>
                  <td>{k.last_used_at ? formatDate(k.last_used_at, true) : "Never"}</td>
                  <td>
                    {k.revoked_at ? (
                      <span className="tabular-nums">{k.rate_limit.toLocaleString("en")}</span>
                    ) : (
                      <ActionForm action={updateApiKeyLimit} className="flex items-center gap-2">
                        <input type="hidden" name="id" value={k.id} />
                        <Input
                          name="rateLimit"
                          type="number"
                          min={10}
                          max={100000}
                          step={1}
                          defaultValue={k.rate_limit}
                          aria-label={`Requests a minute for ${k.name}`}
                          className="w-28 tabular-nums"
                          required
                        />
                        <SubmitButton variant="quiet" size="sm" pendingLabel="…">
                          Save
                        </SubmitButton>
                      </ActionForm>
                    )}
                  </td>
                  <td className="text-right">
                    {k.revoked_at ? (
                      <span className="text-sm text-muted">Revoked {formatDate(k.revoked_at)}</span>
                    ) : (
                      <ActionForm action={revokeApiKey} confirm={`Revoke “${k.name}”? Game servers using it stop working straight away.`}>
                        <input type="hidden" name="id" value={k.id} />
                        <SubmitButton variant="danger" size="sm" pendingLabel="Revoking…">
                          Revoke
                        </SubmitButton>
                      </ActionForm>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
