# GATE 1 — Functional Test Plan & Execution Results

**Product:** MURAIKAL (`com.muraikal.app`)  
**Branch / HEAD:** `feature/android-foundation` @ `b20f15964f2f4b761ea1d647ca3e7524a3202592` (plus uncommitted Android safe-area edits observed during audit)  
**Gate Status:** **`FAIL` / Incomplete** (Core Today/Tasks/Calendar/Insights/Onboarding/Privacy modules pass automated tests; several required modules are `NOT IMPLEMENTED` or `PARTIALLY IMPLEMENTED`, and `TopNav` Search/Settings controls are disabled.)

> Evidence key: **Automated** = Vitest / Electron smoke run in this session (`task-1262`, exit `0`). **Static** = direct source inspection. **Manual/Prior** = explicitly labelled prior session screenshot/report; never claimed as current physical-device pass.

---

## Module Implementation Inventory

| # | Module | Status | Evidence |
| --- | --- | --- | --- |
| 1 | Onboarding | Implemented | `src/components/WelcomeOnboardingScreen.tsx` |
| 2 | Today Dashboard | Implemented | `src/features/today/TodayDashboard.tsx` |
| 3 | Tasks | Implemented | `src/features/tasks/TasksPage.tsx` |
| 4 | Calendar | Implemented | `src/features/calendar/CalendarPage.tsx` |
| 5 | Insights | Implemented | `src/features/insights/InsightsDashboard.tsx` |
| 6 | Journal | **Partially Implemented** | Create + Today count/latest title preview only (`addJournalEntry`). No list view, edit, or delete. |
| 7 | Monthly Balance | **Partially Implemented** | Add income/expense + monthly sum preview only (`addTransaction`). No ledger/list view, edit, or delete. |
| 8 | Focus Timer | **NOT IMPLEMENTED** | `focus_sessions` schema table exists in `001_initial.ts` only; zero UI/IPC/service. |
| 9 | Notifications | **NOT IMPLEMENTED** | `reminders` schema table exists in `001_initial.ts` only; zero UI/IPC/service/Android plugin. |
| 10 | Global Search | **NOT IMPLEMENTED** | `TopNav.tsx` Search button is `disabled` (`opacity-45`). Local search exists inside Tasks/Calendar only. |
| 11 | Settings | **Partially Implemented** | `TopNav.tsx` Settings button is `disabled` (`opacity-45`). Display name editor + Privacy link live under `More` (`AboutBrandingView.tsx`). No preference controls for water/sleep/move goals, currency, week start, or workspace reset. |
| 12 | Presets | **NOT IMPLEMENTED** | Zero table, service, IPC, or UI. |
| 13 | Privacy Policy | Implemented | `src/components/PrivacyPolicyView.tsx` (15 sections EN + TA, acknowledgement persistence). |
| 14 | Personal & Demo Workspaces | Implemented | `DatabaseManager` / `AsyncDatabaseManager` isolated DBs. |

---

## Functional Test Cases

