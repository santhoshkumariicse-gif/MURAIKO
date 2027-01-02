# GATE 2 — Database & Data Integrity Test Plan & Results

**Product:** MURAIKAL (`com.muraikal.app`)  
**Engine:** Windows `better-sqlite3@13.2.0` (SQLite `3.54.1`) | Android `@capacitor-community/sqlite@8.0.1` (`libsqlcipher.so` bundled, `'no-encryption'` mode)  
**Gate Status:** **`PARTIALLY VERIFIED` / `BLOCKED` (Android runtime)** — Windows/Node SQLite passed schema, FK, CHECK, rollback, duplicate, Tamil/Unicode, 1,002-row dataset, reopen persistence, and WAL contention tests, **but** a real file-handle leak defect was found on corrupt DB open failure (`DEF-010`), `electron/main.ts` lacks startup DB error recovery (`DEF-008`), and Android native on-device execution is `BLOCKED` (no attached device).

> All destructive/corruption tests ran strictly inside an isolated disposable temp directory (`os.tmpdir()/muraikal-rq-*`). Zero real user databases were touched.

---

## Executed Commands & Outputs

1. `npm test` (`task-1262`, exit `0`): `11` test files, `59/59` passed (`migrations.test.ts` `7/7`, `windows-data-preservation.test.ts` `7/7`, `android-sqlite-integration.test.ts` `4/4`).
2. `npm run electron:smoke` (`task-1262`, exit `0`): `ELECTRON_SQLITE_SMOKE_OK {"electron":"36.9.5","node":"22.19.0","modules":"135","sqlite":"3.54.1","schemaVersion":2,"userName":"Alex","dayPlan":{"done":5,"total":9,"percent":56}}`.
3. `node .../scratch/release-db-bench.cjs` (exit `1` due to `EBUSY` cleanup leak on corrupt DB handle — **all JSON assertions printed first**; see `DEF-010`).

---

## Database Test Cases

