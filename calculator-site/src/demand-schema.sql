-- D1 database "dwers-demand", bound to the dwers-calculators Worker as DEMAND.
-- No personal data: no IP address, user agent, cookie or ID. Only the day (UTC), Cloudflare's country code and what was typed.
CREATE TABLE IF NOT EXISTS searches (day TEXT NOT NULL, term TEXT NOT NULL, country TEXT NOT NULL, results INTEGER NOT NULL DEFAULT 0, n INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (day, term, country));
CREATE TABLE IF NOT EXISTS requests (id INTEGER PRIMARY KEY AUTOINCREMENT, day TEXT NOT NULL, country TEXT NOT NULL, market TEXT, calculator TEXT NOT NULL, details TEXT, page TEXT, status TEXT NOT NULL DEFAULT 'new');
CREATE TABLE IF NOT EXISTS feedback (id INTEGER PRIMARY KEY AUTOINCREMENT, day TEXT NOT NULL, country TEXT NOT NULL, page TEXT, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new');
CREATE INDEX IF NOT EXISTS requests_day ON requests (day);
CREATE INDEX IF NOT EXISTS feedback_day ON feedback (day);
