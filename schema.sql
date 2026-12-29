-- R. J. Chavre School Library — Cloudflare D1 Schema (SQLite)
-- Run once after creating your D1 database:
--   npx wrangler d1 create rjc-library-db
--   npx wrangler d1 execute rjc-library-db --remote --file=schema.sql

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

INSERT OR IGNORE INTO settings (key, value) VALUES
  ('max_books_student', '2'),
  ('max_books_teacher', '6'),
  ('loan_days', '14'),
  ('block_on_overdue', '1'),
  ('require_consent_photo', '1');

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'librarian')),
  password_hash TEXT NOT NULL, -- pbkdf2$iterations$saltHex$hashHex
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,         -- e.g. M-101 or QR ID
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher')),
  cls TEXT NOT NULL DEFAULT '',
  roll TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  book_limit INTEGER NOT NULL DEFAULT 2,
  blocked INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS book_overrides (
  book_id TEXT PRIMARY KEY,    -- Permanent opaque ID (e.g. RJC-0001)
  patch_json TEXT NOT NULL,    -- Dynamic fields only (rack/row/pos/qrAlias/custom EN/etc.)
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS added_books (
  book_id TEXT PRIMARY KEY,
  data_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS loans (
  id TEXT PRIMARY KEY,
  book_id TEXT NOT NULL,
  member_id TEXT NOT NULL,
  issued_at TEXT NOT NULL,
  due_at TEXT NOT NULL,
  returned_at TEXT,
  renew_count INTEGER NOT NULL DEFAULT 0,
  device_label TEXT NOT NULL DEFAULT '',
  photo_sha256 TEXT,           -- Local-only consent photo hash (image never uploaded by default)
  issued_by TEXT NOT NULL DEFAULT 'kiosk',
  FOREIGN KEY (member_id) REFERENCES students(id)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_loans_one_active_per_book ON loans(book_id) WHERE returned_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_loans_active_book ON loans(book_id) WHERE returned_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_loans_active_member ON loans(member_id) WHERE returned_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_loans_due ON loans(due_at) WHERE returned_at IS NULL;

CREATE TABLE IF NOT EXISTS holds (
  id TEXT PRIMARY KEY,
  book_id TEXT NOT NULL,
  member_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  fulfilled_at TEXT,
  FOREIGN KEY (member_id) REFERENCES students(id)
);

CREATE TABLE IF NOT EXISTS custom_racks (
  layout_key TEXT PRIMARY KEY DEFAULT 'default',
  layout_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

INSERT OR IGNORE INTO custom_racks (layout_key, layout_json) VALUES ('default', '[]');

CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  detail_json TEXT NOT NULL DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS idx_audit_ts ON audit_log(ts DESC);

CREATE TABLE IF NOT EXISTS book_notes (
  id TEXT PRIMARY KEY,
  book_id TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL DEFAULT 'student' CHECK (author_role IN ('student', 'librarian', 'admin')),
  note_type TEXT NOT NULL DEFAULT 'comment' CHECK (note_type IN ('comment', 'missing', 'damaged', 'request')),
  note_text TEXT NOT NULL,
  approved INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_notes_book ON book_notes(book_id, created_at DESC);

CREATE TABLE IF NOT EXISTS return_requests (
  id TEXT PRIMARY KEY,
  book_id TEXT NOT NULL,
  book_no TEXT NOT NULL DEFAULT '',
  loan_id TEXT,
  student_name TEXT NOT NULL,
  student_cls TEXT NOT NULL DEFAULT '',
  student_id TEXT NOT NULL DEFAULT '',
  condition TEXT NOT NULL DEFAULT 'good' CHECK (condition IN ('good', 'damaged')),
  note_text TEXT NOT NULL DEFAULT '',
  photo_sha256 TEXT,           -- Local-only drop proof hash (photo never uploaded)
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'dismissed', 'needs_review')),
  reviewed_by TEXT,
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_retreq_status ON return_requests(status, created_at DESC);

CREATE TABLE IF NOT EXISTS student_requests (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  cls TEXT NOT NULL DEFAULT '',
  roll TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'dismissed')),
  reviewed_by TEXT,
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS qr_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  book_id TEXT NOT NULL,
  old_code TEXT,
  new_code TEXT,
  reason TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_qr_hist_book ON qr_history(book_id, ts DESC);

CREATE TABLE IF NOT EXISTS qr_retired (
  code TEXT PRIMARY KEY,
  former_book_id TEXT NOT NULL,
  retired_by TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  retired_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS book_versions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  actor TEXT NOT NULL,
  book_id TEXT NOT NULL,
  field_name TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  reason TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_book_ver_book ON book_versions(book_id, ts DESC);
