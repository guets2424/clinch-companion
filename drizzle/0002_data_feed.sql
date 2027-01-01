CREATE TABLE IF NOT EXISTS data_feed_cache (
  day TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL,
  fetched_at TEXT NOT NULL
);
