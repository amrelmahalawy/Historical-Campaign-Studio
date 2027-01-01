-- Profile follow-ups (design section 13).

-- When a profile view last checked the member's earned titles. Views check at most once an
-- hour; medal awards and game saves still check straight away.
ALTER TABLE users
  ADD COLUMN titles_checked_at timestamptz;

-- Member upload limits count a member's own uploads (app/api/media/route.ts), and the
-- clean-up looks for their old unused ones.
CREATE INDEX IF NOT EXISTS media_owner_created_idx ON media (owner_user_id, created_at);
