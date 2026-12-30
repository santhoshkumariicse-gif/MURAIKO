# Architecture & Database Schema — MURAIKO

> **Phase 0 Proposal (Updated for Strict Offline Windows + Android Override)** · Single shared React + TypeScript + Tailwind CSS + Framer Motion + Lucide React + Zustand frontend targeting **Windows (Electron + `better-sqlite3` + NSIS installer)** and **Android (Capacitor + native SQLite + standalone APK)** with zero network dependency.

## 1. High-Level Cross-Platform Architecture

```text
+-----------------------------------------------------------------------+
|             Shared UI & Domain Core (React + TS + Vite)               |
|  - Bundled locally: @fontsource/inter, Lucide icons, hero SVG/PNG     |
|  - Zustand stores + Framer Motion + Tailwind warm obsidian tokens     |
|  - Responsive shell: Desktop cockpit <-> Android mobile bottom-nav    |
|  - Pure domain modules: lifeScore, dayPlan, insights, freeTime, timer |
+-----------------------------------+-----------------------------------+
                                    |  PlatformAdapter interface (async)
                 +------------------+------------------+
                 |                                     |
                 v                                     v
+---------------------------------+   +---------------------------------+
|    Windows Target (Electron)    |   |    Android Target (Capacitor)   |
|  - Main process + preload API   |   |  - In-process WebView (dist/)   |
|  - better-sqlite3 in %APPDATA%  |   |  - @capacitor-community/sqlite  |
|  - Electron Notification API    |   |    (app-private internal DB)    |
|  - Native save/open dialogs     |   |  - @capacitor/local-notifs      |
|  - CSP: connect-src 'none'      |   |    (AlarmManager, NO Play Svcs) |
|  - NSIS standalone .exe         |   |  - SAF / Filesystem backup      |
|                                 |   |  - NO INTERNET permission!      |
+---------------------------------+   +---------------------------------+
```

### Shared `PlatformAdapter` Contract
- `sqlDriver`: `open(dbName)`, `execute(sql, params?)`, `query<T>(sql, params?)`, `transaction(fn)` — identical versioned SQL migrations (`shared/db/migrations/`) and repositories run cleanly on both Windows `better-sqlite3` and Android SQLite!
- `notifications`: `requestPermission()`, `schedule({ id, title, body, at })`, `cancel(id)`, `showNow(...)`
- `backup`: `exportBackup(suggestedName, bytesOrJson)`, `importBackup()`, `getStorageInfo()`
- `app`: `getPlatform()`, `getVersion()`, `openSettings?()`

*(Alternative evaluated and not chosen: Tauri/Rust and Flutter/Dart are not installed on this machine and would abandon the mandated React/TS/Tailwind/Electron stack.)*

### Recommended Repository Layout
```text
d:\murai\
├── docs/                       # Phase 0 audit & living specifications
├── electron/
│   ├── main.ts                 # BrowserWindow, security policies, lifecycle
│   ├── preload.ts              # Typed contextBridge API
│   ├── ipc/                    # Zod-validated IPC handlers per domain
│   ├── db/
│   │   ├── client.ts           # better-sqlite3 init, WAL, pragmas
│   │   ├── migrations/         # Ordered idempotent SQL migrations
│   │   ├── seed-demo.ts        # Realistic Jan 2027 demo dataset (matches video)
│   │   └── repositories/       # Parameterized SQL queries per entity
│   └── services/               # Pure business logic (insights, lifeScore, freeTime, undo)
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── styles/tokens.css       # Color, type, spacing, light/dark CSS vars
│   ├── components/             # Shared primitives (Card, Ring, BarChart, RadarChart, Toast, Modal)
│   ├── features/
│   │   ├── today/              # Hero, LifeScore, Tasks, Habits, Water, Sleep, Move, Goals, Schedule
│   │   ├── insights/           # PlanCompletion, LifeAreasRadar, CompletionTrend, WeekInReview
│   │   ├── calendar/           # Day/Week/Month + free-time finder
│   │   ├── tasks/              # Full task manager & overdue triage
│   │   ├── journal/            # Journal entries & mood/tags
│   │   ├── finance/            # Monthly balance & transactions
│   │   ├── goals/              # Goals & linked task rollups
│   │   └── settings/           # Profile, targets, theme, export/backup, demo toggle
│   ├── stores/                 # Zustand stores
│   └── lib/                    # Date helpers, formatting, reduced-motion utilities
├── shared/
│   ├── types.ts                # Shared DTOs across main, preload, renderer
│   └── schemas.ts              # Zod schemas shared for IPC validation
├── tests/
│   ├── unit/                   # Vitest (lifeScore, insights, freeTime, repos)
│   ├── component/              # React Testing Library
│   └── e2e/                    # Playwright Electron E2E
└── package.json
```

