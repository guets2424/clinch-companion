CREATE TABLE profiles (
  user_id TEXT PRIMARY KEY NOT NULL,
  preferences TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);
