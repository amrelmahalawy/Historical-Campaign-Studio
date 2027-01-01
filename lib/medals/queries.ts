import "server-only";
import { query } from "@/lib/db";
import type { MediaRow } from "@/lib/media/rules";
import type { OrgSnapshot } from "@/lib/tasks/rules";
import { rackRibbons, wearOrder } from "./rules";

/** The picture fields a page needs to draw a ribbon or a medal from the public bucket. */
export type Picture = Pick<MediaRow, "id" | "key" | "width" | "height">;

export type Medal = {
  id: number;
  name: string;
  description: string | null;
  color: string;
  unitId: number | null;
  precedence: number;
  retiredAt: Date | null;
  /** Same as retiredAt !== null; the shape lib/medals/rules.ts reads. */
  retired: boolean;
  citationRequired: boolean;
  ribbon: Picture | null;
  image: Picture | null;
  /** Awards still standing. */
  active: number;
  /** Every award ever made, revoked ones included. A medal with any can't be deleted. */
  everAwarded: number;
};

type MedalSqlRow = {
  id: number;
  name: string;
  description: string | null;
  color: string;
  unit_id: number | null;
  precedence: number;
  retired_at: Date | null;
  citation_required: boolean;
  ribbon: Picture | null;
  image: Picture | null;
  active: number;
  ever: number;
};

const MEDAL_SELECT = `
  SELECT m.id, m.name, m.description, m.color, m.unit_id, m.precedence, m.retired_at, m.citation_required,
         CASE WHEN r.id IS NULL THEN NULL ELSE json_build_object('id', r.id, 'key', r.key, 'width', r.width, 'height', r.height) END AS ribbon,
         CASE WHEN i.id IS NULL THEN NULL ELSE json_build_object('id', i.id, 'key', i.key, 'width', i.width, 'height', i.height) END AS image,
         (SELECT COUNT(*)::int FROM member_medals mm WHERE mm.medal_id = m.id AND mm.revoked_at IS NULL) AS active,
         (SELECT COUNT(*)::int FROM member_medals mm WHERE mm.medal_id = m.id) AS ever
  FROM medals m
  LEFT JOIN media r ON r.id = m.ribbon_media_id AND r.bucket = 'media'
  LEFT JOIN media i ON i.id = m.image_media_id AND i.bucket = 'media'`;

const toMedal = (r: MedalSqlRow): Medal => ({
  id: r.id,
  name: r.name,
  description: r.description,
  color: r.color,
  unitId: r.unit_id,
  precedence: r.precedence,
  retiredAt: r.retired_at,
  retired: r.retired_at !== null,
  citationRequired: r.citation_required,
  ribbon: r.ribbon,
  image: r.image,
  active: r.active,
  everAwarded: r.ever
});

/** Every medal, general ones first, then by owner, precedence and name. */
export async function listMedals(): Promise<Medal[]> {
  const rows = await query<MedalSqlRow>(`${MEDAL_SELECT} ORDER BY m.unit_id NULLS FIRST, m.precedence, lower(m.name)`);
  return rows.map(toMedal);
}

export async function getMedal(id: number): Promise<Medal | null> {
  const rows = await query<MedalSqlRow>(`${MEDAL_SELECT} WHERE m.id = $1`, [id]);
  return rows[0] ? toMedal(rows[0]) : null;
}

export type Award = {
  id: number;
  userId: number;
  medalId: number;
  unitId: number | null;
  name: string;
  description: string | null;
  color: string;
  precedence: number;
  retired: boolean;
  ribbon: Picture | null;
  image: Picture | null;
  citation: string | null;
  awardedAt: Date;
  awardedBy: string | null;
};

type AwardSqlRow = {
  id: number;
  user_id: number;
  medal_id: number;
  unit_id: number | null;
  name: string;
  description: string | null;
  color: string;
  precedence: number;
  retired: boolean;
  ribbon: Picture | null;
  image: Picture | null;
  citation: string | null;
  awarded_at: Date;
  awarded_by: string | null;
};

/** Standing awards (revoked ones are left out) for some members, in no particular order. */
async function standingAwards(userIds: number[]): Promise<Award[]> {
  if (!userIds.length) return [];
  const rows = await query<AwardSqlRow>(
    `SELECT mm.id, mm.user_id, m.id AS medal_id, m.unit_id, m.name, m.description, m.color, m.precedence,
            m.retired_at IS NOT NULL AS retired,
            CASE WHEN r.id IS NULL THEN NULL ELSE json_build_object('id', r.id, 'key', r.key, 'width', r.width, 'height', r.height) END AS ribbon,
            CASE WHEN i.id IS NULL THEN NULL ELSE json_build_object('id', i.id, 'key', i.key, 'width', i.width, 'height', i.height) END AS image,
            COALESCE(mm.citation, mm.note) AS citation, mm.awarded_at, u.display_name AS awarded_by
     FROM member_medals mm
     JOIN medals m ON m.id = mm.medal_id
     LEFT JOIN media r ON r.id = m.ribbon_media_id AND r.bucket = 'media'
     LEFT JOIN media i ON i.id = m.image_media_id AND i.bucket = 'media'
     LEFT JOIN users u ON u.id = mm.awarded_by
     WHERE mm.user_id = ANY($1) AND mm.revoked_at IS NULL`,
    [userIds]
  );
  return rows.map((r) => ({
    id: r.id,
    userId: r.user_id,
    medalId: r.medal_id,
    unitId: r.unit_id,
    name: r.name,
    description: r.description,
    color: r.color,
    precedence: r.precedence,
    retired: r.retired,
    ribbon: r.ribbon,
    image: r.image,
    citation: r.citation,
    awardedAt: r.awarded_at,
    awardedBy: r.awarded_by
  }));
}

/** A member's standing awards in order of wear. */
export async function awardsFor(userId: number, snap: OrgSnapshot): Promise<Award[]> {
  return wearOrder(await standingAwards([userId]), snap);
}

/** What a ribbon rack needs per ribbon. Plain data, so it can cross to client components. */
export type RackRibbon = {
  medalId: number;
  name: string;
  color: string;
  ribbon: Picture | null;
  count: number;
  /** Tooltip: the medal's name and award date(s). */
  title: string;
};

const day = (d: Date) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** One ribbon per medal in wear order, with a tooltip naming the medal and when it was awarded. */
export function ribbonsOf(worn: Award[]): RackRibbon[] {
  const dates = new Map<number, Date[]>();
  for (const a of worn) dates.set(a.medalId, [...(dates.get(a.medalId) ?? []), a.awardedAt]);
  return rackRibbons(worn).map((a) => ({
    medalId: a.medalId,
    name: a.name,
    color: a.color,
    ribbon: a.ribbon,
    count: a.count,
    title: `${a.name}, awarded ${dates.get(a.medalId)!.map(day).join(", ")}`
  }));
}

/** The first `n` ribbons in wear order for each member, for lists. */
export async function topRibbons(userIds: number[], snap: OrgSnapshot, n = 3): Promise<Map<number, RackRibbon[]>> {
  const all = await standingAwards(userIds);
  const byUser = new Map<number, Award[]>();
  for (const a of all) byUser.set(a.userId, [...(byUser.get(a.userId) ?? []), a]);
  return new Map([...byUser].map(([uid, list]) => [uid, ribbonsOf(wearOrder(list, snap)).slice(0, n)]));
}