---

## 2. Database Schema (SQLite / `better-sqlite3`)

- **Isolation:** Two separate SQLite files in `app.getPath('userData')`:
  - `muraiko-personal.db` — user's real workspace
  - `muraiko-demo.db` — toggleable sample workspace matching the reference video (`• Demo · Open my plan`)
  *(This guarantees exploring Demo mode never contaminates or deletes personal data.)*
- **Pragmas:** `journal_mode = WAL`, `foreign_keys = ON`, `busy_timeout = 5000`, `synchronous = NORMAL`.
- **Dates:** ISO `YYYY-MM-DD` strings for calendar days (avoiding UTC midnight shift bugs!) and ISO 8601 UTC timestamps for `created_at` / `updated_at` / `completed_at`.

### Core Tables

```sql
CREATE TABLE IF NOT EXISTS schema_migrations (
  version     INTEGER PRIMARY KEY,
  applied_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL,          -- JSON-encoded value
  updated_at  TEXT NOT NULL
);
-- Keys: user_name, user_initials, theme ('dark'|'light'),
--       water_goal_glasses (8), sleep_goal_hours (8), move_goal_minutes (30),
--       currency ('USD'), week_starts_on (0=Sun)

CREATE TABLE IF NOT EXISTS goals (
  id              TEXT PRIMARY KEY,
  title           TEXT NOT NULL,
  description     TEXT DEFAULT '',
  category        TEXT DEFAULT 'Personal',
  target_value    REAL,               -- Optional numeric target (e.g., 24 books, 100 km)
  current_value   REAL DEFAULT 0,     -- Manual progress when not purely task-derived
  unit            TEXT DEFAULT '',
  manual_percent  REAL,               -- Optional override (0..100)
  target_date     TEXT,               -- YYYY-MM-DD
  status          TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','completed','archived')),
  sort_order      INTEGER NOT NULL DEFAULT 0,
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tasks (
  id              TEXT PRIMARY KEY,
  title           TEXT NOT NULL,
  notes           TEXT DEFAULT '',
  scheduled_date  TEXT,               -- YYYY-MM-DD (NULL = inbox/unscheduled)
  due_date        TEXT,               -- YYYY-MM-DD (for overdue detection)
  scheduled_time  TEXT,               -- Optional HH:MM
  duration_min    INTEGER,            -- Optional estimate
  priority        INTEGER NOT NULL DEFAULT 0, -- 0=normal, 1=high
  is_top_three    INTEGER NOT NULL DEFAULT 0, -- 0/1 star flag
  goal_id         TEXT REFERENCES goals(id) ON DELETE SET NULL,
  completed       INTEGER NOT NULL DEFAULT 0,
  completed_at    TEXT,
  sort_order      INTEGER NOT NULL DEFAULT 0,
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_tasks_date ON tasks(scheduled_date, completed);
CREATE INDEX IF NOT EXISTS idx_tasks_due  ON tasks(due_date, completed);
CREATE INDEX IF NOT EXISTS idx_tasks_goal ON tasks(goal_id);

CREATE TABLE IF NOT EXISTS habits (
  id                TEXT PRIMARY KEY,
  title             TEXT NOT NULL,
  linked_metric     TEXT CHECK (linked_metric IN ('water','move','sleep','journal') OR linked_metric IS NULL),
  target_threshold  REAL,             -- e.g., 30 (min) for move, 8 for water
  active            INTEGER NOT NULL DEFAULT 1,
  sort_order        INTEGER NOT NULL DEFAULT 0,
  created_at        TEXT NOT NULL,
  updated_at        TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS habit_logs (
  habit_id      TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  log_date      TEXT NOT NULL,        -- YYYY-MM-DD
  completed     INTEGER NOT NULL DEFAULT 1,
  source        TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual','auto')),
  updated_at    TEXT NOT NULL,
  PRIMARY KEY (habit_id, log_date)
);
CREATE INDEX IF NOT EXISTS idx_habit_logs_date ON habit_logs(log_date);

CREATE TABLE IF NOT EXISTS daily_metrics (
  log_date        TEXT PRIMARY KEY,   -- YYYY-MM-DD
  water_glasses   INTEGER NOT NULL DEFAULT 0 CHECK (water_glasses >= 0),
  sleep_hours     REAL CHECK (sleep_hours IS NULL OR (sleep_hours >= 0 AND sleep_hours <= 24)),
  move_minutes    INTEGER NOT NULL DEFAULT 0 CHECK (move_minutes >= 0),
  updated_at      TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS schedule_events (
  id            TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  event_date    TEXT NOT NULL,        -- YYYY-MM-DD
  start_time    TEXT NOT NULL,        -- HH:MM (24h)
  duration_min  INTEGER NOT NULL CHECK (duration_min > 0),
  category      TEXT NOT NULL DEFAULT 'Personal', -- Health | Work | Social | Learning | Personal
  notes         TEXT DEFAULT '',
  task_id       TEXT REFERENCES tasks(id) ON DELETE SET NULL,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_events_date ON schedule_events(event_date, start_time);

CREATE TABLE IF NOT EXISTS journal_entries (
  id          TEXT PRIMARY KEY,
  entry_date  TEXT NOT NULL,          -- YYYY-MM-DD
  title       TEXT DEFAULT '',
  body        TEXT NOT NULL,
  mood        TEXT,                   -- optional tag
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_journal_date ON journal_entries(entry_date);

CREATE TABLE IF NOT EXISTS transactions (
  id          TEXT PRIMARY KEY,
  txn_date    TEXT NOT NULL,          -- YYYY-MM-DD
  type        TEXT NOT NULL CHECK (type IN ('income','expense')),
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
  category    TEXT NOT NULL DEFAULT 'General',
  note        TEXT DEFAULT '',
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_txn_date ON transactions(txn_date);

CREATE TABLE IF NOT EXISTS focus_sessions (
  id              TEXT PRIMARY KEY,
  task_id         TEXT REFERENCES tasks(id) ON DELETE SET NULL,
  label           TEXT NOT NULL DEFAULT 'Focus session',
  duration_min    INTEGER NOT NULL CHECK (duration_min > 0),
  started_at      TEXT NOT NULL,      -- ISO timestamp
  ends_at         TEXT NOT NULL,      -- Persisted end timestamp (survives restart!)
  paused_rem_sec  INTEGER,            -- Non-null when paused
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
  body            TEXT DEFAULT '',
  trigger_at      TEXT NOT NULL,      -- Local ISO datetime
  notif_id        INTEGER NOT NULL,   -- Numeric OS notification ID (Android AlarmManager)
  enabled         INTEGER NOT NULL DEFAULT 1,
  fired_at        TEXT,
  created_at      TEXT NOT NULL
);
```

