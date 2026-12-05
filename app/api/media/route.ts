import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { consoleAccess } from "@/lib/dashboard";
import { MAX_UPLOAD_BYTES } from "@/lib/media/rules";
import { MediaError, publicUrl, privateUrl, putImage } from "@/lib/media/store";

const FULL = "Image storage is full. Ask an admin to free space.";

function isStorageFull(e: unknown): boolean {
  const err = e as { name?: string; Code?: string; $metadata?: { httpStatusCode?: number } } | null;
  const code = err?.name ?? err?.Code ?? "";
  return (
    err?.$metadata?.httpStatusCode === 507 ||
    /EntityTooLarge|QuotaExceeded|StorageQuota|InsufficientStorage/i.test(code)
  );
}

export async function POST(req: NextRequest) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "Sign in to upload images." }, { status: 401 });
  // Anyone who may open the console, including command staff and task holders attaching screenshots to tasks.
  if ((await consoleAccess(me)) === "none") {
    return NextResponse.json({ error: "You don't have permission to upload images." }, { status: 403 });
  }

  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_UPLOAD_BYTES + 64 * 1024) {
    return NextResponse.json({ error: "That image is over 4 MB after resizing. Try a smaller one." }, { status: 413 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "The upload could not be read. Try again." }, { status: 400 });
  }
  const file = form.get("file");
  const bucket = form.get("bucket");
  if (!(file instanceof File) || (bucket !== "media" && bucket !== "uploads")) {
    return NextResponse.json({ error: "Choose an image to upload." }, { status: 400 });
  }
  const width = Number(form.get("width"));
  const height = Number(form.get("height"));
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width > 20000 || height > 20000) {
    return NextResponse.json({ error: "The image size is missing. Try again." }, { status: 400 });
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const row = await putImage(bucket, bytes, { ownerId: me.id, width, height });
    return NextResponse.json({
      id: row.id,
      url: bucket === "media" ? publicUrl(row.key) : privateUrl(row.id),
      width: row.width,
      height: row.height
    });
  } catch (e) {
    if (e instanceof MediaError) return NextResponse.json({ error: e.message }, { status: 400 });
    if (isStorageFull(e)) return NextResponse.json({ error: FULL }, { status: 507 });
    console.error("media upload failed", (e as Error)?.name);
    return NextResponse.json({ error: "The image could not be saved. Try again in a moment." }, { status: 500 });
  }
}
