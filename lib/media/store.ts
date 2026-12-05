import "server-only";
import { createHash } from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { one, query } from "@/lib/db";
import { MAX_UPLOAD_BYTES, mediaKey, type MediaBucket, type MediaRow } from "./rules";

export type { MediaRow };

/** A problem with the upload itself (as opposed to the storage service). Safe to show to the user. */
export class MediaError extends Error {}

// Neon Object Storage is S3-compatible and needs path-style URLs. Endpoint, region and
// credentials come from AWS_ENDPOINT_URL_S3, AWS_REGION and the AWS_* key variables.
let client: S3Client | undefined;
export function s3(): S3Client {
  return (client ??= new S3Client({ forcePathStyle: true }));
}

export function publicUrl(key: string): string {
  return `/media/${key}`;
}

export function privateUrl(id: number): string {
  return `/media-private/${id}`;
}

function isWebp(b: Uint8Array): boolean {
  if (b.length < 12) return false;
  const tag = (from: number, s: string) => [...s].every((c, i) => b[from + i] === c.charCodeAt(0));
  return tag(0, "RIFF") && tag(8, "WEBP");
}

export async function putImage(
  bucket: MediaBucket,
  bytes: Uint8Array,
  meta: { ownerId: number; width: number; height: number }
): Promise<MediaRow> {
  if (bytes.length > MAX_UPLOAD_BYTES) throw new MediaError("That image is still over 4 MB after resizing. Try a smaller one.");
  if (!isWebp(bytes)) throw new MediaError("That file isn't a valid image. Pick a PNG, JPEG, WebP or GIF.");

  const key = mediaKey(bucket, createHash("sha256").update(bytes).digest("hex"));
  const existing = await one<MediaRow>("SELECT id, bucket, key, width, height, bytes FROM media WHERE key = $1", [key]);
  if (existing) {
    if (existing.bucket !== bucket) throw new MediaError("That image is already stored somewhere else.");
    return existing; // identical bytes already stored in this bucket: skip the upload
  }
  await s3().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: bytes,
      ContentType: "image/webp",
      CacheControl: "public, max-age=31536000, immutable"
    })
  );

  // Same content in the same month maps to the same key: reuse the row instead of failing.
  const rows = await query<MediaRow>(
    `INSERT INTO media (bucket, key, owner_user_id, width, height, bytes)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (key) DO UPDATE SET key = EXCLUDED.key
     RETURNING id, bucket, key, width, height, bytes`,
    [bucket, key, meta.ownerId, meta.width, meta.height, bytes.length]
  );
  const row = rows[0];
  if (row.bucket !== bucket) throw new MediaError("That image is already stored somewhere else.");
  return row;
}

/** Removes the record. The object itself stays (it is content-addressed and may be shared). */
export async function deleteMedia(id: number): Promise<void> {
  await one("DELETE FROM media WHERE id = $1", [id]);
}
