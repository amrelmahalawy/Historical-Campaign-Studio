import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getCurrentUser } from "@/lib/auth";
import { consoleAccess } from "@/lib/dashboard";
import { one } from "@/lib/db";
import { s3 } from "@/lib/media/store";

// The path segment is the media id: /media-private/<id>
export async function GET(req: Request, ctx: { params: Promise<{ key: string[] }> }) {
  const me = await getCurrentUser();
  // Private screenshots are for console users, including command staff and task holders.
  if (!me || (await consoleAccess(me)) === "none") return new Response("Not found", { status: 404 });

  const { key } = await ctx.params;
  if (key.length !== 1 || !/^\d{1,9}$/.test(key[0])) return new Response("Not found", { status: 404 });
  const row = await one<{ key: string }>("SELECT key FROM media WHERE id = $1 AND bucket = 'uploads'", [Number(key[0])]);
  if (!row) return new Response("Not found", { status: 404 });

  const url = await getSignedUrl(s3(), new GetObjectCommand({ Bucket: "uploads", Key: row.key }), { expiresIn: 600 });
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, no-store" } });
}
