-- Task 6e follow-up: identical files share one media row (content-hash dedupe) and keep their
-- first uploader, so two members who upload the same picture both hold that one row. Uploading
-- the bytes is proof enough of ownership (lib/media/art.ts), so the same picture may now be on
-- more than one post. Every delete path rechecks "in use" (post_media included) before it
-- deletes a row, so a picture another post still shows is never deleted from under it.
ALTER TABLE post_media DROP CONSTRAINT IF EXISTS post_media_media_id_key;
CREATE INDEX IF NOT EXISTS post_media_media_idx ON post_media (media_id);
