-- Task 6e follow-up: which picture each logged upload returned. An identical re-upload hands back
-- the member's existing media row, however old; the log entry is what makes that row "recent"
-- again, so it can be attached to a post (and the sweep leaves it alone). Nullable: entries
-- written before this column, and those whose picture has since been deleted, have none.
ALTER TABLE upload_log
  ADD COLUMN media_id integer REFERENCES media(id) ON DELETE SET NULL;
CREATE INDEX upload_log_media_created_idx ON upload_log (media_id, created_at DESC) WHERE media_id IS NOT NULL;
