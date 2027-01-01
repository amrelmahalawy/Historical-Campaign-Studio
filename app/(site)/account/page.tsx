import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { DiscordIcon } from "@/components/icons";
import { ImageDrop } from "@/components/image-drop";
import { Avatar, Field, Input, Notice, PageTitle, Select, Textarea, buttonClass, formatDate } from "@/components/ui";
import { unlinkAccount, updateDisplayName, updateProfile } from "@/lib/actions/account";
import { withdrawApplication } from "@/lib/actions/applications";
import { requireUserPage } from "@/lib/auth";
import { one, query } from "@/lib/db";
import { BLOOD_GROUPS } from "@/lib/dogtags";
import type { MediaRow } from "@/lib/media/rules";
import { isConfigured, type Provider } from "@/lib/oauth";
import { titlesHeldBy } from "@/lib/titles/queries";
import { StatusPill } from "@/components/ui";

export const metadata: Metadata = { title: "Your account" };

const PROVIDER_INFO: Record<Provider, { name: string; why: string }> = {
  discord: { name: "Discord", why: "How you sign in. Add an alt if you use more than one Discord account." },
  roblox: { name: "Roblox", why: "Lets the games credit your kills, wins and playtime to your service record." },
  google: { name: "Google", why: "Optional. Your Google email is never shown to other members." }
};

const MESSAGES: Record<string, { tone: "ok" | "error"; text: string }> = {
  "linked=1": { tone: "ok", text: "Account linked." },
  "linked=refreshed": { tone: "ok", text: "That account was already linked. Its name and picture are refreshed." },
  "error=linked_elsewhere": { tone: "error", text: "That account is already linked to a different member. Unlink it there first." },
  "error=too_many": { tone: "error", text: "You can link up to 5 accounts of each kind." },
  "error=cancelled": { tone: "error", text: "Linking was cancelled." },
  "welcome=1": { tone: "ok", text: "Welcome aboard. Link your Roblox account so your in-game stats count." }
};

