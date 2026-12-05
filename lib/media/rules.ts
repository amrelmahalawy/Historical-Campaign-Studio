export const ACCEPTED_TYPES: readonly string[] = ["image/png", "image/jpeg", "image/webp", "image/gif"];
export const MAX_ORIGINAL_BYTES = 10 * 1024 * 1024;
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_WIDTH = 1920;
export const MAX_IMAGES = 12;

export type MediaBucket = "media" | "uploads";
export type MediaRow = { id: number; bucket: MediaBucket; key: string; width: number; height: number; bytes: number };

/** Error message for a file the browser should not even try to process, or null if it is fine. */
export function checkOriginal(file: { type: string; size: number }): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) return "Use a PNG, JPEG, WebP or GIF image.";
  if (file.size > MAX_ORIGINAL_BYTES) return "That image is larger than 10 MB. Pick a smaller one.";
  return null;
}

/** Scale down to at most `max` pixels wide, keeping the aspect ratio. Never upscales. */
export function fitWithin(w: number, h: number, max: number = MAX_WIDTH): { w: number; h: number } {
  if (w <= max) return { w: Math.round(w), h: Math.round(h) };
  const scale = max / w;
  return { w: max, h: Math.max(1, Math.round(h * scale)) };
}

/** Object key: "<yyyy>/<mm>/<first 32 hex of the content hash>.webp". The bucket does not change the key. */
export function mediaKey(_bucket: MediaBucket, sha256Hex: string, now: Date = new Date()): string {
  const yyyy = String(now.getUTCFullYear());
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${yyyy}/${mm}/${sha256Hex.slice(0, 32)}.webp`;
}
