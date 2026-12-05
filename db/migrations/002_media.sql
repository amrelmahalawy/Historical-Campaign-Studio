CREATE TABLE IF NOT EXISTS media (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  bucket        TEXT NOT NULL CHECK (bucket IN ('media', 'uploads')),
  key           TEXT NOT NULL UNIQUE,
  owner_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  width         INTEGER NOT NULL,
  height        INTEGER NOT NULL,
  bytes         INTEGER NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