| Test ID | Description | Preconditions | Execution Steps | Expected Result | Actual Result | Evidence | Status | Defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T-G1-01 | Onboarding welcome appears on fresh Personal workspace | Empty Personal DB (`onboardingCompleted = false`) | Render app / run `onboarding-privacy.test.tsx` | Welcome screen shown; Demo skips onboarding | Matched expected behavior | Automated: `vitest` (`7/7` in `onboarding-privacy.test.tsx`, `task-1262`, exit `0`) | `PASS` | — |
| T-G1-02 | Onboarding optional name, trim whitespace, Skip, restart persistence | Personal DB | Save `"  Santhosh  "`, save whitespace-only `""`, test Skip, reopen DB | Trimmed name saved; whitespace cleared; onboarding marked done & persisted | Matched expected behavior | Automated: `vitest` (`onboarding-privacy.test.tsx` & `mutations.test.ts`, exit `0`) | `PASS` | — |
| T-G1-03 | Today dashboard snapshot & calculations (Day Plan %, Life Score, Goals) | Demo/Personal DB | Run `calculations.test.ts`, `electron:smoke` | Accurate totals, percentages, Day Plan ring metrics | `dayPlan: { done: 5, total: 9, percent: 56 }`, `userName: "Alex"` | Automated: `npm test` + `npm run electron:smoke` (exit `0`) | `PASS` | — |
| T-G1-04 | Tasks full CRUD, priority, category, filters, completion, Undo | Isolated SQLite DB | Run `mutations.test.ts` & `tasks-calendar.test.ts` | Create, read, update, toggle, delete, Undo rollback persist atomically | All `13` task/mutation/calendar tests passed | Automated: `vitest` (`task-1262`, exit `0`) | `PASS` | — |
| T-G1-05 | Tasks invalid input rejection (Zod IPC schemas) | IPC schema validator | Pass invalid dates, empty titles, out-of-range durations/priorities | Rejected cleanly via Zod validation | `ipc-schemas.test.ts` (`3/3` passed) | Automated: `vitest` (`task-1262`, exit `0`) | `PASS` | — |
| T-G1-06 | Habits 7-day matrix, Water/Sleep/Move tracking, auto-linked Move habit | Isolated SQLite DB | Toggle habit, adjust water, log move past threshold, Undo | Linked Move habit auto-completes & rolls back on Undo | Passed in `mutations.test.ts` (`8/8`) | Automated: `vitest` (`task-1262`, exit `0`) | `PASS` | — |
| T-G1-07 | Calendar day/week/month views, event CRUD, task scheduling, conflicts, free-time | Isolated SQLite DB | Run `tasks-calendar.test.ts` | Accurate boundaries, conflict detection, free-time intervals | `tasks-calendar.test.ts` (`5/5` passed) | Automated: `vitest` (`task-1262`, exit `0`) | `PASS` | — |
| T-G1-08 | Insights weekly brief, 7-day bars, 6-area radar, 6-week trend, week-in-review | Demo historical & empty Personal DBs | Run `insights.test.ts` | Accurate aggregation; empty Personal handled without fabricated scores | `insights.test.ts` (`5/5` passed) | Automated: `vitest` (`task-1262`, exit `0`) | `PASS` | — |
| T-G1-09 | Journal create & Today preview | Isolated SQLite DB | Call `addJournalEntry`, check Today peek | Entry saved & Today count/latest title updated | Create works via modal & `mutations.test.ts` | Automated + Static (`LowerPeekCards.tsx`) | `PASS` | — |
| T-G1-10 | Journal full CRUD (list/read-all, edit, delete) | Any workspace | Inspect `shared/schemas.ts`, `electron/ipc/handlers.ts`, `src/` | Users can browse history, edit, and delete journal entries | Only `journal:add` IPC exists; no list/edit/delete screen | Static code inspection | `FAIL` | DEF-001 |
| T-G1-11 | Monthly Balance add income/expense & monthly net sum | Isolated SQLite DB | Call `addTransaction`, inspect Today peek | Net balance updates accurately | Create & preview work | Automated + Static (`LowerPeekCards.tsx`) | `PASS` | — |
| T-G1-12 | Monthly Balance full CRUD (transaction history, edit, delete) | Any workspace | Inspect `shared/schemas.ts`, `electron/ipc/handlers.ts`, `src/` | Users can inspect, edit, and delete transactions | Only `finance:addTransaction` exists; no ledger/edit/delete screen | Static code inspection | `FAIL` | DEF-002 |
| T-G1-13 | Focus Timer start/pause/resume/complete/cancel | Any workspace | Search codebase for Focus Timer UI/services | Functional offline Pomodoro/focus timer | `focus_sessions` table exists in schema only; zero UI/IPC/service | Static inspection (`001_initial.ts`) | `NOT TESTED` | DEF-003 |
| T-G1-14 | Notifications / Reminders scheduling & delivery | Any workspace | Search codebase for reminder UI/services/plugins | Local notifications scheduled offline | `reminders` table exists in schema only; zero UI/IPC/service/plugin | Static inspection (`001_initial.ts`) | `NOT TESTED` | DEF-004 |
| T-G1-15 | Global Search across Tasks, Events, Habits, Journal | Desktop/Mobile UI | Inspect `TopNav.tsx` line 125–133 | Global search opens and queries all modules | `TopNav.tsx` Search button is `disabled` (`opacity-45`) | Static inspection (`TopNav.tsx`) | `FAIL` | DEF-005 |
| T-G1-16 | Settings screen full preferences (goals, currency, week start, reset) | Desktop/Mobile UI | Inspect `TopNav.tsx` line 146–154 & `AboutBrandingView.tsx` | TopNav Settings works; user can edit goals/currency/weekStart/reset | TopNav Settings button is `disabled`; `AboutBrandingView` only edits display name | Static inspection (`TopNav.tsx`, `AboutBrandingView.tsx`) | `FAIL` | DEF-006 |
| T-G1-17 | Presets routine management | Any workspace | Search codebase for preset tables/services/UI | Presets available | Zero implementation in repo | Static inspection | `NOT TESTED` | DEF-007 |
| T-G1-18 | Privacy Policy EN/TA (15 sections), accessible from Onboarding/Settings/About, ack persisted | Any workspace | Run `onboarding-privacy.test.tsx` | Accessible, ack version & timestamp persisted | Passed (`7/7` in `onboarding-privacy.test.tsx`) | Automated: `vitest` (`task-1262`, exit `0`) | `PASS` | — |
| T-G1-19 | Personal & Demo workspace isolation (no cross-leakage) | Both workspaces | Create Personal records, switch to Demo, inspect | Zero Personal records in Demo; Demo Alex preserved | `demoHasPersonalTask: false`, `demoTasks: 68` | Automated: `release-db-bench.cjs` + `vitest` | `PASS` | — |
| T-G1-20 | Error handling when SQLite DB fails to open on Windows | Corrupted Windows DB file | Inspect `electron/main.ts:99` & run corrupt DB test | Friendly error screen shown; no unhandled crash | `new DatabaseManager(...)` has no `try/catch` in `electron/main.ts` | Static inspection + `release-db-bench.cjs` | `FAIL` | DEF-008 |
| T-G1-21 | End-to-end interactive GUI journeys on physical Android device | Physical Android phone | Manual full flow | All flows work on real hardware | No physical Android device attached | Host check (`adb devices -l` empty) | `BLOCKED` | DEF-009 |

---

## Gate 1 Summary

- **PASS:** 11 (`T-G1-01`..`09`, `11`, `18`, `19` — wait: 12 exact: `01, 02, 03, 04, 05, 06, 07, 08, 09, 11, 18, 19`)
- **FAIL:** 5 (`T-G1-10`, `T-G1-12`, `T-G1-15`, `T-G1-16`, `T-G1-20`)
- **BLOCKED:** 1 (`T-G1-21`)
- **NOT TESTED (NOT IMPLEMENTED):** 3 (`T-G1-13`, `T-G1-14`, `T-G1-17`)
- **Release Blockers:** Missing full Journal/Balance CRUD (`DEF-001`, `DEF-002`), disabled Search/Settings controls (`DEF-005`, `DEF-006`), missing Windows DB startup error handler (`DEF-008`), unimplemented Focus/Notifications/Presets (`DEF-003`, `DEF-004`, `DEF-007`), and untested physical Android runtime (`DEF-009`).
