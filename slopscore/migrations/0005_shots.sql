-- Half-size first screen per report for the result page (2 Dec 2026). Also created on first use (src/schema.js).
CREATE TABLE IF NOT EXISTS shots (report_id TEXT PRIMARY KEY, img TEXT NOT NULL, created_at TEXT NOT NULL);