---

## 3. Domain Calculation Specifications

### Confirmed: `Day plan %`
```ts
dayPlanPercent = totalItems === 0 ? 0 : Math.round((doneTasks + doneHabits) / (totalTasks + totalHabits) * 100)
```
Verified against all 6 reference states (`5/9=56%`, `6/9=67%`, `7/9=78%`, `8/9=89%`, `9/9=100%`).

### Inferred: `Life Score` (0–100)
Reference video shows:
- Initial (`Plan 56%`, `Water 5/8`, `Move 20/30`, `Sleep 7.5/8`): **`68`**
- After Task 1 (`Plan 67%`): **`72`** (+4)
- After Task 2 (`Plan 78%`): **`76`** (+4)
- After Water (`6/8`): **`76`** (unchanged or +0–1 rounded)
- After Move (`30/30` + auto habit → `Plan 89%`): **`90`** (+14)
- After Task 3 (`Plan 100%`): **`94`** (+4)

**Proposed transparent formula (labeled as inferred, configurable later):**
- Plan completion: **36 pts** (approx. +4 pts per 1/9 item — matches observed `+4` step per task!)
- Move ratio: **28 pts** (plus `Plan` +4 pts when auto-checking Move habit; matches the observed large jump when hitting 30 min — wait: exact `+10` vs `+14` depends on linear vs threshold bonus)
- Sleep ratio: **20 pts**
- Water ratio: **16 pts**
*(We will verify exact step behavior with unit tests in `tests/unit/lifeScore.test.ts` and expose the weights in a single pure module so tuning is effortless.)*

### Insights (`SCR-02`) Local Analytics Engine
Computed deterministically from SQLite for any selected calendar week (`Sun–Sat`), excluding future days when viewing the current week:
1. **Plan completion**: `sum(done) / sum(total)` across non-future days in week + delta vs. same weekday window last week.
2. **Life areas (6-axis radar)**: `Tasks`, `Habits`, `Move`, `Sleep`, `Goals`, `Journal` (each 0–100% or `null` rendered as dash `"—"` when nothing scheduled, matching the footnote in `SCR-02`!).
3. **Completion trend**: 6 consecutive calendar weeks ending with the selected week.
4. **Week in review (`Local data`)**: Template-generated deterministic highlights (`top day`, `average sleep across logged nights`, `days hitting move target`, etc.) — zero cloud dependency.

