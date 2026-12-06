-- Shared romantic book for multi-device sync + activity feed.
-- One row per couple (fixed id). Activity is append-only.

CREATE TABLE IF NOT EXISTS shared_books (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS book_activity (
  id TEXT PRIMARY KEY,
  book_id TEXT NOT NULL REFERENCES shared_books(id) ON DELETE CASCADE,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  summary TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS book_activity_book_created_idx
  ON book_activity (book_id, created_at DESC);

-- Seed the single shared room for this couple
INSERT INTO shared_books (id, data, version)
VALUES ('alifid', '{}'::jsonb, 1)
ON CONFLICT (id) DO NOTHING;
