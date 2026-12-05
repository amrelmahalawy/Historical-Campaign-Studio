import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Field, PageTitle, Textarea } from "@/components/ui";
import { saveGameProfile } from "@/lib/actions/profiles";
import { staffPage } from "@/lib/dashboard";
import { one } from "@/lib/db";
import { PERMISSIONS } from "@/lib/permissions";
import { ROBLOX_USER_ID } from "@/lib/profiles/api";
import { MAX_PROFILE_BYTES } from "@/lib/profiles/rules";
import { getProfile, memberFor } from "@/lib/profiles/store";

export const metadata: Metadata = { title: "Player profile" };

export default async function PlayerProfile({ params }: PageProps<"/dashboard/profiles/[gameId]/[robloxUserId]">) {
  const { gameId: rawGame, robloxUserId } = await params;
  await staffPage(`/dashboard/profiles/${rawGame}/${robloxUserId}`, PERMISSIONS.PROFILES_MANAGE);
  const gameId = Number(rawGame);
  if (!Number.isInteger(gameId) || gameId <= 0 || !ROBLOX_USER_ID.test(robloxUserId)) notFound();
  const game = await one<{ id: number; title: string }>("SELECT id, title FROM games WHERE id = $1", [gameId]);
  if (!game) notFound();

  const [stored, member] = await Promise.all([getProfile(game.id, robloxUserId), memberFor(robloxUserId)]);
  const p = stored.profile;
  const stats = Object.entries(p.stats).sort(([a], [b]) => a.localeCompare(b));

  return (
    <div className="space-y-8">
      <p className="text-sm">
        <Link href={`/dashboard/profiles?game=${game.id}`} className="text-sea underline-offset-4 hover:underline">
          Player profiles
        </Link>{" "}
        <span className="text-muted">/ {game.title}</span>
      </p>
      <PageTitle
        title={member ? member.displayName : `Roblox ${robloxUserId}`}
        lead={
          <>
            {game.title} · Roblox user {robloxUserId} ·{" "}
            {stored.version === 0 ? "no profile saved yet" : `version ${stored.version}`}
            {member && (
              <>
                {" · "}
                <Link href={`/profile/${member.userId}`} className="text-sea underline-offset-4 hover:underline">
                  service record
                </Link>
              </>
            )}
          </>
        }
      />

      <section className="grid gap-4 sm:grid-cols-4">
        {[
          ["Level", p.level],
          ["XP", p.xp],
          ["Unlocks", p.unlocks.length],
          ["Loadout slots", Object.keys(p.loadout).length]
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-line bg-raised px-4 py-3">
            <p className="text-sm text-muted">{label}</p>
            <p className="font-record text-2xl tabular-nums">{value}</p>
          </div>
        ))}
      </section>

      {stats.length > 0 && (
        <section>
          <h2 className="text-xl">Stats</h2>
          <table className="mt-3 w-full max-w-md text-[0.95rem]">
            <tbody className="[&_td]:py-1.5 [&_td:last-child]:text-right [&_tr]:border-b [&_tr]:border-line">
              {stats.map(([k, v]) => (
                <tr key={k}>
                  <td className="font-mono text-sm">{k}</td>
                  <td className="tabular-nums">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <section className="rounded-lg border border-line bg-raised p-5">
        <h2 className="text-xl">Correct this profile</h2>
        <p className="mt-1 text-sm text-muted">
          Edit the JSON and save. Stat names are lowercase letters, digits and underscores; at most 100 stats, 1000 unlocks and{" "}
          {MAX_PROFILE_BYTES / 1024} KB in all. If the game saves in the meantime, your save is refused so nothing is lost.
        </p>
        <p className="mt-2 text-sm text-muted">
          Edit while the player is offline. The game merges by keeping the higher value, so lowering a stat while they play gets undone by their next save.
        </p>
        <ActionForm action={saveGameProfile} className="mt-4 space-y-4">
          <input type="hidden" name="gameId" value={game.id} />
          <input type="hidden" name="robloxUserId" value={robloxUserId} />
          <input type="hidden" name="version" value={stored.version} />
          <Field label="Profile">
            <Textarea name="json" rows={18} spellCheck={false} className="font-mono text-sm" defaultValue={JSON.stringify(p, null, 2)} />
          </Field>
          <SubmitButton>Save profile</SubmitButton>
        </ActionForm>
      </section>
    </div>
  );
}
