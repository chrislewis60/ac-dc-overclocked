CREATE TABLE email_queue (
  id TEXT PRIMARY KEY,
  template TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  recipient TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('queued', 'sent', 'failed')),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  next_attempt_at TEXT NOT NULL,
  last_error TEXT
);

CREATE INDEX email_queue_due_idx
  ON email_queue (status, next_attempt_at);