export default async function AccountPage({ searchParams }: PageProps<"/account">) {
  const me = await requireUserPage("/account");
  const sp = await searchParams;
  const msgKey = Object.entries(sp)
    .map(([k, v]) => `${k}=${v}`)
    .find((k) => MESSAGES[k] || k.startsWith("error="));
  const msg = msgKey ? MESSAGES[msgKey] || { tone: "error" as const, text: "Linking didn't finish. Try again." } : null;

  const [links, apps, profile, titles] = await Promise.all([
    query<{ id: number; provider: Provider; username: string | null; avatar_url: string | null; label: string | null; linked_at: Date }>(
      "SELECT id, provider, username, avatar_url, label, linked_at FROM linked_accounts WHERE user_id = $1 ORDER BY provider, linked_at",
      [me.id]
    ),
    query<{ id: number; form_id: number; title: string; status: string; created_at: Date }>(
      `SELECT s.id, s.form_id, f.title, s.status, s.created_at FROM application_submissions s
       JOIN application_forms f ON f.id = s.form_id WHERE s.user_id = $1 ORDER BY s.created_at DESC LIMIT 20`,
      [me.id]
    ),
    one<{ bio: string | null; blood_group: string | null; title_id: number | null; banner: MediaRow | null }>(
      `SELECT u.bio, u.blood_group, u.title_id,
              CASE WHEN m.id IS NULL THEN NULL
                   ELSE json_build_object('id', m.id, 'bucket', m.bucket, 'key', m.key, 'width', m.width, 'height', m.height, 'bytes', m.bytes) END AS banner
       FROM users u LEFT JOIN media m ON m.id = u.banner_media_id AND m.bucket = 'media' WHERE u.id = $1`,
      [me.id]
    ),
    titlesHeldBy(me.id)
  ]);

  return (
    <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
      <PageTitle
        title="Your account"
        lead="Your name and profile, the accounts you sign in with, and your applications."
        actions={
          <Link href={`/profile/${me.id}`} className={buttonClass("quiet")}>
            View your service record
          </Link>
        }
      />
      {msg && (
        <div className="mt-6">
          <Notice tone={msg.tone}>{msg.text}</Notice>
        </div>
      )}

      <section className="mt-10 grid gap-6 border-t border-line pt-8 sm:grid-cols-[14rem_1fr]">
        <h2 className="text-2xl">Display name</h2>
        <ActionForm action={updateDisplayName} className="flex max-w-md flex-wrap items-end gap-3">
          <Field label="Shown on your profile, posts and rosters" className="min-w-60 flex-1">
            <Input name="displayName" defaultValue={me.displayName} maxLength={40} required />
          </Field>
          <SubmitButton>Save name</SubmitButton>
        </ActionForm>
      </section>

      <section id="profile" className="mt-10 grid scroll-mt-24 gap-6 border-t border-line pt-8 sm:grid-cols-[14rem_1fr]">
        <div>
          <h2 className="text-2xl">Profile</h2>
          <p className="mt-2 text-sm text-muted">What other members see on your service record.</p>
        </div>
        <ActionForm action={updateProfile} className="max-w-xl space-y-5">
          <Field label="Bio" hint="Up to 500 characters, plain text.">
            <Textarea name="bio" defaultValue={profile?.bio ?? ""} rows={4} maxLength={500} />
          </Field>
          <div>
            <p className="mb-1.5 text-sm font-medium">Banner</p>
            <p className="mb-2 text-sm text-muted">The wide picture behind your photo. Without one, your faction&apos;s colour is used.</p>
            <ImageDrop name="banner" bucket="media" max={1} initial={profile?.banner ? [profile.banner] : []} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title shown under your name" hint={titles.length ? undefined : "You don't hold any titles yet."}>
              <Select name="titleId" defaultValue={profile?.title_id ?? ""} disabled={titles.length === 0}>
                <option value="">None</option>
                {titles.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Blood group" hint="Optional, for roleplay. Stamped on your dog tags.">
              <Select name="bloodGroup" defaultValue={profile?.blood_group ?? ""}>
                <option value="">Not set</option>
                {BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <SubmitButton>Save profile</SubmitButton>
        </ActionForm>
      </section>

      <section className="mt-10 grid gap-6 border-t border-line pt-8 sm:grid-cols-[14rem_1fr]">
        <div>
          <h2 className="text-2xl">Linked accounts</h2>
          <p className="mt-2 text-sm text-muted">Other members see your Discord and Roblox names only when they&apos;re signed in.</p>
        </div>
        <div className="space-y-8">
          {(Object.keys(PROVIDER_INFO) as Provider[]).map((p) => {
            const mine = links.filter((l) => l.provider === p);
            const configured = isConfigured(p);
            return (
              <div key={p}>
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-xl">
                    {p === "discord" && <DiscordIcon />} {PROVIDER_INFO[p].name}
                  </h3>
                  {configured ? (
                    <a href={`/auth/${p}/start?mode=link`} className={buttonClass("quiet", "sm")}>
                      {mine.length ? `Link another ${PROVIDER_INFO[p].name} account` : `Link ${PROVIDER_INFO[p].name}`}
                    </a>
                  ) : (
                    <span className="text-sm text-muted">Not available on this server</span>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted">{PROVIDER_INFO[p].why}</p>
                {mine.length > 0 && (
                  <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-raised">
                    {mine.map((l) => (
                      <li key={l.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                        <Avatar src={l.avatar_url} name={l.username || p} size={32} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{l.username || "Unknown"}</p>
                          <p className="text-sm text-muted">
                            {l.label ? `${l.label}, linked ` : "Linked "}
                            {formatDate(l.linked_at)}
                          </p>
                        </div>
                        <ActionForm action={unlinkAccount} confirm={`Unlink ${l.username || "this account"}?`} className="text-right">
                          <input type="hidden" name="linkId" value={l.id} />
                          <SubmitButton variant="ghost" size="sm" pendingLabel="Removing…">
                            Unlink
                          </SubmitButton>
                        </ActionForm>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-10 grid gap-6 border-t border-line pt-8 sm:grid-cols-[14rem_1fr]">
        <h2 className="text-2xl">Applications</h2>
        {apps.length === 0 ? (
          <p className="text-muted">You haven&apos;t applied to anything yet.</p>
        ) : (
          <ul className="divide-y divide-line rounded-lg border border-line bg-raised">
            {apps.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <Link href={`/apply/${a.form_id}`} className="font-medium hover:text-sea">
                    {a.title}
                  </Link>
                  <p className="text-sm text-muted">Sent {formatDate(a.created_at)}</p>
                </div>
                <StatusPill status={a.status} />
                {a.status === "pending" && (
                  <ActionForm action={withdrawApplication} confirm="Withdraw this application?">
                    <input type="hidden" name="submissionId" value={a.id} />
                    <SubmitButton variant="ghost" size="sm" pendingLabel="Withdrawing…">
                      Withdraw
                    </SubmitButton>
                  </ActionForm>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
