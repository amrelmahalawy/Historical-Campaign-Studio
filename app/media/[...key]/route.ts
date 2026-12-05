import { GetObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from "@/lib/media/store";

export async function GET(_req: Request, ctx: { params: Promise<{ key: string[] }> }) {
  const { key } = await ctx.params;
  const objectKey = key.join("/");
  if (!/^\d{4}\/\d{2}\/[0-9a-f]{32}\.webp$/.test(objectKey)) return new Response("Not found", { status: 404 });
  try {
    const out = await s3().send(new GetObjectCommand({ Bucket: "media", Key: objectKey }));
    if (!out.Body) return new Response("Not found", { status: 404 });
    return new Response(out.Body.transformToWebStream(), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        ...(out.ContentLength ? { "Content-Length": String(out.ContentLength) } : {})
      }
    });
  } catch (e) {
    const name = (e as { name?: string })?.name;
    if (name === "NoSuchKey" || name === "NotFound" || name === "NoSuchBucket") return new Response("Not found", { status: 404 });
    console.error("media read failed", name);
    return new Response("Image unavailable", { status: 502 });
  }
}
