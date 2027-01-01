-- Medals by faction and nation (design section 12).
-- A medal is general (unit_id NULL) or belongs to an org unit. A unit that owns medals
-- can't be deleted (RESTRICT): its medals must be moved, or deleted if never awarded, first.
ALTER TABLE medals
  ADD COLUMN unit_id           integer REFERENCES org_units(id) ON DELETE RESTRICT,
  ADD COLUMN ribbon_media_id   integer REFERENCES media(id) ON DELETE SET NULL,
  ADD COLUMN image_media_id    integer REFERENCES media(id) ON DELETE SET NULL,
  ADD COLUMN precedence        integer NOT NULL DEFAULT 100 CHECK (precedence BETWEEN 1 AND 9999),
  ADD COLUMN retired_at        timestamptz,
  ADD COLUMN citation_required boolean NOT NULL DEFAULT false;
CREATE INDEX medals_unit_idx ON medals(unit_id);

-- Awards carry a citation (the old note is copied across and stays readable) and are
-- revoked by marking them, so the record of who gave and who took back survives.
ALTER TABLE member_medals
  ADD COLUMN citation      text,
  ADD COLUMN revoked_at    timestamptz,
  ADD COLUMN revoked_by    integer REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN revoke_reason text;
UPDATE member_medals SET citation = note WHERE citation IS NULL AND note IS NOT NULL;
CREATE INDEX member_medals_medal_idx ON member_medals(medal_id);

-- A medal that has been awarded can only be retired, never deleted: stop the old cascade.
ALTER TABLE member_medals DROP CONSTRAINT IF EXISTS member_medals_medal_id_fkey;
ALTER TABLE member_medals
  ADD CONSTRAINT member_medals_medal_id_fkey FOREIGN KEY (medal_id) REFERENCES medals(id) ON DELETE RESTRICT;
