import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { BloodSpatter, Cartridge } from "@/components/arms";
import { DogTags } from "@/components/dog-tags";
import { FeedList } from "@/components/feed-list";
import { FollowButton, RemoveFollowerButton } from "@/components/follow-button";
import { MedalCase } from "@/components/medal-case";
import { PostComposer } from "@/components/post-composer";
import { ProfileHeader, type Picture } from "@/components/profile-header";
import { ProfileTabs, pickTab, type ProfileTab } from "@/components/profile-tabs";
import { RibbonRack } from "@/components/ribbon-rack";
import { Avatar, Field, Input, RoleChip, Select, Textarea, buttonClass, formatDate } from "@/components/ui";
import { clearBanner } from "@/lib/actions/account";
import { issueWarning, removeWarning } from "@/lib/actions/career";
import { awardMedal, revokeMedal } from "@/lib/actions/medals";
import { grantTitle, revokeTitle } from "@/lib/actions/titles";
import { outranks } from "@/lib/access";
import { mainAssignment } from "@/lib/assignment";
import { can, getCurrentUser, loadRoles } from "@/lib/auth";
import { getUnits } from "@/lib/data";
import { one, query } from "@/lib/db";
import { stampLines, tagStyle } from "@/lib/dogtags";
import { awardsFor, listMedals, ribbonsOf } from "@/lib/medals/queries";
import { awardRoute, canAward, canRevoke, medalActor, type MedalRoute } from "@/lib/medals/rules";
import { PERMISSIONS } from "@/lib/permissions";
import { profilesFor } from "@/lib/profiles/store";
import { followCounts, isFollowing, peoplePage, postsPage } from "@/lib/social/queries";
import { loadOrgSnapshot } from "@/lib/tasks/org";
import { listTitles, titlesHeldBy } from "@/lib/titles/queries";
import { syncTitlesOnView } from "@/lib/titles/sync";

type User = {
  id: number;
  display_name: string;
  avatar_url: string | null;
  is_owner: boolean;
  created_at: Date;
  bio: string | null;
  blood_group: string | null;
  title_id: number | null;
  banner: Picture | null;
};

async function load(raw: string) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) return null;
  return one<User>(
    `SELECT u.id, u.display_name, u.avatar_url, u.is_owner, u.created_at, u.bio, u.blood_group, u.title_id,
            CASE WHEN m.id IS NULL THEN NULL ELSE json_build_object('key', m.key, 'width', m.width, 'height', m.height) END AS banner
     FROM users u LEFT JOIN media m ON m.id = u.banner_media_id AND m.bucket = 'media'
     WHERE u.id = $1`,
    [id]
  );
}

export async function generateMetadata({ params }: PageProps<"/profile/[id]">): Promise<Metadata> {
  const u = await load((await params).id);
  return { title: u ? `${u.display_name}'s service record` : "Service record" };
}

