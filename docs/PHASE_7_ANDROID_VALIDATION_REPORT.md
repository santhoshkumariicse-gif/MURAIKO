# MURAIKAL — Phase 7 Android APK Build & Physical Device Validation Report

> **Overall Phase 7 Status:** **`PARTIALLY VERIFIED`**
>
> Phase 7 **cannot** be marked `COMPLETE` yet because (1) GitHub Actions run `52944378917` failed before building `app-debug.apk` (root cause diagnosed and fixed locally in `.github/workflows/android-build.yml`, pending approval to commit and push), (2) no local JDK / Android SDK / `adb` tooling is installed on this Windows workstation, and (3) no physical Android device is connected for runtime validation.

---

## 1. Executive Summary

| Area | Status | Notes |
| --- | --- | --- |
| Phase 7A — Repo & CI inspection | `PARTIALLY VERIFIED` | Inspected `feature/android-foundation` (`82cc176`) and GitHub Actions run `52944378917` (`failure` at Step #9). Root cause fixed locally; CI rerun awaiting commit/push approval. |
| Phase 7B — APK build & metadata verification | `BLOCKED` | `ARTIFACT_COUNT=0` on run `52944378917`; no local JDK/Android SDK to compile locally. |
| Phase 7C — Physical Android device install | `NOT TESTED` | No physical device connected; `adb` not installed on host. |
| Phase 7D — Native Android SQLite runtime | `NOT TESTED` | Unit/service/real-SQLite Node tests `PASS`; on-device `@capacitor-community/sqlite` runtime not yet executed. |
| Phase 7E — Onboarding & Privacy Policy | `PARTIALLY VERIFIED` | Automated tests and 390px Chromium QA `PASS`; physical-device checks `NOT TESTED`. |
| Phase 7F — Strict Offline / Airplane Mode | `PARTIALLY VERIFIED` | Static manifest/config/asset offline checks `PASS`; physical Airplane Mode test `NOT TESTED`. |
| Phase 7G — Android UI & interactions | `PARTIALLY VERIFIED` | `390×844` Chromium EN/TA checks `PASS`; physical rotation, keyboard resize, back nav, resume `NOT TESTED`. |
| Phase 7H — Windows & CI-simulated regression | `PASS` | Executed under `TZ=UTC`: `typecheck`, `build`, `vitest` (11/11 files, 59/59 tests), `electron:smoke`, and `cap sync android` all exited `0`. |
| Phase 7I — Security & data protection review | `PASS` (with disclosures) | Reviewed manifest, `network_security_config.xml`, `config.xml`, `file_paths.xml`, SQLite encryption mode, and `npm audit` baseline. |

---

## 2. Git Branch and Commit

| Item | Value |
| --- | --- |
| Repository | `d:\murai` (`https://github.com/santhoshkumariicse-gif/MURAIKO`) |
| Active branch | `feature/android-foundation` |
| HEAD commit | `82cc17604f41b0769e23b2f113ad10b76a47d615` (`82cc176`) |
| `main` branch | `f80ee355c5119178772a4dac5bea2f84e5c05612` (`f80ee35`, untouched) |
| Local uncommitted edits | `M .github/workflows/android-build.yml` (step reorder fix only) + `?? docs/PHASE_7_ANDROID_VALIDATION_REPORT.md` |
| Recovery branches preserved | `backup/pre-phase4-branding-cleanup`, `backup/pre-phase5b-android-sqlite`, `backup/pre-muraikal-rebrand`, `backup/pre-phase5d-audit`, `backup/pre-phase6-qa` |
| Git approval gate | No commit, push, merge, release, or repo setting change has been performed. |

---

## 3. GitHub Actions Run Result

| Field | Value |
| --- | --- |
| Workflow file | [android-build.yml](file:///d:/murai/.github/workflows/android-build.yml) |
| Run ID | `52944378917` |
| URL | `https://github.com/santhoshkumariicse-gif/MURAIKO/actions/runs/52944378917` |
| Commit tested | `82cc17604f41b0769e23b2f113ad10b76a47d615` |
| Timestamp | `2026-12-31T10:01:47Z` → `2026-12-31T10:02:33Z` |
| Conclusion | **`FAIL`** (`failure`) |
| Artifacts uploaded | `0` (`ARTIFACT_COUNT=0`) |

### Step Breakdown (Run `52944378917`)

- Steps #1–#8 (`Checkout`, `Setup Node.js 22`, `Setup JDK 21`, `Setup Android SDK (Platform 36)`, `Install dependencies`, `Typecheck`, `Production build`) — **`PASS`** (`success`)
- Step #9 (`Automated unit & SQLite integration tests` / `npm test`) — **`FAIL`** (`failure`)
- Steps #10–#13 (`Sync Capacitor Android project`, `Build Android Debug APK`, `Verify APK exists and inspect package metadata`, `Upload Debug APK artifact`) — **`NOT TESTED`** (`skipped`)

### Root Cause

Raw GitHub Actions log download requires authentication, which was not bypassed. Independent inspection of `android/.gitignore` and all `readFileSync`/`existsSync` usages under `tests/` proved the exact failure mechanism:

- [android/.gitignore](file:///d:/murai/android/.gitignore#L99-L101) ignores generated Capacitor artifacts:
  - `app/src/main/assets/capacitor.config.json`
  - `app/src/main/assets/capacitor.plugins.json`
  - `app/src/main/res/xml/config.xml`
- [platform-boundary.test.ts](file:///d:/murai/tests/unit/platform-boundary.test.ts#L74-L78) calls `fs.readFileSync(path.join(ROOT, 'android/app/src/main/assets/capacitor.config.json'), 'utf8')`.
- In a clean CI checkout, that file does **not** exist until `npx cap sync android` runs. Because `npm test` (Step #9) ran *before* `npx cap sync android` (Step #10), `platform-boundary.test.ts` failed with `ENOENT`.
- Audited all test files under `tests/`; this is the only test reading a gitignored generated file.

### Workflow Check Against Requirements

- Node.js `22`: Present (`actions/setup-node@v4`, `cache: 'npm'`)
- JDK `21`: Present (`actions/setup-java@v4`, `temurin`)
- Android SDK `36` + Build Tools `36.0.0`: Present (`android-actions/setup-android@v3`)
- `npm ci`, `npm run typecheck`, `npm run build`, `npx cap sync android`, `npm test`, `./gradlew assembleDebug --no-daemon`, `aapt2 dump badging`, `actions/upload-artifact@v4`: All present.
- Optional future improvement: add `sha256sum "$APK"` in the `Verify APK` step so checksums are also printed in CI logs.

---

## 4. APK Metadata

**Status: `BLOCKED`** (no APK artifact exists from run `52944378917`, and local Android tooling is missing).

### Static Source Configuration (NOT verified against a compiled APK)

- `applicationId` / `namespace`: `com.muraikal.app` ([build.gradle](file:///d:/murai/android/app/build.gradle#L4-L7))
- `app_name` / `title_activity_main`: `MURAIKAL` ([strings.xml](file:///d:/murai/android/app/src/main/res/values/strings.xml#L3-L4))
- `minSdkVersion`: `24` ([variables.gradle](file:///d:/murai/android/variables.gradle#L2))
- `compileSdkVersion` / `targetSdkVersion`: `36` ([variables.gradle](file:///d:/murai/android/variables.gradle#L3-L4))
- `versionCode`: `1` ([build.gradle](file:///d:/murai/android/app/build.gradle#L10))
- `versionName`: `"1.0"` ([build.gradle](file:///d:/murai/android/app/build.gradle#L11))
- Runtime `aapt2` metadata, embedded assets, and plugin inclusion: **`NOT TESTED`** until CI builds `app-debug.apk`.

---

## 5. APK Size and SHA-256

**Status: `BLOCKED`**

- Artifact `muraikal-android-debug-apk`: Not generated (`ARTIFACT_COUNT=0`).
- File size: Not available.
- SHA-256 checksum: Not available.
- Signing status: Not verified (standard debug keystore expected from `assembleDebug`).

No values are fabricated or estimated.

---

## 6. Physical Device Specifications

**Status: `NOT TESTED`**

### Host Build Environment (Observed)

| Tool | Status |
| --- | --- |
| Node.js | `v22.24.0` |
| `gh` CLI | `MISSING` |
| `java` / `javac` | `MISSING` |
| `gradle` | `MISSING` |
| `adb` | `MISSING` |
| `sdkmanager` | `MISSING` |
| `aapt2` | `MISSING` |

No physical Android phone was connected or detectable from this workstation.

---

## 7. Installation Results

**Status: `NOT TESTED`** — Blocked by missing APK artifact and lack of connected physical device / `adb`.

---

## 8. Native SQLite Test Results

- Shared schema, migrations (`001`, `002`), async services, transaction rollback, foreign keys, and mock/real Node SQLite integration tests: **`PASS`** (`npm test`, 11/11 files, 59/59 tests under `TZ=UTC`; `electron:smoke` SQLite `3.54.1`).
- On-device native `@capacitor-community/sqlite` (`8.0.1`) plugin initialization, WAL/PRAGMA execution, locking behavior, and Android Logcat check: **`NOT TESTED`**.

---

## 9. Personal and Demo Workspace Isolation

- Unit tests, Windows Electron SQLite smoke test, and prior desktop/mobile QA: **`PASS`** (separate `muraiko-personal` / `muraiko-demo` databases; Personal starts empty; Demo uses Alex).
- Physical Android workspace creation, repeated switching, and isolation check: **`NOT TESTED`**.

---

## 10. Restart Persistence

- Windows / Node real SQLite close/reopen persistence: **`PASS`**.
- Android force-stop, OS task kill, and cold relaunch persistence: **`NOT TESTED`**.

---

## 11. Onboarding and Privacy Policy Results

- First-launch welcome screen, optional display name, whitespace trimming, Skip, Settings edit, English & Tamil Privacy Policy (15 sections), acknowledgement persistence, and version check: **`PASS`** in automated tests (`tests/unit/onboarding-privacy.test.tsx`) and prior desktop / `390×844` Chromium QA.
- Physical Android device onboarding & Privacy Policy verification: **`NOT TESTED`**.

---

## 12. Airplane Mode Results

- Static offline enforcement: **`PASS`**
  - [AndroidManifest.xml](file:///d:/murai/android/app/src/main/AndroidManifest.xml#L6) removes `android.permission.INTERNET` via `tools:node="remove"`.
  - `android:allowBackup="false"`, `android:fullBackupContent="false"`, `android:usesCleartextTraffic="false"`.
  - [network_security_config.xml](file:///d:/murai/android/app/src/main/res/xml/network_security_config.xml) sets `cleartextTrafficPermitted="false"`.
  - `capacitor.config.json` (verified by `platform-boundary.test.ts`): `webDir: 'dist'`, no `server.url`, `cleartext: false`, `androidScheme: 'https'`, `allowMixedContent: false`.
  - Prior `390×844` Chromium QA reported `blocked: 0` external requests.
- Physical Android Airplane Mode launch, CRUD, navigation, and restart test: **`NOT TESTED`**.

---

## 13. Android UI Test Results

- `390×844` Chromium viewport (English & Tamil, dark theme, welcome, Privacy Policy, Today, Settings): **`PASS`** (prior Phase 6 captures referenced in Section 19).
- Physical Android tests (portrait/landscape rotation, hardware/software back navigation, soft keyboard `adjustResize` and input focus, touch targets, dialog scrolling, Tamil font shaping on Android WebView, light theme on device, `360px`/larger screens, status/nav bars, background/resume, rapid navigation): **`NOT TESTED`**.

---

## 14. Security Findings

1. **Unencrypted SQLite at rest (Disclosure — Accepted architectural state, not hidden):**
   - On Android, [capacitorSqliteDriver.ts](file:///d:/murai/src/platform/capacitorSqliteDriver.ts#L53-L59) creates connections with `'no-encryption'`. SQLCipher encryption is **not** enabled.
   - On Windows, `better-sqlite3` stores `muraiko-personal.db` and `muraiko-demo.db` unencrypted in app-data.
   - Data-at-rest protection relies on the host OS screen lock and disk/file-based encryption. Do not claim encrypted SQLite storage.
2. **`android/app/src/main/res/xml/config.xml` is gitignored and regenerated on sync:**
   - [android/.gitignore](file:///d:/murai/android/.gitignore#L101) ignores `app/src/main/res/xml/config.xml`.
   - After `npx cap sync android`, the generated [config.xml](file:///d:/murai/android/app/src/main/res/xml/config.xml#L3) contains `<access origin="*" />` (legacy Cordova stub).
   - Earlier Phase 6 manual edits to this file were **not** committed and are overwritten by `npx cap sync android` in CI.
   - Runtime risk is mitigated on Capacitor Android by `INTERNET` removal in `AndroidManifest.xml`, `cleartextTrafficPermitted="false"`, `allowMixedContent: false`, and absence of `server.url`, **but** the actual merged manifest inside the built APK still must be verified once CI produces `app-debug.apk`.
3. **`android/app/src/main/res/xml/file_paths.xml` default Capacitor template:**
   - [file_paths.xml](file:///d:/murai/android/app/src/main/res/xml/file_paths.xml) exposes `<external-path>` and `<cache-path>` templates. `FileProvider` in `AndroidManifest.xml` has `android:exported="false"` and no sharing feature currently invokes it. Minor future hardening candidate if file export/sharing is added.
4. **Dependency audit (`npm audit` baseline from Phase 5D):**
   - `8` advisories recorded previously (`1` moderate, `5` high, `2` critical): dev/test tooling (`vitest`, `tinypool`, `@vitest/mocker`, `jsdom`, `parse5`, `extract-zip`) and offline low-exposure `electron` / `zod`. No blind upgrades performed.
5. **Signing & Identity disclosures:**
   - Windows installer (`dist\MURAIKAL Setup 0.1.0.exe`, `217,277,753` bytes, verified in Phase 5D) and upcoming Android debug APK are **unsigned** for store/production distribution.
   - `MURAIKAL` name and `com.muraikal.app` ID are provisional working identifiers, **not** trademark-cleared.
   - Privacy Policy contact information uses a placeholder; no legal compliance certification is claimed.

---

## 15. Defects Discovered

| ID | Severity | Description | Status |
| --- | --- | --- | --- |
| P7-01 | High | CI workflow ran `npm test` (Step #9) before `npx cap sync android` (Step #10), while `tests/unit/platform-boundary.test.ts` reads gitignored `android/app/src/main/assets/capacitor.config.json`. Caused run `52944378917` to fail and skip APK compilation. | Fixed locally; CI rerun awaiting approval to commit & push. |
| P7-02 | Low | `android/app/src/main/res/xml/config.xml` is gitignored and regenerated with `<access origin="*" />` by `npx cap sync android`. | Documented (mitigated by `INTERNET` removal and network security config; re-verify in merged APK manifest). |

---

## 16. Fixes Applied

- Updated [android-build.yml](file:///d:/murai/.github/workflows/android-build.yml#L61-L65) to run `Sync Capacitor Android project` (`npx cap sync android`) **before** `Automated unit & SQLite integration tests` (`npm test`):

```diff
-      - name: Automated unit & SQLite integration tests
-        run: npm test
-
       - name: Sync Capacitor Android project
         run: npx cap sync android
 
+      - name: Automated unit & SQLite integration tests
+        run: npm test
```

No tests were skipped, weakened, or removed.

---

## 17. Regression Test Results

Executed locally under `TZ=UTC` (matching `ubuntu-latest` CI timezone) — all exited **`0`**:

| Command | Result | Details |
| --- | --- | --- |
| `npm run typecheck` | `PASS` | Clean |
| `npm run build` | `PASS` | `2120` modules, `15.75s`, `dist/assets/index-JNThClUv.js` `709.68 kB` (`194.22 kB` gzip); Electron TS clean (non-blocking chunk-size warning) |
| `npm test` | `PASS` | `11` test files, `59/59` tests (`17.57s`) |
| `npm run electron:smoke` | `PASS` | Electron `36.9.5`, Node `22.19.0`, modules `135`, SQLite `3.54.1`, `schemaVersion: 2`, `userName: Alex`, `dayPlan: 5/9 = 56%` |
| `npx cap sync android` | `PASS` | `0.326s`, 5 Android plugins synced |

---

## 18. Remaining Blockers

1. **Git commit & push approval:** Approve committing and pushing the single workflow reorder fix in `.github/workflows/android-build.yml` on `feature/android-foundation` so GitHub Actions reruns and produces `muraikal-android-debug-apk`.
2. **APK artifact verification (Phase 7B):** Once CI completes, download `app-debug.apk`, inspect actual `aapt2` metadata (`com.muraikal.app`, `MURAIKAL`, minSdk `24`, targetSdk `36`, permissions), verify signing status, record exact size and SHA-256 checksum, and confirm merged manifest blocks `INTERNET`.
3. **Physical Android device validation (Phases 7C–7G):** Install `app-debug.apk` on a real Android phone and execute [ANDROID_DEVICE_TEST_CHECKLIST.md](file:///d:/murai/docs/ANDROID_DEVICE_TEST_CHECKLIST.md), covering native SQLite persistence, workspace isolation, force-stop/relaunch, onboarding, Privacy Policy, Airplane Mode, rotation, keyboard resize, back navigation, and Tamil rendering.

---

## 19. Screenshots and Log References

### CI Reference
- GitHub Actions Run `52944378917`: `https://github.com/santhoshkumariicse-gif/MURAIKO/actions/runs/52944378917`

### Manual Device Checklist
- [ANDROID_DEVICE_TEST_CHECKLIST.md](file:///d:/murai/docs/ANDROID_DEVICE_TEST_CHECKLIST.md)

### Prior Mobile QA Screenshots (`390×844` Chromium — NOT physical Android)
- [01_mobile_welcome_en_dark.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/phase6-mobile-qa/01_mobile_welcome_en_dark.png)
- [02_mobile_policy_en_dark.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/phase6-mobile-qa/02_mobile_policy_en_dark.png)
- [03_mobile_welcome_ta_dark.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/phase6-mobile-qa/03_mobile_welcome_ta_dark.png)
- [04_mobile_policy_ta_dark.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/phase6-mobile-qa/04_mobile_policy_ta_dark.png)
- [05_mobile_today_santhosh.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/phase6-mobile-qa/05_mobile_today_santhosh.png)
- [06_mobile_settings_profile.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/phase6-mobile-qa/06_mobile_settings_profile.png)

### Prior Desktop Onboarding & Privacy Screenshots
- [01_welcome_dark_en.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/onboarding-privacy-screenshots/01_welcome_dark_en.png)
- [02_privacy_policy_en.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/onboarding-privacy-screenshots/02_privacy_policy_en.png)
- [03_welcome_dark_ta.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/onboarding-privacy-screenshots/03_welcome_dark_ta.png)
- [04_welcome_light_en.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/onboarding-privacy-screenshots/04_welcome_light_en.png)
- [05_today_personalized_santhosh.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/onboarding-privacy-screenshots/05_today_personalized_santhosh.png)
- [06_settings_profile_and_privacy.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/onboarding-privacy-screenshots/06_settings_profile_and_privacy.png)

### Prior MURAIKAL Branding Screenshots
- [01_muraikal_today_dark.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/muraikal-screenshots/01_muraikal_today_dark.png)
- [02_muraikal_about_dark_en.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/muraikal-screenshots/02_muraikal_about_dark_en.png)
- [03_muraikal_about_dark_ta.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/muraikal-screenshots/03_muraikal_about_dark_ta.png)
- [04_muraikal_about_light_en.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/muraikal-screenshots/04_muraikal_about_light_en.png)
- [05_muraikal_today_light.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/muraikal-screenshots/05_muraikal_today_light.png)
- [06_muraikal_mobile_390.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/muraikal-screenshots/06_muraikal_mobile_390.png)
- [MURAIKAL_icon.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/muraikal-screenshots/MURAIKAL_icon.png)
- [MURAIKAL_Setup_0.1.0_icon.png](file:///C:/Users/SATHAN/.gemini/antigravity/brain/1ccc9945-3956-4a68-9c20-cab7d4d726a5/muraikal-screenshots/MURAIKAL_Setup_0.1.0_icon.png)

### Physical Android Device Screenshots
- **`NOT TESTED`** — No device connected yet.
