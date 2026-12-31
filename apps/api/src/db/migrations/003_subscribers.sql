CREATE TABLE subscribers (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  email_key TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('pending', 'active', 'unsubscribed')),
  consent_version TEXT NOT NULL,
  consented_at TEXT NOT NULL,
  confirmed_at TEXT,
  unsubscribed_at TEXT,
  source TEXT CHECK (source IS NULL OR length(source) <= 50),
  referral_code TEXT NOT NULL UNIQUE,
  referred_by TEXT REFERENCES subscribers(id),
  CHECK (referred_by IS NULL OR referred_by <> id)
);

CREATE TABLE suppressed_emails (
  email_hash TEXT PRIMARY KEY,
  created_at TEXT NOT NULL
);
