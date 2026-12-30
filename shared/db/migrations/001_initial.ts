export interface Migration {
  version: number;
  name: string;
  upSql: string;
}

export const MIGRATION_001_INITIAL: Migration = {
  version: 1,
  name: '001_initial_schema',
  upSql: `
CREATE TABLE IF NOT EXISTS schema_migrations (
  version     INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  applied_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS goals (
  id              TEXT PRIMARY KEY,
  title           TEXT NOT NULL,
  description     TEXT NOT NULL DEFAULT '',
  category        TEXT NOT NULL DEFAULT 'Personal',
  target_value    REAL,
  current_value   REAL NOT NULL DEFAULT 0,
  unit            TEXT NOT NULL DEFAULT '',
  manual_percent  REAL,
  target_date     TEXT,
  status          TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','completed','archived')),
  sort_order      INTEGER NOT NULL DEFAULT 0,
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tasks (
  id              TEXT PRIMARY KEY,
  title           TEXT NOT NULL,
  notes           TEXT NOT NULL DEFAULT '',
  scheduled_date  TEXT,
  due_date        TEXT,
  scheduled_time  TEXT,
  duration_min    INTEGER,
  priority        INTEGER NOT NULL DEFAULT 0 CHECK (priority IN (0, 1)),
  is_top_three    INTEGER NOT NULL DEFAULT 0 CHECK (is_top_three IN (0, 1)),
  goal_id         TEXT REFERENCES goals(id) ON DELETE SET NULL,
  completed       INTEGER NOT NULL DEFAULT 0 CHECK (completed IN (0, 1)),
  completed_at    TEXT,
  sort_order      INTEGER NOT NULL DEFAULT 0,
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_tasks_date ON tasks(scheduled_date, completed);
CREATE INDEX IF NOT EXISTS idx_tasks_due ON tasks(due_date, completed);
CREATE INDEX IF NOT EXISTS idx_tasks_goal ON tasks(goal_id);

CREATE TABLE IF NOT EXISTS habits (
  id                TEXT PRIMARY KEY,
  title             TEXT NOT NULL,
  linked_metric     TEXT CHECK (linked_metric IN ('water','move','sleep','journal') OR linked_metric IS NULL),
  target_threshold  REAL,
  active            INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  sort_order        INTEGER NOT NULL DEFAULT 0,
  created_at        TEXT NOT NULL,
  updated_at        TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS habit_logs (
  habit_id      TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  log_date      TEXT NOT NULL,
  completed     INTEGER NOT NULL DEFAULT 1 CHECK (completed IN (0, 1)),
  source        TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual','auto')),
  updated_at    TEXT NOT NULL,
  PRIMARY KEY (habit_id, log_date)
);
CREATE INDEX IF NOT EXISTS idx_habit_logs_date ON habit_logs(log_date);

CREATE TABLE IF NOT EXISTS daily_metrics (
  log_date        TEXT PRIMARY KEY,
  water_glasses   INTEGER NOT NULL DEFAULT 0 CHECK (water_glasses >= 0),
  sleep_hours     REAL CHECK (sleep_hours IS NULL OR (sleep_hours >= 0 AND sleep_hours <= 24)),
  move_minutes    INTEGER NOT NULL DEFAULT 0 CHECK (move_minutes >= 0),
  updated_at      TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS schedule_events (
  id            TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  event_date    TEXT NOT NULL,
  start_time    TEXT NOT NULL,
  duration_min  INTEGER NOT NULL CHECK (duration_min > 0),
  category      TEXT NOT NULL DEFAULT 'Personal',
  notes         TEXT NOT NULL DEFAULT '',
  task_id       TEXT REFERENCES tasks(id) ON DELETE SET NULL,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_events_date ON schedule_events(event_date, start_time);

CREATE TABLE IF NOT EXISTS journal_entries (
  id          TEXT PRIMARY KEY,
  entry_date  TEXT NOT NULL,
  title       TEXT NOT NULL DEFAULT '',
  body        TEXT NOT NULL,
  mood        TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_journal_date ON journal_entries(entry_date);

CREATE TABLE IF NOT EXISTS transactions (
  id            TEXT PRIMARY KEY,
  txn_date      TEXT NOT NULL,
  type          TEXT NOT NULL CHECK (type IN ('income','expense')),
  amount_cents  INTEGER NOT NULL CHECK (amount_cents >= 0),
  category      TEXT NOT NULL DEFAULT 'General',
  note          TEXT NOT NULL DEFAULT '',
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_txn_date ON transactions(txn_date);

CREATE TABLE IF NOT EXISTS focus_sessions (
  id              TEXT PRIMARY KEY,
  task_id         TEXT REFERENCES tasks(id) ON DELETE SET NULL,
  label           TEXT NOT NULL DEFAULT 'Focus session',
  duration_min    INTEGER NOT NULL CHECK (duration_min > 0),
  started_at      TEXT NOT NULL,
  ends_at         TEXT NOT NULL,
  paused_rem_sec  INTEGER,
  completed_at    TEXT,
  status          TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running','paused','completed','cancelled')),
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_focus_status ON focus_sessions(status);

CREATE TABLE IF NOT EXISTS reminders (
  id              TEXT PRIMARY KEY,
  entity_type     TEXT NOT NULL CHECK (entity_type IN ('task','event','habit','focus','daily_review')),
  entity_id       TEXT,
  title           TEXT NOT NULL,
  body            TEXT NOT NULL DEFAULT '',
  trigger_at      TEXT NOT NULL,
  notif_id        INTEGER NOT NULL,
  enabled         INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
  fired_at        TEXT,
  created_at      TEXT NOT NULL
);
`,
};

export const ALL_MIGRATIONS: Migration[] = [MIGRATION_001_INITIAL];
