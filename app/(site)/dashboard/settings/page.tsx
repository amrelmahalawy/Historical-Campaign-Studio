import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { FooterEditor } from "@/components/list-editors";
import { BannerPreview, CountedInput, CountedTextarea, HeroPreview, MarkdownField, SectionNav, UnsavedBar } from "@/components/settings-client";
import { Checkbox, Field, Input, PageTitle, Select, formatDate } from "@/components/ui";
import { saveFooter, saveSettings } from "@/lib/actions/content";
import { CAMPAIGN_LIST } from "@/lib/campaigns";
import { staffPage } from "@/lib/dashboard";
import { footerColumns, loadSettings } from "@/lib/data";
import { FIXED_PAGES, type FixedPage } from "@/lib/fixed-pages";
import { one } from "@/lib/db";
import { PERMISSIONS } from "@/lib/permissions";

export const metadata: Metadata = { title: "Settings" };

const SECTIONS = [
  { id: "identity", label: "Identity" },
  { id: "home", label: "Home page" },
  { id: "banner", label: "Site notice" },
  { id: "members", label: "Members" },
  { id: "pages", label: "Rules, privacy and terms" },
  { id: "footer", label: "Footer" }
];

function Section({ id, title, lead, children }: { id: string; title: string; lead: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 rounded-lg border border-line bg-raised p-5 sm:p-6">
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-1 max-w-xl text-[0.95rem] text-muted">{lead}</p>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default async function SettingsPage() {
  await staffPage("/dashboard/settings", PERMISSIONS.SETTINGS_MANAGE);
  const [s, last] = await Promise.all([
    loadSettings(),
    one<{ actor: string | null; created_at: Date }>(
      `SELECT u.display_name AS actor, a.created_at FROM audit_log a LEFT JOIN users u ON u.id = a.actor_user_id
       WHERE a.action IN ('settings.update', 'settings.footer') ORDER BY a.created_at DESC LIMIT 1`
    )
  ]);
  const signupsOpen = s.signups_open !== "0";

  return (
    <div className="space-y-8 pb-24">
      <PageTitle
        title="Site settings"
        lead={
          last
            ? `Last changed by ${last.actor || "a former member"} on ${formatDate(last.created_at, true)}.`
            : "The name, the home page, notices and who can join."
        }
      />
      <div className="grid gap-8 xl:grid-cols-[1fr_11rem]">
        <div className="min-w-0 space-y-6">
          <ActionForm action={saveSettings} className="space-y-6">
            <Section id="identity" title="Identity" lead="How the site names itself in the header, browser tabs and link previews.">
              <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
                <Field label="Site name">
                  <CountedInput name="site_name" defaultValue={s.site_name} maxLength={80} required />
                </Field>
                <Field label="Discord invite link" hint="Shown in the header as Join the Discord.">
                  <Input name="discord_invite_url" defaultValue={s.discord_invite_url} placeholder="https://discord.gg/…" maxLength={300} />
                </Field>
              </div>
            </Section>

            <Section id="home" title="Home page" lead="The headline over the battle map, the campaign it opens on, and the facts in the map legend.">
              <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
                <div className="space-y-4">
                  <Field label="Headline">
                    <CountedInput name="hero_title" defaultValue={s.hero_title} maxLength={160} required />
                  </Field>
                  <Field label="Introduction">
                    <CountedTextarea name="hero_subtitle" defaultValue={s.hero_subtitle} rows={3} maxLength={400} />
                  </Field>
                  <Field label="Campaign the map opens on" hint="Visitors can switch campaigns on the map; this is the one they see first.">
                    <Select name="home_campaign" defaultValue={s.home_campaign || "normandy"}>
                      {CAMPAIGN_LIST.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}, {c.year} ({c.operation})
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <fieldset>
                    <legend className="mb-1.5 text-sm font-medium">Map legend facts</legend>
                    <p className="mb-2 text-sm text-muted">Up to three short facts, such as “Players online · 120”.</p>
                    <div className="grid gap-2.5">
                      {[1, 2, 3].map((n) => (
                        <div key={n} className="grid grid-cols-[1fr_9rem] gap-2.5">
                          <Input name={`hero_stat_${n}_label`} defaultValue={s[`hero_stat_${n}_label`]} placeholder="Label" aria-label={`Fact ${n} label`} maxLength={40} />
                          <Input name={`hero_stat_${n}_value`} defaultValue={s[`hero_stat_${n}_value`]} placeholder="Value" aria-label={`Fact ${n} value`} maxLength={40} />
                        </div>
                      ))}
                    </div>
                  </fieldset>
                </div>
                <div className="lg:pt-6">
                  <HeroPreview />
                </div>
              </div>
            </Section>

            <Section id="banner" title="Site notice" lead="A one-line notice across the top of every page: maintenance, an event tonight, a server move.">
              <div className="max-w-2xl space-y-4">
                <Checkbox name="banner_enabled" defaultChecked={s.banner_enabled === "1"} label="Show the notice" />
                <Field label="Notice">
                  <CountedInput name="banner_text" defaultValue={s.banner_text} maxLength={200} placeholder="Servers restart at 20:00 UTC for an update." />
                </Field>
                <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
                  <Field label="Style">
                    <Select name="banner_tone" defaultValue={s.banner_tone || "info"}>
                      <option value="info">Information (blue)</option>
                      <option value="signal">Event (amber)</option>
                      <option value="ok">Good news (green)</option>
                      <option value="alert">Urgent (red)</option>
                    </Select>
                  </Field>
                  <Field label="Link (optional)" hint="Where Read more goes, such as an announcement.">
                    <Input name="banner_link" defaultValue={s.banner_link} placeholder="/announcements" maxLength={500} />
                  </Field>
                </div>
                <BannerPreview />
              </div>
            </Section>

            <Section id="members" title="Members" lead="Who can join, and what visitors see before they choose a theme.">
              <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
                <Field
                  label="New sign-ups"
                  hint={signupsOpen ? "Anyone with a Discord account can join." : "Existing members can still sign in."}
                >
                  <Select name="signups_open" defaultValue={signupsOpen ? "1" : "0"}>
                    <option value="1">Open to everyone</option>
                    <option value="0">Closed</option>
                  </Select>
                </Field>
                <Field label="Theme for visitors" hint="Members pick their own.">
                  <Select name="default_theme" defaultValue={s.default_theme || "light"}>
                    <option value="light">Light chart paper</option>
                    <option value="dark">Dark night map</option>
                  </Select>
                </Field>
              </div>
            </Section>

            <Section id="pages" title="Rules, privacy and terms" lead="The text of the fixed pages at /rules, /privacy and /terms, linked from the footer.">
              <div className="max-w-3xl space-y-6">
                {(Object.keys(FIXED_PAGES) as FixedPage[]).map((p) => (
                  <MarkdownField key={p} name={FIXED_PAGES[p].key} label={FIXED_PAGES[p].title} defaultValue={s[FIXED_PAGES[p].key] ?? ""} maxLength={20000} href={`/${p}`} />
                ))}
              </div>
            </Section>

            <Section id="footer" title="Footer" lead="The short description beside the site name at the bottom of every page.">
              <Field label="Short description" className="max-w-2xl">
                <CountedTextarea name="footer_blurb" defaultValue={s.footer_blurb} rows={2} maxLength={300} />
              </Field>
            </Section>

            <UnsavedBar saveLabel="Save settings" />
          </ActionForm>

          <section className="rounded-lg border border-line bg-raised p-5 sm:p-6">
            <h2 className="text-2xl">Footer links</h2>
            <p className="mt-1 max-w-xl text-[0.95rem] text-muted">Up to five columns of links. Saved separately from the settings above.</p>
            <ActionForm action={saveFooter} className="mt-5 space-y-4">
              <FooterEditor initial={footerColumns(s)} />
              <SubmitButton>Save footer links</SubmitButton>
            </ActionForm>
          </section>
        </div>
        <SectionNav sections={SECTIONS} />
      </div>
    </div>
  );
}
