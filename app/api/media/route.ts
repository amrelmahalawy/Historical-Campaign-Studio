import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { consoleAccess } from "@/lib/dashboard";
import { recordUpload, sweepLater, uploadUsage } from "@/lib/media/art";
import { memberUploadRefusal } from "@/lib/media/quota";
import { MAX_UPLOAD_BYTES } from "@/lib/media/rules";
import { MediaError, publicUrl, privateUrl, putImage } from "@/lib/media/store";

const FULL ="Image storage is full. Ask an admin to free space.";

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
  // Other members may upload to the public bucket only (their profile banner and post images),
  // within limits counted from the database (lib/media/quota.ts): 20 uploads a day from the
  // append-only upload_log, and 100 MB stored from their live media rows.
  const member = (await consoleAccess(me)) === "none";
  const usage = member ? await uploadUsage(me.id) : null;
  // Check-then-log, not atomic: uploads landing together may overshoot by one or two. Accepted.
  const tooMany = usage && memberUploadRefusal(usage);
  if (tooMany) return NextResponse.json({ error: tooMany.error }, { status: tooMany.status });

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
  if (member && bucket !== "media") {
    return NextResponse.json({ error: "You don't have permission to upload images here." }, { status: 403 });
  }
  // Same here for the stored total: a concurrent upload may overshoot it slightly. Accepted.
  const tooBig = usage && memberUploadRefusal(usage, file.size);
  if (tooBig) return NextResponse.json({ error: tooBig.error }, { status: tooBig.status });
  const width = Number(form.get("width"));
  const height = Number(form.get("height"));
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width > 20000 || height > 20000) {
    return NextResponse.json({ error: "The image size is missing. Try again." }, { status: 400 });
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const row = await putImage(bucket, bytes, { ownerId: me.id, width, height });
    // Every public upload is logged, staff's too, with the row it returned (an identical
    // re-upload returns an existing row): the log is how a picture first uploaded by someone
    // else becomes yours to use (art.ts heldSql). Only members' rows are ever limited: the daily
    // count reads the uploader's own rows (upload_log.user_id = them).
    if (bucket === "media") await recordUpload(me.id, bytes.length, row.id);
    if (member) {
      // Clear out this member's abandoned uploads (older than two days, used nowhere), a few at a time.
      sweepLater(me.id, row.id);
    }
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