---

## 4. Security Architecture

| Area | Control |
|---|---|
| **Renderer Isolation** | `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` |
| **Preload Surface** | Strict allowlist of typed domain methods; no generic `ipcRenderer.invoke(channel)` pass-through |
| **IPC Validation** | Every `ipcMain.handle` payload validated with Zod schemas; reject unexpected fields/types |
| **SQL Injection** | 100% parameterized prepared statements via `better-sqlite3`; no string interpolation into SQL |
| **CSP** | Strict offline Content Security Policy (`default-src 'self' data:; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; connect-src 'none'`) |
| **Android Permissions** | Strip default `android.permission.INTERNET` and `ACCESS_NETWORK_STATE`; allow only local storage/notification permissions as needed (no Google Play Services) |
| **Network Guard (Windows)** | Intercept and block all external HTTP/HTTPS requests in Electron `session.defaultSession.webRequest.onBeforeRequest` |
| **Navigation Guard** | Block `will-navigate` to external origins and `setWindowOpenHandler(() => ({ action: 'deny' }))` |
| **File Export / Import** | Use native `dialog.showSaveDialog` / `showOpenDialog` in main process; validate imported JSON schema before transaction |
| **XSS Safety** | No `dangerouslySetInnerHTML`; render user notes/journal/titles strictly as React text nodes |

---

## 5. Performance Architecture

- **Synchronous `better-sqlite3` in main process** is very fast (<1 ms per typical single-user query), keeping IPC roundtrips negligible while preventing renderer UI thread blocking during migrations/exports.
- **Dashboard aggregate query:** Single `today:getSnapshot(date)` IPC call returns hero data, tasks, 7-day habit logs, daily metrics, goals with task rollups, schedule events, and bottom peek summaries in one roundtrip (avoids N+1 IPC waterfalls on mount!).
- **60 fps animations:** Animate only GPU-composited properties (`transform`, `opacity`) and SVG `stroke-dashoffset` / CSS transforms; honor `prefers-reduced-motion`.
- **Bundle efficiency:** Keep charts lightweight (custom SVG for `Day plan` ring, `Move` ring, `Water` glass, `Sleep` bars, `Insights` hatched bars, 6-axis radar, and 6-week trend area — exact visual fidelity to the reference with zero bloated charting dependencies!).
- **Indexes:** Covering indexes on `(scheduled_date, completed)`, `(due_date, completed)`, `(log_date)`, `(event_date, start_time)`, `(entry_date)`, and `(txn_date)`.

---

## 6. Key Technical Risks & Mitigations

| Risk | Severity | Evidence | Mitigation |
|---|---|---|---|
| **`better-sqlite3` native build on Windows without MSVC** | **HIGH** | `vswhere.exe` **NOT found** during Phase 0 environment audit; Node `v22.24.0`. Electron ABI requires matching prebuilt binary or native compilation via Visual Studio C++ Build Tools. | **Pin an Electron version with verified `better-sqlite3` prebuilt binaries** (test `electron-builder`/prebuild early in Phase 1!). If prebuild download fails, either install VS Build Tools (Desktop C++ workload) or evaluate `@libsql`/WASM fallback only with user approval. |
| **Missing `pnpm` on PATH** | LOW | `pnpm` not found; `npm 10.9.9` and `yarn` available via Volta. | Standardize on **`npm`** (zero extra setup). |
| **Unseen screens design drift** | MEDIUM | `Calendar`, `Tasks`, `More`, and all modals are absent from the video. | Anchor unseen screens strictly to `DESIGN_SYSTEM.md` tokens and review each phase visually with the user. |
| **Timezone / date-shift bugs** | MEDIUM | Planners break easily when mixing UTC ISO timestamps with local dates (`YYYY-MM-DD`). | Store all day keys as local `YYYY-MM-DD` strings; centralize date math in `shared/dates.ts` with unit tests. |
| **Undo inconsistency across linked entities** | MEDIUM | Confirmed `Move +10 min` auto-checks `Move for 30 min` habit. | Execute mutations + auto-habit evaluation inside one SQLite `transaction()`, returning an explicit inverse patch snapshot for Undo. |
| **Hero artwork asset sourcing** | LOW | Reference hero features a bespoke red/orange vintage airplane sunset banner. | Create/generate a matching original atmospheric sunset airplane illustration in Phase 2 (no copyrighted asset scraping). |
| **Playwright browser binaries missing** | LOW | No `ms-playwright` cache found on machine. | Use Playwright's Electron launcher (`_electron.launch`) for desktop E2E, avoiding large Chromium downloads where possible. |
