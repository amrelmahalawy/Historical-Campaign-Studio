import "server-only";
import { query } from "./db";

/** Every staff mutation is written here. Failures never block the action. */
export async function audit(
  actorUserId: number | null,
  action: string,
  targetType: string | null,
  targetId: string | number | null,
  details?: Record<string, unknown>
) {
  try {
    await query(
      "INSERT INTO audit_log (actor_user_id, action, target_type, target_id, details) VALUES ($1, $2, $3, $4, $5)",
      [actorUserId, action, targetType, targetId === null ? null : String(targetId), details ? JSON.stringify(details) : null]
    );
  } catch (err) {
    console.error("Audit log write failed:", err);
  }
}

export async function notify(userId: number, type: string, title: string, body?: string | null, link?: string | null) {
  try {
    await query("INSERT INTO notifications (user_id, type, title, body, link) VALUES ($1, $2, $3, $4, $5)", [
      userId,
      type,
      title,
      body ?? null,
      link ?? null
    ]);
  } catch (err) {
    console.error("Notification write failed:", err);
  }
}

type Embed = { title: string; description?: string; color?: number; fields?: { name: string; value: string }[]; url?: string };

/** Posts to a Discord webhook. Mentions are disabled so user text can't ping @everyone. */
export function postWebhook(url: string | undefined, embed: Embed) {
  if (!url) return;
  const clean = (s: string, n: number) => s.slice(0, n);
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      allowed_mentions: { parse: [] },
      embeds: [
        {
          ...embed,
          title: clean(embed.title, 250),
          description: embed.description ? clean(embed.description, 3500) : undefined,
          fields: embed.fields?.slice(0, 20).map((f) => ({ name: clean(f.name || "—", 250), value: clean(f.value || "—", 1000) })),
          timestamp: new Date().toISOString()
        }
      ]
    })
  }).catch((err) => console.error("Webhook failed:", err));
}

// ---- Simple in-memory rate limit (per process) -------------------------

const hits = new Map<string, number[]>();

/** Returns false if `key` has already done `limit` things in the last `windowMs`. */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}
