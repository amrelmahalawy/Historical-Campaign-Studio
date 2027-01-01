"use server";

import { z } from "zod";
import { actor } from "@/lib/auth";
import { run, type ActionState } from "@/lib/action";
import { CAMPAIGN_LIST, type CampaignId } from "@/lib/campaigns";
import { loadSettings } from "@/lib/data";
import { one, query, transaction } from "@/lib/db";
import { audit } from "@/lib/events";
import { PERMISSIONS } from "@/lib/permissions";
import { refreshAll } from "@/lib/refresh";
import { checkbox, formObject, id, optionalSafeUrl, safeUrl, text } from "@/lib/validate";

const jsonField = z.string().transform((s, ctx) => {
  try {
    return JSON.parse(s) as unknown;
  } catch {
    ctx.addIssue({ code: "custom", message: "The editor's data couldn't be read. Reload and try again." });
    return z.NEVER;
  }
});

// ---- Announcements ------------------------------------------------------------

export async function saveAnnouncement(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.ANNOUNCEMENTS_MANAGE);
    const input = z
      .object({ id: z.union([z.literal(""), id]).default(""), title: text(160, "Title"), body: text(20_000, "Body"), pinned: checkbox })
      .parse(formObject(fd));
    if (input.id) {
      await query("UPDATE announcements SET title = $1, body = $2, pinned = $3 WHERE id = $4", [input.title, input.body, input.pinned, input.id]);
      await audit(me.id, "announcement.update", "announcement", input.id, { title: input.title });
    } else {
      const row = await one<{ id: number }>(
        "INSERT INTO announcements (title, body, pinned, author_user_id) VALUES ($1, $2, $3, $4) RETURNING id",
        [input.title, input.body, input.pinned, me.id]
      );
      await audit(me.id, "announcement.create", "announcement", row!.id, { title: input.title });
    }
    refreshAll();
    return input.id ? "Announcement saved." : "Announcement posted.";
  });
}

export async function deleteAnnouncement(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.ANNOUNCEMENTS_MANAGE);
    const aId = id.parse(fd.get("id"));
    await query("DELETE FROM announcements WHERE id = $1", [aId]);
    await audit(me.id, "announcement.delete", "announcement", aId);
    refreshAll();
    return "Announcement deleted.";
  });
}

// ---- Site settings ------------------------------------------------------------

const SETTING_KEYS = [
  "site_name",
  "hero_title",
  "hero_subtitle",
  "hero_stat_1_label",
  "hero_stat_1_value",
  "hero_stat_2_label",
  "hero_stat_2_value",
  "hero_stat_3_label",
  "hero_stat_3_value",
  "footer_blurb",
  "discord_invite_url",
  "default_theme",
  "banner_enabled",
  "banner_text",
  "banner_tone",
  "banner_link",
  "signups_open",
  "home_campaign",
  "page_rules",
  "page_privacy",
  "page_terms"
] as const;

/** The longest Rules, Privacy or Terms text Settings accepts. */
const PAGE_MAX = 20_000;

export async function saveSettings(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.SETTINGS_MANAGE);
    const input = z
      .object({
        site_name: text(80, "Site name"),
        hero_title: text(160, "Headline"),
        hero_subtitle: z.string().trim().max(400),
        hero_stat_1_label: z.string().trim().max(40),
        hero_stat_1_value: z.string().trim().max(40),
        hero_stat_2_label: z.string().trim().max(40),
        hero_stat_2_value: z.string().trim().max(40),
        hero_stat_3_label: z.string().trim().max(40),
        hero_stat_3_value: z.string().trim().max(40),
        footer_blurb: z.string().trim().max(300),
        discord_invite_url: z.string().trim().max(300).refine((v) => v === "" || /^https:\/\//.test(v), "The Discord link must start with https://."),
        default_theme: z.enum(["light", "dark"]),
        banner_enabled: checkbox.transform((v) => (v ? "1" : "")),
        banner_text: z.string().trim().max(200, "Keep the notice under 200 characters."),
        banner_tone: z.enum(["info", "signal", "alert", "ok"]).default("info"),
        banner_link: optionalSafeUrl.transform((v) => v ?? ""),
        signups_open: z.enum(["1", "0"]).default("1"),
        home_campaign: z.enum(CAMPAIGN_LIST.map((c) => c.id) as [CampaignId, ...CampaignId[]]).default("normandy"),
        page_rules: z.string().trim().max(PAGE_MAX, "Keep the community rules under 20,000 characters."),
        page_privacy: z.string().trim().max(PAGE_MAX, "Keep the privacy policy under 20,000 characters."),
        page_terms: z.string().trim().max(PAGE_MAX, "Keep the terms of service under 20,000 characters.")
      })
      .refine((v) => !v.banner_enabled || v.banner_text.length > 0, "Write the notice text, or turn the notice off.")
      .parse(formObject(fd));
    const before = await loadSettings();
    const changed = SETTING_KEYS.filter((k) => (before[k] ?? "") !== input[k]);
    if (!changed.length) return "Nothing changed.";
    await transaction(async (tx) => {
      for (const key of changed) {
        await tx.query(
          "INSERT INTO site_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
          [key, input[key]]
        );
      }
    });
    await audit(me.id, "settings.update", "site_settings", null, { changed });
    refreshAll();
    return "Settings saved.";
  });
}

const FooterColumns = z
  .array(
    z.object({
      title: text(40, "Column title"),
      links: z.array(z.object({ label: text(60, "Link label"), url: safeUrl })).max(10)
    })
  )
  .max(5, "The footer has room for up to 5 columns.");

export async function saveFooter(_prev: ActionState, fd: FormData) {
  return run(async () => {
    const me = await actor(PERMISSIONS.SETTINGS_MANAGE);
    const columns = FooterColumns.parse(jsonField.parse(fd.get("columns")));
    await query(
      "INSERT INTO site_settings (key, value) VALUES ('footer_columns', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
      [JSON.stringify(columns)]
    );
    await audit(me.id, "settings.footer", "site_settings", "footer_columns", { columns: columns.length });
    refreshAll();
    return "Footer saved.";
  });
}
