CREATE TABLE shows (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE CHECK (slug NOT GLOB '*[^a-z0-9-]*'),
  city TEXT NOT NULL CHECK (length(city) BETWEEN 1 AND 100),
  country TEXT NOT NULL CHECK (length(country) = 2),
  venue TEXT NOT NULL CHECK (length(venue) BETWEEN 1 AND 100),
  starts_at_local TEXT NOT NULL,
  doors_at_local TEXT NOT NULL CHECK (doors_at_local <= starts_at_local),
  starts_at_utc TEXT NOT NULL,
  doors_at_utc TEXT NOT NULL,
  time_zone TEXT NOT NULL,
  currency TEXT NOT NULL CHECK (currency IN ('GBP', 'EUR')),
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'cancelled')),
  presale_at TEXT,
  general_sale_at TEXT,
  CHECK (presale_at IS NULL OR general_sale_at IS NULL OR presale_at < general_sale_at)
);

CREATE INDEX shows_public_order_idx ON shows (status, starts_at_utc);

CREATE TABLE ticket_types (
  id TEXT PRIMARY KEY,
  show_id TEXT NOT NULL REFERENCES shows(id),
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
  description TEXT NOT NULL DEFAULT '',
  price_minor INTEGER NOT NULL CHECK (price_minor >= 100),
  capacity INTEGER NOT NULL CHECK (capacity >= 1),
  max_per_order INTEGER NOT NULL DEFAULT 6 CHECK (max_per_order BETWEEN 1 AND 10),
  UNIQUE (show_id, name)
);

CREATE TABLE albums (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE CHECK (slug NOT GLOB '*[^a-z0-9-]*'),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 100),
  released_on TEXT NOT NULL,
  story TEXT NOT NULL,
  cover_image TEXT NOT NULL,
  listen_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  published INTEGER NOT NULL DEFAULT 0 CHECK (published IN (0, 1)),
  CHECK (listen_url IS NULL OR listen_url LIKE 'https://%')
);
