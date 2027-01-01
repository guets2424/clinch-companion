CREATE TABLE push_subscriptions (
 user_id TEXT NOT NULL,
 endpoint TEXT NOT NULL,
 p256dh TEXT NOT NULL,
 auth TEXT NOT NULL,
 PRIMARY KEY (user_id, endpoint)
);
CREATE TABLE push_deliveries (
 user_id TEXT NOT NULL,
 endpoint TEXT NOT NULL,
 event_key TEXT NOT NULL,
 created_at TEXT NOT NULL,
 PRIMARY KEY(user_id, endpoint, event_key)
);
