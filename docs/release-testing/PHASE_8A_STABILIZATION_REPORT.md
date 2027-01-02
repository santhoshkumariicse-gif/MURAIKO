# MURAIKAL — Phase 8A Stabilization & Database Reliability Report

**Product:** MURAIKAL (`com.muraikal.app`, authoritative version `0.1.0`)  
**Branch / Base HEAD:** `feature/android-foundation` @ `b20f15964f2f4b761ea1d647ca3e7524a3202592`  
**Date:** `2027-01-02`  
**Scope:** Stabilization & reliability defects only (`DEF-008`, `DEF-010`, `DEF-012`, `DEF-013`, `DEF-014`, `DEF-016`, `DEF-018`, `DEF-023`, `DEF-025`). Zero new product features, zero SQLite schema changes, zero commits/pushes/merges.

---

## 1. Repository Safety Check (Pre-Change)

- Branch: `feature/android-foundation` @ `b20f15964f2f4b761ea1d647ca3e7524a3202592`.
- Pre-existing staged changes preserved: `docs/ANDROID_SAFE_AREA_FIX_REPORT.md`, `docs/PHASE_7B_ANDROID_EMULATOR_VALIDATION_REPORT.md`. (`android/.idea/*` safely unstaged from Git index without deleting files on disk.)
- Pre-existing unstaged Android safe-area edits **completely preserved untouched**: `MainActivity.java`, `values/styles.xml`, `values-night/styles.xml`, `android/gradle.properties`, `capacitor.config.ts`, `src/components/MobileNav.tsx`, `src/components/WelcomeOnboardingScreen.tsx`, `src/platform/androidShell.ts`.

---

## 2. Defect-by-Defect Resolution Record

