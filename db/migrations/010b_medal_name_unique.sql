-- One medal name per owner (general medals share owner 0; unit ids start at 1), whatever the case.
-- The app checks first and maps a race on this index (23505) to the same message.
CREATE UNIQUE INDEX medals_owner_name_unique ON medals ((COALESCE(unit_id, 0)), lower(name));
