CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT NOT NULL,
  type TEXT NOT NULL, -- open, click
  linkid TEXT,
  ts INTEGER NOT NULL,
  ua TEXT,
  ip_hash TEXT,
  is_proxy INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS links (
  token TEXT NOT NULL,
  linkid TEXT NOT NULL,
  url TEXT NOT NULL,
  PRIMARY KEY (token, linkid)
);

CREATE INDEX IF NOT EXISTS idx_events_token ON events(token);
CREATE INDEX IF NOT EXISTS idx_events_ts ON events(ts);
CREATE INDEX IF NOT EXISTS idx_links_token ON links(token);
