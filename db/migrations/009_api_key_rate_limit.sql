-- Per-key request limit (requests a minute, counted per site instance).
ALTER TABLE api_keys
  ADD COLUMN rate_limit integer NOT NULL DEFAULT 1000 CHECK (rate_limit BETWEEN 10 AND 100000);
