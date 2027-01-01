import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getCurrentUser, type CurrentUser } from "@/lib/auth";
import { consoleAccess } from "@/lib/dashboard";
import { one, query } from "@/lib/db";
import { s3 } from "@/lib/media/store";
import { taskAccess, taskById } from "@/lib/tasks/queries";

/**
 * A task's screenshot is for the people who may open that task. One not on any task yet (just
 * uploaded, the form still open) is for whoever uploaded it. Identical files share one row, so a
 * picture may be on several tasks: any one the viewer may open is enough.
 */
async function mayView(me: CurrentUser, mediaId: number, ownerId: number | null): Promise<boolean> {
  if (ownerId === me.id) return true;
  const on = await query<{ task_id: number }>("SELECT task_id FROM task_media WHERE media_id = $1 ORDER BY task_id DESC LIMIT 50", [mediaId]);
  for (const { task_id } of on) {
    const task = await taskById(task_id);
    if (task && (await taskAccess(me, task)).view) return true;
  }
  return false;
}

// The path segment is the media id: /media-private/<id>
export async function GET(req: Request, ctx: { params: Promise<{ key: string[] }> }) {
  const me = await getCurrentUser();
  // Private screenshots are for console users, including command staff and task holders.
  if (!me || (await consoleAccess(me)) === "none") return new Response("Not found", { status: 404 });

  const { key } = await ctx.params;
  if (key.length !== 1 || !/^\d{1,9}$/.test(key[0])) return new Response("Not found", { status: 404 });
  const row = await one<{ key: string; owner_user_id: number | null }>("SELECT key, owner_user_id FROM media WHERE id = $1 AND bucket = 'uploads'", [Number(key[0])]);
  if (!row || !(await mayView(me, Number(key[0]), row.owner_user_id))) return new Response("Not found", { status: 404 });

  const url = await getSignedUrl(s3(), new GetObjectCommand({ Bucket: "uploads", Key: row.key }), { expiresIn: 600 });
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, no-store" } });
}
