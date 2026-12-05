import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { BloodSpatter, Cartridge, DogTag } from "@/components/arms";
import { Avatar, Field, Input, RoleChip, Select, Textarea, formatDate } from "@/components/ui";
import { awardMedal, issueWarning, removeWarning, revokeMedal } from "@/lib/actions/career";
import { outranks } from "@/lib/access";
import { can, getCurrentUser, loadRoles } from "@/lib/auth";
import { one, query } from "@/lib/db";
import { PERMISSIONS } from "@/lib/permissions";
import { profilesFor } from "@/lib/profiles/store";

type User = { id: number; display_name: string; avatar_url: string | null; is_owner: boolean; created_at: Date };

async function load(raw: string) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) return null;
  return one<User>("SELECT id, display_name, avatar_url, is_owner, created_at FROM users WHERE id = $1", [id]);
}

export async function generateMetadata({ params }: PageProps<"/profile/[id]">): Promise<Metadata> {
  const u = await load((await params).id);
  return { title: u ? `${u.display_name}'s service record` : "Service record" };
}

function Line({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr] items-baseline gap-3 py-1.5">
      <dt className="text-sm opacity-70">{label}</dt>
      <dd className="font-record">{children}</dd>
    </div>
  );
}

export default async function ProfilePage({ params }: PageProps<"/profile/[id]">) {
  const user = await load((await params).id);
  if (!user) notFound();
  const me = await getCurrentUser();
  const isSelf = me?.id === user.id;
  const careerStaff = !!me && can(me, PERMISSIONS.CAREER_MANAGE) && (await outranks(me, user.id));
  const seeWarnings = isSelf || (me && can(me, PERMISSIONS.CAREER_MANAGE));

  const [roles, units, history, medals, stats, links, warnings, catalog] = await Promise.all([
    loadRoles(user.id),
    query<{ name: string; slug: string; rank_name: string | null; banner_color: string; joined_at: Date }>(
      `SELECT o.name, o.slug, r.name AS rank_name, o.banner_color, m.joined_at FROM member_org_units m
       JOIN org_units o ON o.id = m.org_unit_id LEFT JOIN faction_ranks r ON r.id = m.rank_id WHERE m.user_id = $1 ORDER BY m.joined_at`,
      [user.id]
    ),
    query<{ id: number; event_type: string; unit: string | null; note: string | null; created_at: Date }>(
      `SELECT h.id, h.event_type, COALESCE(o.name, h.org_unit_name_snapshot) AS unit, h.note, h.created_at
       FROM member_org_history h LEFT JOIN org_units o ON o.id = h.org_unit_id
       WHERE h.user_id = $1 ORDER BY h.created_at DESC LIMIT 40`,
      [user.id]
    ),
    query<{ id: number; name: string; color: string; icon: string | null; note: string | null; awarded_at: Date }>(
      `SELECT mm.id, md.name, md.color, md.icon, mm.note, mm.awarded_at FROM member_medals mm
       JOIN medals md ON md.id = mm.medal_id WHERE mm.user_id = $1 ORDER BY mm.awarded_at`,
      [user.id]
    ),
    one<{ kills: number; deaths: number; assists: number; wins: number; losses: number; playtime_minutes: number }>(
      "SELECT kills, deaths, assists, wins, losses, playtime_minutes FROM member_stats WHERE user_id = $1",
      [user.id]
    ),
    // Discord/Roblox names are shown to signed-in members only. Google is never shown.
    me
      ? query<{ provider: string; username: string | null }>(
          "SELECT provider, username FROM linked_accounts WHERE user_id = $1 AND provider IN ('discord', 'roblox') ORDER BY provider, linked_at",
          [user.id]
        )
      : Promise.resolve([]),
    seeWarnings
      ? query<{ id: number; reason: string; created_at: Date; issuer: string | null }>(
          `SELECT w.id, w.reason, w.created_at, u.display_name AS issuer FROM member_warnings w
           LEFT JOIN users u ON u.id = w.issued_by WHERE w.user_id = $1 ORDER BY w.created_at DESC`,
          [user.id]
        )
      : Promise.resolve([]),
    careerStaff ? query<{ id: number; name: string }>("SELECT id, name FROM medals ORDER BY name") : Promise.resolve([])
  ]);

  // Game profiles, one per game, only when the member has linked a Roblox account.
  const roblox = await one<{ provider_account_id: string }>(
    "SELECT provider_account_id FROM linked_accounts WHERE user_id = $1 AND provider = 'roblox' ORDER BY linked_at LIMIT 1",
    [user.id]
  );
  const gameProfiles = roblox ? await profilesFor(roblox.provider_account_id) : [];

  const kd = stats && stats.deaths ? (stats.kills / stats.deaths).toFixed(2) : stats?.kills ? String(stats.kills) : "0.00";
  const hours = stats ? Math.floor(stats.playtime_minutes / 60) : 0;
  const serial = String(user.id).padStart(6, "0");
  const EVENT: Record<string, string> = { joined: "Joined", left: "Left", rank_change: "Rank changed in" };

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <article className="dossier relative rounded-sm px-6 py-8 shadow-[0_30px_60px_-35px_rgb(0_0_0/0.55)] sm:px-12 sm:py-12">
        {/* Status stamp, pressed onto the file as it opens. */}
        <div
          aria-hidden
          className="stamp pointer-events-none absolute right-6 top-8 hidden rounded-sm border-[3px] border-double px-3 py-1 font-record text-lg font-bold tracking-wide sm:block"
          style={{ color: units.length ? "#2f6b45" : "#a83a28", borderColor: "currentColor" }}
        >
          {units.length ? "Active service" : "In reserve"}
        </div>
        {/* Wear on the file: dried blood that soaked into the folder. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-sm">
          <BloodSpatter seed={user.id * 31 + 7} className="blood absolute -bottom-16 -right-14 w-64 rotate-12 opacity-60 sm:w-80" />
          <BloodSpatter seed={user.id * 17 + 3} className="blood absolute left-[10.5rem] top-3 w-14 opacity-50" />
        </div>
        {/* Folder tab */}
        <div className="absolute -top-7 left-10 rounded-t-md bg-[var(--color-manila-deep)] px-5 pb-2 pt-1.5 font-record text-sm text-graphite dark:bg-[#3a3629] dark:text-[#e8dfc6]">
          File {serial}
        </div>

        <header className="grid gap-8 border-b-2 border-current/25 pb-8 sm:grid-cols-[auto_1fr] lg:grid-cols-[auto_1fr_auto]">
          <div className="relative w-fit -rotate-2 transition-transform duration-500 hover:rotate-0">
            <div className="bg-white p-2 pb-6 shadow-md dark:bg-[#ece5d0]">
              <Avatar src={user.avatar_url} name={user.display_name} size={132} className="rounded-none" />
            </div>
            <span className="absolute -top-3 left-1/2 h-8 w-3 -translate-x-1/2 rounded-full border-2 border-[#8a8a86] bg-transparent" aria-hidden />
          </div>
          <div>
            <p className="font-record text-sm opacity-70">Service record</p>
            <h1 className="mt-1 text-5xl text-current sm:text-6xl">{user.display_name}</h1>
            <dl className="mt-4">
              <Line label="Enlisted">{formatDate(user.created_at)}</Line>
              {user.is_owner && <Line label="Standing">Studio owner</Line>}
              {links.map((l, i) => (
                <Line key={i} label={l.provider === "discord" ? "Discord" : "Roblox"}>
                  {l.username || "Linked"}
                </Line>
              ))}
            </dl>
            {roles.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2">
                {roles.map((r) => (
                  <li key={r.id}>
                    <RoleChip name={r.name} color={r.color} />
                  </li>
                ))}
              </ul>
            )}
            {isSelf && (
              <p className="mt-4 text-sm">
                <Link href="/account" className="underline underline-offset-4">
                  Edit your name and linked accounts
                </Link>
              </p>
            )}
          </div>
          <DogTag
            className="mr-4 mt-20 hidden self-start lg:block"
            lines={[user.display_name.toUpperCase(), `NO. ${serial}`, roles[0]?.name.toUpperCase() || "HCS"]}
          />
        </header>

        <div className="grid gap-10 pt-8 lg:grid-cols-2">
          <section>
            <h2 className="text-2xl">Assignments</h2>
            {units.length === 0 ? (
              <p className="mt-2 font-record opacity-70">Unassigned.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {units.map((u) => (
                  <li key={u.slug} className="flex items-baseline gap-3">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: u.banner_color }} />
                    <Link href={`/factions/${u.slug}`} className="font-medium underline-offset-4 hover:underline">
                      {u.name}
                    </Link>
                    <span className="font-record text-sm opacity-80">{u.rank_name || "No rank"}</span>
                    <span className="ml-auto font-record text-sm opacity-60">since {formatDate(u.joined_at)}</span>
                  </li>
                ))}
              </ul>
            )}

            <h2 className="mt-10 text-2xl">Decorations</h2>
            {medals.length === 0 ? (
              <p className="mt-2 font-record opacity-70">None awarded.</p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {medals.map((m) => (
                  <li key={m.id} className="flex items-center gap-3">
                    {/* Ribbon bar */}
                    <span
                      className="h-4 w-11 shrink-0 rounded-[2px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.25)]"
                      style={{ background: `linear-gradient(90deg, ${m.color} 0 30%, #f2ead2 30% 38%, ${m.color} 38% 62%, #f2ead2 62% 70%, ${m.color} 70%)` }}
                      aria-hidden
                    />
                    <span className="flex-1">
                      <span className="font-medium">{m.name}</span>
                      {m.note && <span className="block font-record text-sm opacity-75">{m.note}</span>}
                    </span>
                    <span className="font-record text-sm opacity-60">{formatDate(m.awarded_at)}</span>
                    {careerStaff && (
                      <ActionForm action={revokeMedal} confirm={`Remove the ${m.name}?`} showMessage={false}>
                        <input type="hidden" name="awardId" value={m.id} />
                        <SubmitButton variant="ghost" size="sm" pendingLabel="…">
                          Remove
                        </SubmitButton>
                      </ActionForm>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="flex items-center gap-2.5 text-2xl">
              <Cartridge className="h-6 w-[5.5px] rotate-12" />
              Combat record
            </h2>
            {stats ? (
              <table className="mt-3 w-full font-record">
                <tbody className="[&_td]:py-1 [&_td:last-child]:text-right [&_tr]:border-b [&_tr]:border-current/15">
                  <tr>
                    <td>Kills / deaths / assists</td>
                    <td className="tabular-nums">
                      {stats.kills} / {stats.deaths} / {stats.assists}
                    </td>
                  </tr>
                  <tr>
                    <td>K/D ratio</td>
                    <td className="tabular-nums">{kd}</td>
                  </tr>
                  <tr>
                    <td>Wins / losses</td>
                    <td className="tabular-nums">
                      {stats.wins} / {stats.losses}
                    </td>
                  </tr>
                  <tr>
                    <td>Time in service</td>
                    <td className="tabular-nums">
                      {hours}h {stats.playtime_minutes % 60}m
                    </td>
                  </tr>
                </tbody>
              </table>
            ) : (
              <p className="mt-2 font-record opacity-70">
                No match data yet.{isSelf && " Link your Roblox account so the games can report your stats."}
              </p>
            )}

            <h2 className="mt-10 text-2xl">Service history</h2>
            {history.length === 0 ? (
              <p className="mt-2 font-record opacity-70">No entries.</p>
            ) : (
              <ol className="mt-3 space-y-2 border-l-2 border-current/20 pl-4 font-record text-[0.95rem]">
                {history.map((h) => (
                  <li key={h.id}>
                    <span className="opacity-60">{formatDate(h.created_at)}</span> {EVENT[h.event_type] || h.event_type} {h.unit || "a unit"}
                    {h.note && <span className="block text-sm opacity-75">{h.note}</span>}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        {gameProfiles.length > 0 && (
          <section className="mt-10 border-t-2 border-current/25 pt-8">
            <h2 className="text-2xl">In the games</h2>
            <div className="mt-4 grid gap-8 lg:grid-cols-2">
              {gameProfiles.map(({ gameId, title, profile }) => {
                const stats = Object.entries(profile.stats).sort(([a], [b]) => a.localeCompare(b));
                return (
                  <div key={gameId}>
                    <h3 className="font-display text-xl">{title}</h3>
                    <p className="mt-1 font-record text-[0.95rem]">
                      Level {profile.level} · {profile.xp.toLocaleString("en")} xp · {profile.unlocks.length}{" "}
                      {profile.unlocks.length === 1 ? "unlock" : "unlocks"}
                    </p>
                    {stats.length > 0 && (
                      <table className="mt-2 w-full font-record text-[0.95rem]">
                        <tbody className="[&_td]:py-1 [&_td:last-child]:text-right [&_tr]:border-b [&_tr]:border-current/15">
                          {stats.map(([name, value]) => (
                            <tr key={name}>
                              <td>{name.replace(/_/g, " ")}</td>
                              <td className="tabular-nums">{value.toLocaleString("en")}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {seeWarnings && (
          <section className="mt-10 border-t-2 border-current/25 pt-8">
            <h2 className="text-2xl">
              Disciplinary record <span className="text-base font-normal opacity-70">(visible to you{isSelf ? "" : " and staff"} only)</span>
            </h2>
            {warnings.length === 0 ? (
              <p className="mt-2 font-record opacity-70">Clean.</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {warnings.map((w) => (
                  <li key={w.id} className="flex items-start gap-4 border-l-4 border-[#a83a28] pl-3">
                    <div className="flex-1">
                      <p className="font-record">{w.reason}</p>
                      <p className="text-sm opacity-70">
                        {formatDate(w.created_at)}
                        {w.issuer && `, issued by ${w.issuer}`}
                      </p>
                    </div>
                    {careerStaff && (
                      <ActionForm action={removeWarning} confirm="Remove this warning?" showMessage={false}>
                        <input type="hidden" name="warningId" value={w.id} />
                        <SubmitButton variant="ghost" size="sm" pendingLabel="…">
                          Remove
                        </SubmitButton>
                      </ActionForm>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </article>

      {careerStaff && (
        <section className="mt-10 grid gap-8 rounded-lg border border-line bg-raised p-6 md:grid-cols-2">
          <div>
            <h2 className="text-2xl">Award a medal</h2>
            {catalog.length === 0 ? (
              <p className="mt-2 text-muted">
                No medals exist yet. <Link href="/dashboard/career" className="text-sea underline">Create one</Link>.
              </p>
            ) : (
              <ActionForm action={awardMedal} resetOnSuccess className="mt-4 space-y-3">
                <input type="hidden" name="userId" value={user.id} />
                <Field label="Medal">
                  <Select name="medalId" required defaultValue="">
                    <option value="" disabled>
                      Choose a medal
                    </option>
                    {catalog.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Citation" hint="Optional. Shown on the record.">
                  <Input name="note" maxLength={300} />
                </Field>
                <SubmitButton pendingLabel="Awarding…">Award medal</SubmitButton>
              </ActionForm>
            )}
          </div>
          <div>
            <h2 className="text-2xl">Issue a warning</h2>
            <ActionForm action={issueWarning} resetOnSuccess className="mt-4 space-y-3">
              <input type="hidden" name="userId" value={user.id} />
              <Field label="Reason" hint="The member is notified and can see this.">
                <Textarea name="reason" rows={3} maxLength={500} required />
              </Field>
              <SubmitButton variant="danger" pendingLabel="Recording…">
                Record warning
              </SubmitButton>
            </ActionForm>
          </div>
        </section>
      )}
    </div>
  );
}