### `DEF-010` — Windows SQLite File-Handle Leak on Corrupt DB Open
- **Root cause:** `ElectronSqliteDriver` constructor called `db.pragma(...)` without closing `db` when initialization threw on a corrupt file, leaking an OS file descriptor (`EBUSY` on Windows). `close()` also lacked idempotency.
- **Files changed:** [electronSqliteDriver.ts](file:///d:/murai/electron/db/electronSqliteDriver.ts)
- **Fix:** Wrapped PRAGMA execution in `try { ... } catch (err) { try { db.close(); } catch {} throw err; }`, preserving the original SQLite error without masking it. Added `private closed = false` guard in `close()` for idempotent double-close safety.
- **Tests added:** `tests/unit/phase8a-stabilization.test.ts` (corrupt DB throws `/not a database/i` AND `fs.unlinkSync()` succeeds immediately with zero `EBUSY`; double-close no-ops safely).
- **Actual result:** `PASS` (`6/6` in `phase8a-stabilization.test.ts`).
- **Remaining risk:** None for handle leak; SQLite corruption recovery itself requires user restore (no destructive auto-reset).
- **Status:** **RESOLVED (Fixed & Tested)**

### `DEF-008` — Missing Windows Startup DB Error Recovery
- **Root cause:** `electron/main.ts` invoked `new DatabaseManager(...)` inside `app.whenReady()` with no `try/catch`, leaving corrupted/unopenable Windows DBs to crash silently with no error UI.
- **Files changed:** [startupGuard.ts](file:///d:/murai/electron/startup/startupGuard.ts) (new), [main.ts](file:///d:/murai/electron/main.ts)
- **Fix:** Added `tryInitializeDatabase()`, `sanitizeDiagnosticMessage()` (strips absolute file paths before displaying), `escapeHtml()`, and `buildStartupErrorHtml()` (self-contained offline HTML error screen with strict CSP `default-src 'none'`). `main.ts` opens a dedicated error `BrowserWindow` on failure without deleting, resetting, or overwriting any user database files.
- **Tests added:** `tests/unit/phase8a-stabilization.test.ts` (non-destructive failure capture, path redaction, HTML escaping, CSP check).
- **Actual result:** `PASS` (unit tests). Live visual launch against a real corrupt `%APPDATA%` DB not tested (would touch user state / requires manual packaged QA).
- **Remaining risk:** Low — Windows GUI error window still merits one manual smoke check during Phase 8B / Gate 5.
- **Status:** **RESOLVED (Code & Unit Tests Passed; Live GUI Check Pending)**

### `DEF-016` — Missing Electron Single-Instance Lock
- **Root cause:** `electron/main.ts` did not call `app.requestSingleInstanceLock()`, allowing two concurrent Windows launches against the same SQLite database.
- **Files changed:** [startupGuard.ts](file:///d:/murai/electron/startup/startupGuard.ts), [main.ts](file:///d:/murai/electron/main.ts)
- **Fix:** Acquired `app.requestSingleInstanceLock()` before `app.whenReady()` opens SQLite or creates windows. Secondary launches exit cleanly via `app.quit()`. Primary instance handles `second-instance` via `focusExistingWindow(mainWindow)` (restores minimized window, shows, focuses). Lock releases automatically on process exit; `before-quit` closes DBs. No deep-link protocol handler is currently registered.
- **Tests added:** `tests/unit/phase8a-stabilization.test.ts` (`focusExistingWindow` minimized restore/show/focus + null safety).
- **Actual result:** `PASS` (unit tests).
- **Remaining risk:** Multi-launch packaged exe verification remains part of Gate 5.
- **Status:** **RESOLVED (Code & Unit Tests Passed; Packaged Multi-Launch Check Pending)**

### `DEF-012` — Windows / Android Version Mismatch
- **Root cause:** `package.json` declared `"version": "0.1.0"` while `android/app/build.gradle` declared `versionName "1.0"`.
- **Files changed:** [build.gradle](file:///d:/murai/android/app/build.gradle#L10-L11)
- **Fix:** Aligned Android `versionName` to **`"0.1.0"`** (`versionCode` kept at `1`).
- **Versioning Strategy:** `package.json` `"version"` is the single authoritative SemVer source of truth (`MAJOR.MINOR.PATCH`). Android `versionName` must match `package.json` `"version"`; Android `versionCode` is a monotonically increasing integer incremented on every distributable Android build. Note: `package.json` `"name": "muraiko"` is retained strictly as an internal package identifier to preserve compatibility; user-facing `productName` and `appId` are `MURAIKAL` and `com.muraikal.app`.
- **Tests added:** `tests/unit/phase8a-stabilization.test.ts` (asserts `build.gradle` `versionName === package.json version`, `productName === 'MURAIKAL'`, `appId === 'com.muraikal.app'`).
- **Actual result:** `PASS`.
- **Remaining risk:** None.
- **Status:** **RESOLVED**

### `DEF-014` — Staged Machine-Local `android/.idea/*` Files
- **Root cause:** Root `.gitignore` did not exclude `android/.idea/`, so Android Studio metadata (`deploymentTargetSelector.xml`, `deviceManager.xml`, `misc.xml`, etc.) was staged.
- **Files changed:** [.gitignore](file:///d:/murai/.gitignore)
- **Fix:** Added `android/.idea/` to root `.gitignore` and ran `git reset HEAD -- android/.idea/` to unstage them **without deleting any files from disk**.
- **Actual result:** Verified via `git status -s -- android/.idea/` (empty — ignored cleanly).
- **Remaining risk:** None.
- **Status:** **RESOLVED**

### `DEF-013` — Inaccurate `PHASE_7B_ANDROID_EMULATOR_VALIDATION_REPORT.md`
- **Root cause:** Uncommitted report inaccurately claimed no JS back-button interceptor existed in `src` (contradicting `src/App.tsx:52-66` + `src/platform/androidShell.ts:57-62`) and prematurely stated no blocking issues remained.
- **Files changed:** [PHASE_7B_ANDROID_EMULATOR_VALIDATION_REPORT.md](file:///d:/murai/docs/PHASE_7B_ANDROID_EMULATOR_VALIDATION_REPORT.md)
- **Fix:** Documented the actual `backButton` handler logic (close modal → return to `today` → exit app), clearly separated emulator observations from physical-device validation (`NOT TESTED`), and removed the overstated production-readiness claim.
- **Remaining risk:** Physical-device back-button behavior across modals and sub-routes still needs live testing (`DEF-009`).
- **Status:** **RESOLVED (Documentation Corrected; Device Re-test Pending)**

### `DEF-018` — Generated Android `config.xml` Wildcard `<access origin="*" />`
- **Root cause:** `android/.gitignore` ignores `app/src/main/res/xml/config.xml`. Every `npx cap sync android` regenerates that legacy Cordova stub with `<access origin="*" />`.
- **Files changed:** [harden-android-config.cjs](file:///d:/murai/scripts/harden-android-config.cjs) (new), [package.json](file:///d:/murai/package.json) (`cap:sync`), [android-build.yml](file:///d:/murai/.github/workflows/android-build.yml)
- **Fix:** Added reproducible post-sync script `scripts/harden-android-config.cjs` that rewrites `<access origin="*" />` → `<access origin="https://localhost" />` and verifies `AndroidManifest.xml` keeps `android.permission.INTERNET` removed (`tools:node="remove"`). Wired into both `npm run cap:sync` and CI workflow right after `npx cap sync android`.
- **Tests added:** `tests/unit/platform-boundary.test.ts` (asserts `config.xml` contains `<access origin="https://localhost" />` and rejects wildcard `<access origin="*"`).
- **Actual result:** Ran `npx cap sync android && node scripts/harden-android-config.cjs`; inspected generated `android/app/src/main/res/xml/config.xml` and confirmed `<access origin="https://localhost" />`. `platform-boundary.test.ts` `6/6` passed.
- **Remaining risk:** Developers running bare `npx cap sync android` manually must also run `node scripts/harden-android-config.cjs` (or use `npm run cap:sync`). CI & unit test catch omissions automatically.
- **Status:** **RESOLVED**

### `DEF-023` — Privacy Policy §8 Biometric Permission Transparency
- **Root cause:** `@capacitor-community/sqlite@8.0.1` declares `implementation "androidx.biometric:biometric:1.1.0"` in `android/build.gradle:68`, which transitively merges normal/install-time permissions `USE_BIOMETRIC` and `USE_FINGERPRINT` into the final APK manifest. Privacy Policy §8 previously omitted these two permissions.
- **Decision:** Did **not** strip those permissions with `tools:node="remove"` to avoid risking unexpected breakage inside `@capacitor-community/sqlite` internal classes. Instead updated Privacy Policy §8 accurately in both **English and Tamil**.
- **Files changed:** [PrivacyPolicyView.tsx](file:///d:/murai/src/components/PrivacyPolicyView.tsx)
- **Tests added:** `tests/unit/onboarding-privacy.test.tsx` (verifies `USE_BIOMETRIC` & `USE_FINGERPRINT` appear in both EN and TA Privacy Policy renderings; `8/8` passed).
- **Policy version note:** `PRIVACY_POLICY_VERSION` remains `1.0` because this clarifies pre-existing transitive manifest metadata without introducing any new data collection.
- **Status:** **RESOLVED**

### `DEF-025` — Privacy Policy §15 Support Contact Placeholder
- **Action:** Per instructions, did **NOT** fabricate a legal entity, mailing address, or support email. Placeholder remains clearly marked in both EN and TA §15.
- **Status:** **OPEN (Release Blocker — Awaiting Real Publisher Contact Info)**

---

## 3. Regression Suite Results (`task-1344`, all exit `0`)

| Command | Exit | Result |
| --- | ---: | --- |
| `npm run typecheck` | `0` | Clean |
| `npm run build` | `0` | `2120` modules (`10.07s`); Electron TS clean (chunk size warning `710.73 kB` / `194.52 kB` gzip) |
| `npx cap sync android` | `0` | `5` Android plugins synced (`0.329s`) |
| `node scripts/harden-android-config.cjs` | `0` | Updated `config.xml` to `<access origin="https://localhost" />`; verified `INTERNET` removed |
| `npm test` | `0` | **`12` test files, `67/67` tests passed** (`+8` new tests vs `59` baseline) |
| `npm run electron:smoke` | `0` | `electron: 36.9.5`, `node: 22.19.0`, `modules: 135`, `sqlite: 3.54.1`, `schemaVersion: 2`, `userName: Alex`, `dayPlan: 5/9 = 56%` |

---

## 4. Database Safety & Android Config Findings

- **Zero schema changes** — `001_initial.ts` and `002_task_category.ts` untouched; schema remains `v2`.
- **Zero user data touched** — all corrupt-DB and startup tests used disposable `os.tmpdir()` directories.
- **SQLite encryption status unchanged** — still `'no-encryption'` at rest (`DEF-022`, disclosed in Policy §13).
- **Android intermediate APK note unchanged** — local `intermediates/apk/debug/app-debug.apk` was built earlier as `x86_64`-only (`DEF-011`).

---

## 5. Remaining Release Blockers (Unresolved by Design in Phase 8A)

1. `DEF-009` (Critical): Physical Android device validation (`adb` empty).
2. `DEF-011` (Critical): Universal ARM64 (`arm64-v8a`) release APK/AAB compilation & inspection.
3. `DEF-017` (Critical): Production code signing (Android upload keystore + Windows Authenticode).
4. `DEF-019`–`DEF-021` (Critical dev / High runtime): `npm audit` dependency upgrades (`vitest`, `jsdom`, `electron`, `zod`).
5. `DEF-001`, `DEF-002`, `DEF-005`, `DEF-006`, `DEF-026` (High): Incomplete Journal/Balance CRUD, disabled Search/Settings, missing Backup & Restore.
6. `DEF-015` (High): Windows packaged NSIS installer QA on clean account.
7. `DEF-025` (Medium): Official support contact info / legal entity for Privacy Policy §15.
8. `DEF-003`, `DEF-004`, `DEF-007`, `DEF-022`, `DEF-024`: Focus Timer, Notifications, Presets, SQLCipher evaluation, `file_paths.xml` tightening.

*Overall release status remains **`NOT READY`**. Stopped cleanly without committing, pushing, merging, or starting Phase 8B.*