| Test ID | Description | Preconditions | Execution Steps | Expected Result | Actual Result | Evidence | Status | Defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T-G2-01 | Windows DB initialization & schema version | Fresh temp dir | Open `DatabaseManager(dir, 'personal')` | Schema v`2`, WAL, `foreign_keys=1`, `busy_timeout=5000`, `synchronous=1` | `schemaVersion: 2`, `sqliteVersion: "3.54.1"`, `journalMode: "wal"`, `foreignKeys: 1`, `busyTimeout: 5000`, `synchronous: 1` | Automated: `release-db-bench.cjs` | `PASS` | — |
| T-G2-02 | Schema migrations (v1 → v2 non-destructive) | Disposable v1 DB | Run `migrations.test.ts` | Column `tasks.category` added, existing rows preserved, no duplicate migration | All `7/7` tests passed | Automated: `vitest` (`migrations.test.ts`, exit `0`) | `PASS` | — |
| T-G2-03 | Transaction commit & rollback on exception | Disposable personal DB | Insert task then throw inside `d.transaction()` | Row rolled back completely | `rollbackVerified: true` | Automated: `release-db-bench.cjs` | `PASS` | — |
| T-G2-04 | Foreign-key enforcement (`habit_logs.habit_id`) | Disposable personal DB | Insert `habit_logs` with missing `habit_id` | SQLite rejects with `FOREIGN KEY` constraint | `fkRejected: true` | Automated: `release-db-bench.cjs` | `PASS` | — |
| T-G2-05 | Duplicate primary key prevention | Disposable personal DB | Insert same `tasks.id` twice | Rejected with `UNIQUE` constraint | `dupRejected: true` | Automated: `release-db-bench.cjs` | `PASS` | — |
| T-G2-06 | `CHECK` constraints (`water<0`, `sleep>24`, `priority=9`) | Disposable personal DB | Insert invalid metric/task values | All three rejected by SQLite `CHECK` | `{ water: true, sleep: true, priority: true }` | Automated: `release-db-bench.cjs` | `PASS` | — |
| T-G2-07 | Tamil & Unicode round-trip (script + emoji + symbols) | Disposable personal DB | Insert & read `'காலை நடைப்பயிற்சி — 30 நிமிடங்கள் 🏃‍♂️ (Test ✓)'` | Exact byte-for-byte round-trip | `unicodeRoundTrip: true` | Automated: `release-db-bench.cjs` | `PASS` | — |
| T-G2-08 | Dataset integrity: ≥100 tasks, ≥100 events, ≥100 journal, ≥1,000 combined | Disposable personal DB | Bulk insert `400` tasks, `300` events, `300` journal entries in transaction | All rows persisted cleanly in one atomic commit | Inserted in `106.13 ms`; counts `{ tasks: 402, events: 300, journal: 300, combined: 1002 }` | Automated: `release-db-bench.cjs` | `PASS` | — |
| T-G2-09 | Close, reopen persistence & `PRAGMA integrity_check` | 1,002-row disposable DB | `closeAll()`, recreate `DatabaseManager`, count & integrity check | Exact counts retained; `integrity_check = ok` | `{ tasks: 402, events: 300, journal: 300 }`, `integrityCheck: "ok"` | Automated: `release-db-bench.cjs` | `PASS` | — |
| T-G2-10 | Demo / Personal isolation | 1,002-row Personal + Demo | Switch to Demo, query Personal task ID | Not present; Demo intact | `demoHasPersonalTask: false`, `demoTasks: 68` | Automated: `release-db-bench.cjs` | `PASS` | — |
| T-G2-11 | Concurrent multi-connection writes (WAL + `busy_timeout=5000`) | Disposable WAL DB | Two `better-sqlite3` handles write 50 rows each (100 total) | `100` rows, `0` lock errors | `{ rows: 100, contentionErrors: 0 }` | Automated: `release-db-bench.cjs` | `PASS` | — |
| T-G2-12 | Legacy `%APPDATA%\MURAIKO` → `MURAIKAL` safe migration | Disposable temp folders | Run `windows-data-preservation.test.ts` | Legacy DB never deleted/overwritten; idempotent | `7/7` tests passed | Automated: `vitest` (`task-1262`, exit `0`) | `PASS` | — |
| T-G2-13 | Date & timezone boundary correctness | UTC/local fixtures | Run `dates.test.ts` & `insights.test.ts` | Correct week boundaries across month/year | `dates.test.ts` (`4/4`) + `insights.test.ts` (`5/5`) passed | Automated: `vitest` (`task-1262`, exit `0`) | `PASS` | — |
| T-G2-14 | Corruption detection & safe handle cleanup (Windows) | Disposable garbage file `muraiko-personal.db` | Open with `DatabaseManager` | Error thrown AND file handle closed cleanly | Caught `"file is not a database"` **but leaked open file handle** (`EBUSY` on unlink); `electronSqliteDriver.ts` constructor lacks `try/catch { this.db.close(); throw; }` | Automated: `release-db-bench.cjs` (exit `1`) + Static inspection (`electronSqliteDriver.ts:11-17`) | `FAIL` | DEF-010 |
| T-G2-15 | Windows crash recovery (abrupt kill during write) | Disposable Windows DB | Kill process mid-write & reopen | WAL recovers last committed txn | Not executed in this session | None | `NOT TESTED` | — |
| T-G2-16 | Android SQLite async driver logic tests (mocked plugin) | Vitest Node runtime | Run `android-sqlite-integration.test.ts` | Mutex serialization, re-entrant txns, isolation | `4/4` passed | Automated: `vitest` (`task-1262`, exit `0`) | `PASS` | — |
| T-G2-17 | Android native on-device SQLite persistence, force-stop, WAL, crash recovery | Physical Android device or running emulator | Execute CRUD, `am force-stop`, relaunch, inspect DB | Records persist; no SQLCipher lock errors | No device/emulator attached (`adb devices -l` empty). Prior doc `PHASE_7B_ANDROID_EMULATOR_VALIDATION_REPORT.md` claims emulator pass, but NOT reproduced on physical device. | Host check | `BLOCKED` | DEF-009 |
| T-G2-18 | Invalid input validation at DB boundary | Zod schemas | Run `ipc-schemas.test.ts` | Invalid inputs blocked before DB writes | `3/3` passed | Automated: `vitest` (`task-1262`, exit `0`) | `PASS` | — |

---

## Gate 2 Summary

- **PASS:** 15 (`T-G2-01`..`13`, `16`, `18`)
- **FAIL:** 1 (`T-G2-14` — `DEF-010`, leaked handle on corrupt DB open failure)
- **BLOCKED:** 1 (`T-G2-17` — `DEF-009`, native Android device/emulator unavailable)
- **NOT TESTED:** 1 (`T-G2-15` — Windows abrupt process-kill recovery)
- **Release Blockers:** `DEF-010` (corrupt DB handle leak), `DEF-008` (missing startup error UI on Windows), `DEF-009` (native Android device SQLite validation pending).
