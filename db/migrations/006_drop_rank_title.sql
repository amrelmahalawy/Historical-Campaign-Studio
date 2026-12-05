-- Ranks now come from each faction's ladder (faction_ranks) through member_org_units.rank_id.
ALTER TABLE member_org_units DROP COLUMN rank_title;
