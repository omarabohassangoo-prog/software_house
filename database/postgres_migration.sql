-- مخطط PostgreSQL الجاهز للانتقال عند الإنتاج
-- جميع الجداول والأعمدة متوافقة مع قاعدة SQLite المحلية في schema.sql

CREATE TABLE IF NOT EXISTS auth_credentials (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  role_code TEXT NOT NULL DEFAULT 'SUPER_ADMIN',
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  two_factor_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT,
  updated_at TIMESTAMPTZ,
  deleted_by TEXT,
  deleted_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL,
  role TEXT NOT NULL,
  role_code TEXT NOT NULL DEFAULT 'REGISTERED_USER',
  department TEXT NOT NULL,
  team TEXT NOT NULL,
  status TEXT NOT NULL,
  two_factor BOOLEAN NOT NULL DEFAULT TRUE,
  last_login TEXT NOT NULL,
  created_by TEXT,
  created_at TEXT NOT NULL,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS roles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  users_count INTEGER NOT NULL DEFAULT 0,
  permissions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS permission_matrix (
  perm_key TEXT NOT NULL,
  role_index INTEGER NOT NULL,
  granted BOOLEAN NOT NULL DEFAULT FALSE,
  updated_by TEXT,
  updated_at TEXT,
  PRIMARY KEY (perm_key, role_index)
);

CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  manager TEXT NOT NULL,
  members_count INTEGER NOT NULL DEFAULT 0,
  budget TEXT NOT NULL,
  status TEXT NOT NULL,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS teams (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  department TEXT NOT NULL,
  lead TEXT NOT NULL,
  members_count INTEGER NOT NULL DEFAULT 0,
  focus TEXT NOT NULL,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id TEXT PRIMARY KEY,
  organization TEXT NOT NULL,
  plan TEXT NOT NULL,
  cycle TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL,
  status TEXT NOT NULL,
  renewal_date TEXT NOT NULL,
  owner_user_id TEXT,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  client TEXT NOT NULL,
  method TEXT NOT NULL,
  date TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL,
  status TEXT NOT NULL,
  owner_user_id TEXT,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  number TEXT NOT NULL UNIQUE,
  client TEXT NOT NULL,
  issue_date TEXT NOT NULL,
  due_date TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL,
  tax NUMERIC(12, 2) NOT NULL,
  status TEXT NOT NULL,
  owner_user_id TEXT,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  account TEXT NOT NULL,
  amount_display TEXT NOT NULL,
  time TEXT NOT NULL,
  owner_user_id TEXT,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS content_entries (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  author TEXT NOT NULL,
  status TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  owner_user_id TEXT,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  items_count INTEGER NOT NULL DEFAULT 0,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS files (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  size TEXT NOT NULL,
  folder TEXT NOT NULL,
  uploaded_at TEXT NOT NULL,
  owner_user_id TEXT,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  channel TEXT NOT NULL,
  audience TEXT NOT NULL,
  sent_at TEXT NOT NULL,
  read_rate TEXT NOT NULL,
  target_user_id TEXT,
  target_role TEXT,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  sender TEXT NOT NULL,
  subject TEXT NOT NULL,
  time TEXT NOT NULL,
  body TEXT NOT NULL,
  replies_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  owner_user_id TEXT,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY,
  time TEXT NOT NULL,
  actor TEXT NOT NULL,
  actor_user_id TEXT,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  fingerprint_hash TEXT
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  event TEXT NOT NULL,
  ip TEXT NOT NULL,
  actor TEXT NOT NULL,
  actor_user_id TEXT,
  level TEXT NOT NULL,
  time TEXT NOT NULL,
  fingerprint_hash TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  user_name TEXT NOT NULL,
  role_code TEXT DEFAULT 'SUPER_ADMIN',
  device TEXT NOT NULL,
  ip TEXT NOT NULL,
  location TEXT NOT NULL,
  fingerprint_hash TEXT,
  user_agent TEXT,
  accept_language TEXT,
  timezone TEXT,
  screen_info TEXT,
  last_active TEXT NOT NULL,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  expires_at TEXT,
  revoked_at TEXT,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS cookie_consents (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  fingerprint_hash TEXT NOT NULL,
  necessary BOOLEAN NOT NULL DEFAULT TRUE,
  analytics BOOLEAN NOT NULL DEFAULT FALSE,
  marketing BOOLEAN NOT NULL DEFAULT FALSE,
  ip TEXT NOT NULL,
  user_agent TEXT NOT NULL,
  accepted_at TEXT NOT NULL,
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS backups (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  size TEXT NOT NULL,
  type TEXT NOT NULL,
  encryption TEXT NOT NULL,
  created_at TEXT NOT NULL,
  status TEXT NOT NULL,
  created_by TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS languages (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  coverage TEXT NOT NULL,
  updated_by TEXT,
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS integrations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  endpoint TEXT NOT NULL,
  updated_by TEXT,
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS support_tickets (
  id TEXT PRIMARY KEY,
  subject TEXT NOT NULL,
  requester TEXT NOT NULL,
  priority TEXT NOT NULL,
  status TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  owner_user_id TEXT,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS email_providers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  host TEXT NOT NULL,
  port INTEGER NOT NULL,
  region TEXT NOT NULL,
  priority INTEGER NOT NULL,
  status TEXT NOT NULL,
  daily_quota INTEGER NOT NULL,
  used_today INTEGER NOT NULL DEFAULT 0,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS email_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  subject TEXT NOT NULL,
  html_body TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS email_campaigns (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  list_name TEXT NOT NULL,
  template_name TEXT NOT NULL,
  status TEXT NOT NULL,
  sent_count INTEGER NOT NULL DEFAULT 0,
  open_rate TEXT NOT NULL,
  click_rate TEXT NOT NULL,
  scheduled_at TEXT NOT NULL,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS email_lists (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  subscribers INTEGER NOT NULL DEFAULT 0,
  active_rate TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS email_recipients (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  list_name TEXT NOT NULL,
  status TEXT NOT NULL,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS email_logs (
  id TEXT PRIMARY KEY,
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL,
  provider TEXT NOT NULL,
  status TEXT NOT NULL,
  response_code TEXT NOT NULL,
  latency TEXT NOT NULL,
  time TEXT NOT NULL,
  created_by TEXT
);

CREATE TABLE IF NOT EXISTS email_bounces (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  type TEXT NOT NULL,
  reason TEXT NOT NULL,
  date TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS suppressions (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  reason TEXT NOT NULL,
  added_at TEXT NOT NULL,
  source TEXT NOT NULL,
  created_by TEXT,
  created_at TEXT,
  updated_by TEXT,
  updated_at TEXT,
  deleted_by TEXT,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS system_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  settings_json JSONB NOT NULL,
  updated_by TEXT,
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS contact_inquiries (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS visitor_events (
  id TEXT PRIMARY KEY,
  session_key TEXT NOT NULL,
  fingerprint_hash TEXT NOT NULL,
  path TEXT NOT NULL,
  page_title TEXT NOT NULL,
  referrer TEXT NOT NULL DEFAULT '',
  device_type TEXT NOT NULL DEFAULT 'desktop',
  browser TEXT NOT NULL DEFAULT 'unknown',
  utm_source TEXT NOT NULL DEFAULT '',
  ga_measurement_id TEXT NOT NULL DEFAULT '',
  consent_analytics BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_visitor_events_created_at ON visitor_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_visitor_events_path ON visitor_events(path);