function Section({ title, icon, children, className, id }: { title: string; icon?: React.ReactNode; children: React.ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={className}>
      <h2 className="flex items-center gap-2.5 text-2xl">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

function Line({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr] items-baseline gap-3 py-1.5 sm:grid-cols-[9rem_1fr]">
      <dt className="text-sm opacity-70">{label}</dt>
      <dd className="min-w-0 break-words font-record">{children}</dd>
    </div>
  );
}

const EVENT: Record<string, string> = { joined: "Joined", left: "Left", rank_change: "Rank changed in" };

export default async function ProfilePage({ params, searchParams }: PageProps<"/profile/[id]">) {
  const user = await load((await params).id);
  if (!user) notFound();
  // Earned titles are checked on view (at most hourly) as well as when their inputs change. Never throws.
  await syncTitlesOnView(user.id);

  const me = await getCurrentUser();
  const isSelf = me?.id === user.id;
  const meOutranks = !!me && (await outranks(me, user.id));
  const careerStaff = !!me && can(me, PERMISSIONS.CAREER_MANAGE) && meOutranks;
  // Taking down a banner: member or career staff ranked above the member.
  const bannerStaff = !!me && (can(me, PERMISSIONS.USERS_MANAGE) || can(me, PERMISSIONS.CAREER_MANAGE)) && meOutranks && !isSelf;
  const seeWarnings = isSelf || can(me, PERMISSIONS.CAREER_MANAGE);

  // Tabs: Posts first and the default; Disciplinary only for the member and career staff.
  // Followers and Following are reached from the counts in the header, not the tab row.
  const tabs: ProfileTab[] = [
    { key: "posts", label: "Posts" },
    { key: "service", label: "Service record" },
    { key: "about", label: "About" },
    ...(seeWarnings ? [{ key: "disciplinary", label: "Disciplinary" }] : [])
  ];
  const lists: ProfileTab[] = [
    { key: "followers", label: "Followers" },
    { key: "following", label: "Following" }
  ];
  const defaultTab = "posts";
  const sp = await searchParams;
  const tab = pickTab(sp.tab, [...tabs, ...lists], defaultTab);
  const listPage = Math.min(1000, Math.max(1, Number.parseInt(typeof sp.page === "string" ? sp.page : "1", 10) || 1));

  const [roles, memberships, history, snap, allUnits, stats, links, warnings, held, chosen] = await Promise.all([
    loadRoles(user.id),
    query<{
      unit_id: number;
      name: string;
      slug: string;
      banner_color: string;
      joined_at: Date;
      rank_name: string | null;
      rank_order: number | null;
      insignia: Picture | null;
    }>(
      `SELECT o.id AS unit_id, o.name, o.slug, o.banner_color, m.joined_at, r.name AS rank_name, r.rank_order,
              CASE WHEN mi.id IS NULL THEN NULL ELSE json_build_object('key', mi.key, 'width', mi.width, 'height', mi.height) END AS insignia
       FROM member_org_units m JOIN org_units o ON o.id = m.org_unit_id
       LEFT JOIN faction_ranks r ON r.id = m.rank_id
       LEFT JOIN media mi ON mi.id = r.insignia_media_id AND mi.bucket = 'media'
       WHERE m.user_id = $1 ORDER BY m.joined_at, o.id`,
      [user.id]
    ),
    query<{ id: number; event_type: string; unit: string | null; note: string | null; created_at: Date }>(
      `SELECT h.id, h.event_type, COALESCE(o.name, h.org_unit_name_snapshot) AS unit, h.note, h.created_at
       FROM member_org_history h LEFT JOIN org_units o ON o.id = h.org_unit_id
       WHERE h.user_id = $1 ORDER BY h.created_at DESC LIMIT 40`,
      [user.id]
    ),
    loadOrgSnapshot(),
    getUnits(),
    one<{ kills: number; deaths: number; assists: number; wins: number; losses: number; playtime_minutes: number }>(
      "SELECT kills, deaths, assists, wins, losses, playtime_minutes FROM member_stats WHERE user_id = $1",
      [user.id]
    ),
    // Discord and Roblox accounts are shown to signed-in members only. Google is never shown.
    me
      ? query<{ provider: string; provider_account_id: string; username: string | null }>(
          "SELECT provider, provider_account_id, username FROM linked_accounts WHERE user_id = $1 AND provider IN ('discord', 'roblox') ORDER BY provider, linked_at",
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
    titlesHeldBy(user.id),
    user.title_id
      ? one<{ name: string; color: string; description: string | null }>("SELECT name, color, description FROM titles WHERE id = $1", [user.title_id])
      : Promise.resolve(null)
  ]);

  // A unit's chain up to its faction (the top of its tree), own unit first.
  const byId = new Map(allUnits.map((u) => [u.id, u]));
  const chainOf = (unitId: number) => {
    const chain: typeof allUnits = [];
    for (let cur = byId.get(unitId); cur && !chain.some((c) => c.id === cur!.id); cur = cur.parent_id ? byId.get(cur.parent_id) : undefined) {
      chain.push(cur);
    }
    return chain;
  };
  // The main assignment: the faction joined first, then the highest rank within it.
  const main = mainAssignment(memberships, (unitId) => chainOf(unitId).at(-1)?.id ?? unitId);
  const chain = main ? chainOf(main.unit_id) : [];
  const faction = chain.at(-1) ?? null;
  const style = tagStyle(chain);
  const serial = String(user.id).padStart(6, "0");
  const tagLines = stampLines(style, {
    name: user.display_name,
    fileNumber: user.id,
    rank: main?.rank_name,
    unit: main?.name,
    bloodGroup: user.blood_group,
    enlisted: user.created_at
  });

  // Medals: the rack and case show standing awards in order of wear (revoked ones are hidden).
  const awards = await awardsFor(user.id, snap);
  const who = me ? medalActor(me) : null;
  // The career.manage route also needs the viewer to outrank the member by role; command staff don't.
  const allowed = (route: MedalRoute | null) => route === "command" || (route === "career" && meOutranks);
  const mayAward = !!me && (can(me, PERMISSIONS.CAREER_MANAGE) || snap.command.some((c) => c.userId === me.id));
  const [catalog, titles] = await Promise.all([mayAward ? listMedals() : Promise.resolve([]), careerStaff ? listTitles() : Promise.resolve([])]);
  const awardable = who ? catalog.filter((m) => canAward(snap, who, m, user.id) && allowed(awardRoute(snap, who, m, user.id))) : [];
  const grantable = titles.filter((t) => t.kind === "granted" && !t.retiredAt && !held.some((h) => h.id === t.id));
  const revokeControls = new Map<number, React.ReactNode>();
  if (who && tab === "service") {
    for (const a of awards) {
      if (!allowed(canRevoke(snap, who, { unitId: a.unitId }, user.id))) continue;
      revokeControls.set(
        a.id,
        <details className="mt-1.5">
          <summary className="cursor-pointer text-sm opacity-70 hover:opacity-100">Revoke</summary>
          <ActionForm action={revokeMedal} confirm={`Revoke the ${a.name}?`} className="mt-2 space-y-2">
            <input type="hidden" name="awardId" value={a.id} />
            <Input name="reason" maxLength={300} required placeholder="Reason" aria-label="Reason for revoking" />
            <SubmitButton variant="danger" size="sm" pendingLabel="Revoking…">
              Revoke medal
            </SubmitButton>
          </ActionForm>
        </details>
      );
    }
  }

  // Followers: the counts and Follow button in the header; the posts and lists for their tabs.
  const [counts, iFollow, feed, people] = await Promise.all([
    followCounts(user.id),
    me && !isSelf ? isFollowing(me.id, user.id) : Promise.resolve(false),
    tab === "posts" ? postsPage({ kind: "author", id: user.id }, me, null) : Promise.resolve(null),
    tab === "followers" || tab === "following" ? peoplePage(user.id, tab, listPage) : Promise.resolve(null)
  ]);
  const plural = (n: number, one: string, many: string) => `${n.toLocaleString("en")} ${n === 1 ? one : many}`;
  const social = (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <p className="flex gap-4 font-record text-[0.95rem]">
        <Link href={`/profile/${user.id}?tab=followers`} className="underline-offset-4 hover:underline" aria-current={tab === "followers" ? "page" : undefined}>
          <span className="font-semibold">{counts.followers.toLocaleString("en")}</span> {counts.followers === 1 ? "follower" : "followers"}
        </Link>
        <Link href={`/profile/${user.id}?tab=following`} className="underline-offset-4 hover:underline" aria-current={tab === "following" ? "page" : undefined}>
          <span className="font-semibold">{counts.following.toLocaleString("en")}</span> following
        </Link>
      </p>
      {me && !isSelf && <FollowButton userId={user.id} following={iFollow} name={user.display_name} />}
      {!me && (
        <a href={`/login?next=${encodeURIComponent(`/profile/${user.id}`)}`} className={buttonClass("quiet", "sm")}>
          Sign in to follow
        </a>
      )}
    </div>
  );

  // Game profiles, one per game, only when the member has linked a Roblox account.
  const roblox = await one<{ provider_account_id: string }>(
    "SELECT provider_account_id FROM linked_accounts WHERE user_id = $1 AND provider = 'roblox' ORDER BY linked_at LIMIT 1",
    [user.id]
  );
  const gameProfiles = tab === "service" && roblox ? await profilesFor(roblox.provider_account_id) : [];
  const kd = stats && stats.deaths ? (stats.kills / stats.deaths).toFixed(2) : stats?.kills ? String(stats.kills) : "0.00";
  const hours = stats ? Math.floor(stats.playtime_minutes / 60) : 0;

  const staffMenu = (careerStaff || awardable.length > 0 || (bannerStaff && !!user.banner)) && (
    <details className="staff-menu relative w-full sm:w-auto">
      <summary className={buttonClass("quiet", "sm") + " cursor-pointer"}>Staff actions</summary>
      <div className="z-30 mt-2 space-y-6 rounded-lg border border-line bg-raised p-5 text-ink shadow-xl sm:absolute sm:left-0 sm:w-[26rem]">
        {(careerStaff || awardable.length > 0) && (
          <div className="border-t border-line pt-5 first:border-t-0 first:pt-0">
            <h3 className="font-sans text-base font-semibold">Award a medal</h3>
            {awardable.length === 0 ? (
              <p className="mt-1 text-sm text-muted">
                No medal you can award fits this member.{" "}
                <Link href="/dashboard/medals" className="text-sea underline">
                  Open Medals
                </Link>
                .
              </p>
            ) : (
              <ActionForm action={awardMedal} resetOnSuccess className="mt-3 space-y-3">
                <input type="hidden" name="userId" value={user.id} />
                <Field label="Medal">
                  <Select name="medalId" required defaultValue="">
                    <option value="" disabled>
                      Choose a medal
                    </option>
                    {awardable.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                        {m.citationRequired ? " (citation needed)" : ""}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Citation" hint="Shown on the record. Some medals need one.">
                  <Input name="citation" maxLength={300} />
                </Field>
                <SubmitButton size="sm" pendingLabel="Awarding…">
                  Award medal
                </SubmitButton>
              </ActionForm>
            )}
          </div>
        )}
        {careerStaff && (
          <div className="border-t border-line pt-5 first:border-t-0 first:pt-0">
            <h3 className="font-sans text-base font-semibold">Grant a title</h3>
            {grantable.length === 0 ? (
              <p className="mt-1 text-sm text-muted">
                No title to grant.{" "}
                <Link href="/dashboard/titles" className="text-sea underline">
                  Open Titles
                </Link>
                .
              </p>
            ) : (
              <ActionForm action={grantTitle} resetOnSuccess className="mt-3 flex flex-wrap items-end gap-2">
                <input type="hidden" name="userId" value={user.id} />
                <Field label="Title" className="min-w-48 flex-1">
                  <Select name="titleId" required defaultValue="">
                    <option value="" disabled>
                      Choose a title
                    </option>
                    {grantable.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <SubmitButton size="sm" pendingLabel="Granting…">
                  Grant title
                </SubmitButton>
              </ActionForm>
            )}
          </div>
        )}
        {bannerStaff && user.banner && (
          <div className="border-t border-line pt-5 first:border-t-0 first:pt-0">
            <h3 className="font-sans text-base font-semibold">Clear banner</h3>
            <p className="mt-1 text-sm text-muted">Removes the member&apos;s banner picture. It&apos;s recorded in the audit log.</p>
            <ActionForm action={clearBanner} confirm="Clear this member's banner? The picture is deleted." className="mt-3">
              <input type="hidden" name="userId" value={user.id} />
              <SubmitButton variant="danger" size="sm" pendingLabel="Clearing…">
                Clear banner
              </SubmitButton>
            </ActionForm>
          </div>
        )}
        {careerStaff && (
          <div className="border-t border-line pt-5 first:border-t-0 first:pt-0">
            <h3 className="font-sans text-base font-semibold">Issue a warning</h3>
            <ActionForm action={issueWarning} resetOnSuccess className="mt-3 space-y-3">
              <input type="hidden" name="userId" value={user.id} />
              <Field label="Reason" hint="The member is notified and can see this.">
                <Textarea name="reason" rows={3} maxLength={500} required />
              </Field>
              <SubmitButton variant="danger" size="sm" pendingLabel="Recording…">
                Record warning
              </SubmitButton>
            </ActionForm>
          </div>
        )}
      </div>
    </details>
  );

  return (
    <div className="mx-auto max-w-6xl px-3 py-12 sm:px-8">
      <article className="dossier relative rounded-sm shadow-[0_30px_60px_-35px_rgb(0_0_0/0.55)]">
        {/* Wear on the file: dried blood that soaked into the folder. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-sm">
          <BloodSpatter seed={user.id * 31 + 7} className="blood absolute -bottom-16 -right-14 w-64 rotate-12 opacity-50 sm:w-80" />
        </div>
        {/* Folder tab */}
        <div className="absolute -top-7 left-6 rounded-t-md bg-[var(--color-manila-deep)] px-5 pb-2 pt-1.5 font-record text-sm text-graphite sm:left-10 dark:bg-[#3a3629] dark:text-[#e8dfc6]">
          File {serial}
        </div>

        <ProfileHeader
          name={user.display_name}
          avatarUrl={user.avatar_url}
          active={memberships.length > 0}
          banner={user.banner}
          bannerColor={faction?.banner_color ?? main?.banner_color ?? "#2f5d6e"}
          title={chosen}
          titleHref={`/profile/${user.id}?tab=about#titles`}
          rank={main?.rank_name ? { name: main.rank_name, insignia: main.insignia } : null}
          unit={main ? { name: main.name, slug: main.slug } : null}
          faction={faction ? { name: faction.name, slug: faction.slug } : null}
          ribbons={awards.length > 0 ? <RibbonRack ribbons={ribbonsOf(awards)} /> : undefined}
          tags={<DogTags style={style} lines={tagLines} uid={String(user.id)} />}
          social={social}
          actions={
            isSelf || staffMenu ? (
              <>
                {isSelf && (
                  <Link href="/account#profile" className={buttonClass("quiet", "sm")}>
                    Edit your profile
                  </Link>
                )}
                {staffMenu}
              </>
            ) : undefined
          }
        />

        <div className="relative px-5 pb-10 sm:px-10">
          <ProfileTabs base={`/profile/${user.id}`} tabs={tabs} current={tab} defaultKey={defaultTab} />

          {tab === "posts" && feed && (
            <div className="profile-posts pt-8">
              {isSelf && (
                <div className="mb-8">
                  <PostComposer name={user.display_name} />
                </div>
              )}
              <FeedList
                scope={`author:${user.id}`}
                posts={feed.posts}
                next={feed.next}
                signedIn={!!me}
                showAuthor={false}
                empty={<p className="font-record opacity-70">{isSelf ? "You haven't posted yet." : "No posts yet."}</p>}
              />
            </div>
          )}

          {(tab === "followers" || tab === "following") && people && (
            <Section title={tab === "followers" ? "Followers" : "Following"} className="pt-8">
              <p className="mt-1 text-sm opacity-70">
                {tab === "followers"
                  ? `${plural(counts.followers, "member follows", "members follow")} ${isSelf ? "you" : user.display_name}.`
                  : `${isSelf ? "You follow" : `${user.display_name} follows`} ${plural(counts.following, "member", "members")}.`}
              </p>
              {people.people.length === 0 ? (
                <p className="mt-3 font-record opacity-70">{tab === "followers" ? "No followers yet." : "Not following anyone yet."}</p>
              ) : (
                <ul className="mt-4 divide-y divide-current/15 border-y border-current/15">
                  {people.people.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 py-2.5">
                      <Avatar src={p.avatarUrl} name={p.name} size={36} />
                      <div className="min-w-0 flex-1">
                        <Link href={`/profile/${p.id}`} className="block truncate font-medium underline-offset-4 hover:underline">
                          {p.name}
                        </Link>
                        <span className="text-sm opacity-70">since {formatDate(p.since)}</span>
                      </div>
                      {isSelf && tab === "followers" && <RemoveFollowerButton userId={p.id} name={p.name} />}
                    </li>
                  ))}
                </ul>
              )}
              {(listPage > 1 || people.more) && (
                <nav aria-label="Pages" className="mt-4 flex gap-4 text-sm">
                  {listPage > 1 && (
                    <Link href={`/profile/${user.id}?tab=${tab}${listPage > 2 ? `&page=${listPage - 1}` : ""}`} className="underline underline-offset-4">
                      Newer
                    </Link>
                  )}
                  {people.more && (
                    <Link href={`/profile/${user.id}?tab=${tab}&page=${listPage + 1}`} className="underline underline-offset-4">
                      Older
                    </Link>
                  )}
                </nav>
              )}
            </Section>
          )}

          {tab === "service" && (
            <div className="pt-8">
              <div className="grid gap-10 lg:grid-cols-2">
                <Section title="Assignments">
                  {memberships.length === 0 ? (
                    <p className="mt-2 font-record opacity-70">Unassigned.</p>
                  ) : (
                    <ul className="mt-3 space-y-2.5">
                      {memberships.map((u) => (
                        <li key={u.slug} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="size-2.5 shrink-0 rounded-full" style={{ background: u.banner_color }} aria-hidden />
                          <Link href={`/factions/${u.slug}`} className="font-medium underline-offset-4 hover:underline">
                            {u.name}
                          </Link>
                          <span className="inline-flex items-center gap-1.5 font-record text-sm opacity-80">
                            {u.insignia && (
                              <Image
                                src={`/media/${u.insignia.key}`}
                                alt=""
                                width={u.insignia.width}
                                height={u.insignia.height}
                                sizes="24px"
                                className="h-5 w-auto max-w-7 object-contain"
                              />
                            )}
                            {u.rank_name || "No rank"}
                          </span>
                          <span className="font-record text-sm opacity-60 sm:ml-auto">since {formatDate(u.joined_at)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Section>

                <Section title="Service history">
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
                </Section>
              </div>

              <Section title="Decorations" className="mt-10 border-t-2 border-current/25 pt-8">
                {awards.length === 0 ? (
                  <p className="mt-2 font-record opacity-70">None awarded.</p>
                ) : (
                  <div className="mt-5">
                    <MedalCase awards={awards} actions={revokeControls} />
                  </div>
                )}
              </Section>

              <Section title="Combat record" icon={<Cartridge className="h-6 w-[5.5px] rotate-12" />} className="mt-10 border-t-2 border-current/25 pt-8">
                {stats ? (
                  <table className="mt-3 w-full max-w-xl font-record">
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
                  gameProfiles.length === 0 && (
                    <p className="mt-2 font-record opacity-70">
                      No match data yet.{isSelf && " Link your Roblox account so the games can report your stats."}
                    </p>
                  )
                )}
                {gameProfiles.length > 0 && (
                  <div className="mt-6 grid gap-8 lg:grid-cols-2">
                    {gameProfiles.map(({ gameId, title, profile }) => {
                      const rows = Object.entries(profile.stats).sort(([a], [b]) => a.localeCompare(b));
                      return (
                        <div key={gameId}>
                          <h3 className="font-display text-xl">{title}</h3>
                          <p className="mt-1 font-record text-[0.95rem]">
                            Level {profile.level} · {profile.xp.toLocaleString("en")} xp · {profile.unlocks.length}{" "}
                            {profile.unlocks.length === 1 ? "unlock" : "unlocks"}
                          </p>
                          {rows.length > 0 && (
                            <table className="mt-2 w-full font-record text-[0.95rem]">
                              <tbody className="[&_td]:py-1 [&_td:last-child]:text-right [&_tr]:border-b [&_tr]:border-current/15">
                                {rows.map(([name, value]) => (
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
                )}
              </Section>
            </div>
          )}

          {tab === "about" && (
            <div className="grid gap-10 pt-8 lg:grid-cols-[1.4fr_1fr]">
              <Section title="About">
                {user.bio ? (
                  <p className="mt-3 max-w-prose whitespace-pre-line break-words font-record">{user.bio}</p>
                ) : (
                  <p className="mt-3 font-record opacity-70">
                    {isSelf ? (
                      <>
                        Nothing here yet.{" "}
                        <Link href="/account#profile" className="underline underline-offset-4">
                          Write a short bio
                        </Link>
                        .
                      </>
                    ) : (
                      "Nothing written yet."
                    )}
                  </p>
                )}
                <dl className="mt-6">
                  <Line label="Enlisted">{formatDate(user.created_at)}</Line>
                  {user.is_owner && <Line label="Standing">Studio owner</Line>}
                  {links.map((l, i) => (
                    <Line key={i} label={l.provider === "discord" ? "Discord" : "Roblox"}>
                      <a
                        href={
                          l.provider === "discord"
                            ? `https://discord.com/users/${encodeURIComponent(l.provider_account_id)}`
                            : `https://www.roblox.com/users/${encodeURIComponent(l.provider_account_id)}/profile`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-4"
                      >
                        {l.username || "Linked account"}
                      </a>
                    </Line>
                  ))}
                  {!me && <Line label="Accounts">Sign in to see linked accounts.</Line>}
                </dl>
                {roles.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-2" aria-label="Roles">
                    {roles.map((r) => (
                      <li key={r.id}>
                        <RoleChip name={r.name} color={r.color} />
                      </li>
                    ))}
                  </ul>
                )}
              </Section>

              <Section title="Titles" id="titles" className="scroll-mt-24">
                {held.length === 0 ? (
                  <p className="mt-3 font-record opacity-70">No titles yet.</p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {held.map((t) => (
                      <li key={t.id} className="border-l-4 pl-3" style={{ borderColor: t.color }}>
                        <p className="font-medium">
                          {t.name}
                          {t.id === user.title_id && <span className="ml-2 text-sm font-normal opacity-70">shown</span>}
                        </p>
                        {t.description && <p className="font-record text-[0.95rem]">{t.description}</p>}
                        <p className="text-sm opacity-75">
                          {t.kind === "earned" ? "Earned" : "Granted"} {formatDate(t.grantedAt)}
                          {t.grantedBy && ` by ${t.grantedBy}`}
                        </p>
                        {careerStaff && t.kind === "granted" && (
                          <ActionForm action={revokeTitle} confirm={`Take back the title ${t.name}?`} className="mt-1">
                            <input type="hidden" name="titleId" value={t.id} />
                            <input type="hidden" name="userId" value={user.id} />
                            <SubmitButton variant="ghost" size="sm" pendingLabel="…" className="-ml-3">
                              Take back
                            </SubmitButton>
                          </ActionForm>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </Section>
            </div>
          )}

          {tab === "disciplinary" && seeWarnings && (
            <Section title="Disciplinary record" className="pt-8">
              <p className="mt-1 text-sm opacity-70">Visible to {isSelf ? "you and staff" : "the member and staff"} only.</p>
              {warnings.length === 0 ? (
                <p className="mt-3 font-record opacity-70">Clean.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {warnings.map((w) => (
                    <li key={w.id} className="flex items-start gap-4 border-l-4 border-[#a83a28] pl-3">
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-record">{w.reason}</p>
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
            </Section>
          )}
        </div>
      </article>
    </div>
  );
}
