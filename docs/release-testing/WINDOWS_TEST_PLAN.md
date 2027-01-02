# GATE 5 — Windows Compatibility Test Plan & Results

**Product:** MURAIKAL (`com.muraikal.app`, `v0.1.0`)  
**Gate Status:** **`PARTIALLY VERIFIED` / `NOT TESTED` (Packaged Installer missing in current `dist/`)** — Production TypeScript build, Vitest suite, and Electron SQLite smoke test all passed (`exit 0`). However, no packaged `MURAIKAL Setup 0.1.0.exe` currently exists in `d:\murai\dist\` (cleared by `vite build` during `npm run build`), so fresh-installer, upgrade, uninstall, reboot, clean Windows account, high-DPI, and Defender tests were **not** executed in this session.

---

## Windows Test Matrix

| Test ID | Description | Preconditions | Execution Steps | Expected Result | Actual Result | Evidence | Status | Defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T-G5-01 | Windows TypeScript typecheck (renderer + Electron) | Repo dependencies | `npm run typecheck` | Exit `0` | Exit `0` | `task-1262` log | `PASS` | — |
| T-G5-02 | Windows production build (renderer + Electron TS) | Repo dependencies | `npm run build` | Exit `0`, local fonts & assets bundled | Exit `0` (`2120` modules, `10.71s`; non-blocking chunk size warning `709.79 kB`) | `task-1262` log | `PASS` | — |
| T-G5-03 | Electron + native `better-sqlite3` smoke test | Built Electron app | `npm run electron:smoke` | Exit `0`, SQLite loads under Electron ABI | `ELECTRON_SQLITE_SMOKE_OK` (`electron: 36.9.5`, `node: 22.19.0`, `modules: 135`, `sqlite: 3.54.1`, `schemaVersion: 2`) | `task-1262` log | `PASS` | — |
| T-G5-04 | Legacy `%APPDATA%\MURAIKO` → `MURAIKAL` safe migration | Disposable dirs | `windows-data-preservation.test.ts` | Idempotent copy, never deletes/overwrites legacy DB | `7/7` passed | `vitest` (`task-1262`, exit `0`) | `PASS` | — |
| T-G5-05 | Packaged installer presence & integrity check | `dist/*.exe` | Inspect `d:\murai\dist\` | `MURAIKAL Setup 0.1.0.exe` present & verified | Not present in `dist/` currently (cleared by `vite build`; prior Phase 5D produced `217,277,753` bytes unsigned) | `Get-ChildItem dist` | `NOT TESTED` | DEF-015 |
| T-G5-06 | Clean install on fresh Windows user account | Packaged installer + clean account | Run NSIS installer & launch | Installs cleanly, creates shortcuts, launches | Requires fresh Windows account + installer rebuild | Not executed | `NOT TESTED` | DEF-015 |
| T-G5-07 | App restart & Windows reboot persistence | Installed app | Create data, restart app, reboot OS, reopen | All records persist | App reopen verified in Node/SQLite (`T-G2-09`); Windows reboot NOT executed | Not executed | `NOT TESTED` | — |
| T-G5-08 | Upgrade installation & uninstall/reinstall DB preservation | Older + newer NSIS installers | Upgrade in place; uninstall & reinstall | DBs in `%APPDATA%\MURAIKAL` preserved | Not executed | Not executed | `NOT TESTED` | DEF-015 |
| T-G5-09 | Window resizing (min `960×640`), high-DPI scaling, keyboard nav | Launched packaged app | Resize window, test `125%/150%` DPI, Tab/Enter/Esc | No clipping, legible fonts, accessible focus | Not executed on packaged app in this session | Not executed | `NOT TESTED` | — |
| T-G5-10 | Multiple concurrent launches (single-instance lock check) | Packaged app | Launch exe twice simultaneously | Single-instance lock or safe multi-window WAL | **No `app.requestSingleInstanceLock()` call exists in `electron/main.ts`** — two launches can compete on SQLite/window state | Static inspection (`electron/main.ts`) | `FAIL` | DEF-016 |
| T-G5-11 | App crash recovery (corrupt DB at startup) | Corrupted Windows DB | Launch Electron | Honest error UI, no silent crash | `new DatabaseManager(...)` has no `try/catch` in `electron/main.ts:99` | Static inspection (`electron/main.ts`) | `FAIL` | DEF-008 |
| T-G5-12 | Windows Defender SmartScreen & antivirus behavior | Unsigned NSIS installer | Run installer on clean Windows | Clean install / documented warning | Unsigned installer triggers SmartScreen unknown-publisher prompt; not tested against Defender in this session | Static (`package.json` has no code-sign cert) | `NOT TESTED` | DEF-017 |

---

## Gate 5 Summary

- **PASS:** 4 (`T-G5-01`..`04`)
- **FAIL:** 2 (`T-G5-10` `DEF-016`, `T-G5-11` `DEF-008`)
- **NOT TESTED:** 6 (`T-G5-05`..`09`, `T-G5-12`)
- **Release Blockers:** No code-signed Windows installer (`DEF-017`), packaged installer test not rerun (`DEF-015`), missing single-instance lock (`DEF-016`), missing startup DB corruption error UI (`DEF-008`).
