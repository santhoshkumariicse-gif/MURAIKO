# Strict Offline Requirements & Verification Plan — MURAIKO

> **Override Notice:** These requirements **override** any conflicting assumptions in earlier Phase 0 documents. MURAIKO must operate completely offline on **both Windows (standalone installer) and Android (standalone APK)**.

## 1. Non-Negotiable Offline Rules

| Requirement | Implementation Mandate |
|---|---|
| **No cloud database / remote API** | All CRUD, search, analytics, and `Week in review` insights run 100% against local SQLite. |
| **No account / authentication** | Zero login, signup, OAuth, or cloud sync gates. Local profile name/initials only. |
| **No CDN / internet fonts / external images** | Bundle `@fontsource/inter` (local WOFF2), Lucide icons, and local airplane hero illustration directly inside the build bundle. |
| **No analytics / telemetry / remote AI** | Zero tracking SDKs, crash reporters, remote config, or LLM API calls. |
| **No unnecessary network permissions** | Android: remove default `android.permission.INTERNET` and `ACCESS_NETWORK_STATE` from `AndroidManifest.xml` (verify in built APK with `aapt`/`apkanalyzer`). Windows Electron: strict CSP `connect-src 'none'`, block external navigation & `window.open`. |
| **No Google Play Services (Android)** | Use native Android `NotificationManager` / `AlarmManager` via local notifications plugin; zero Firebase/FCM dependency. |
| **No embedded web server required** | Windows loads bundled local files inside Electron (`file://` or custom local protocol); Android loads bundled `dist/` inside Capacitor WebView (`capacitor://localhost` in-process, zero network socket). |
| **Data survives restarts, reboots & upgrades** | Windows: `%APPDATA%\MURAIKO\` (userData dir). Android: app-private internal SQLite path. Versioned idempotent SQL migrations run transactionally on startup. |

---

## 2. Newly Required Features Added to Scope

In addition to the LifePilot 2027 reference screens (`Today`, `Insights`, plus `Calendar`, `Tasks`, `More`, `Journal`, `Monthly balance`), the offline checklist requires:

1. **Offline Focus Timer** (e.g., Pomodoro / custom focus session linked to a task or `Move`/focus block, persists running end-timestamp across close/reopen so timer state survives restart without network, fires local notification on completion).
2. **Offline Local Notifications**:
   - **Windows:** Electron native `Notification` API for focus timer completion, scheduled event reminders, and daily review nudge.
   - **Android:** Local notifications (`AlarmManager` + `NotificationChannel`, optional `SCHEDULE_EXACT_ALARM` / `POST_NOTIFICATIONS` runtime prompt on Android 13+) — **zero Google Play Services / FCM**.
3. **Offline Local Backup & Restore**:
   - Export versioned backup bundle (JSON manifest with `schema_version`, checksum, and all tables — plus optional raw `.sqlite` copy on Windows) via native save dialog (Windows) or Android Storage Access Framework / share-to-files.
   - Import/restore validates schema version + integrity checksum before executing a single atomic SQLite replacement transaction (automatically takes a safety snapshot before overwriting!).
   - Documented manual backup/restore instructions in `docs/DATABASE_BACKUP_GUIDE.md` (to be produced in the packaging phase).

---

## 3. Dual-Platform Build Environment Audit (Verified 2026-12-30)

| Requirement | Platform | Current Status | Notes |
|---|---|---|---|
| Node.js `v22.24.0` + `npm 10.9.9` | Both | **Ready** | Volta-managed |
| Git `2.56.1` | Both | **Ready** | Available |
| Visual Studio C++ Build Tools (`vswhere.exe`) | Windows | **Missing** | High risk if `better-sqlite3` lacks prebuilt binary for pinned Electron ABI |
| JDK 17 / 21 (`java`, `javac`, `JAVA_HOME`) | Android | **Missing** | **Required** to compile Android APK |
| Android SDK (`ANDROID_HOME`, `sdkmanager`, `adb`) | Android | **Missing** | **Required** to compile & install APK |
| Gradle | Android | **Missing** | Wrapper downloads only with internet during build setup (needs SDK + JDK first) |
| Android physical device / emulator | Android | **Not detected** | Required to execute actual Android offline verification |
| Rust / Cargo (Tauri alternative) | Alt | Missing | Not required if using Electron + Capacitor |
| Flutter / Dart (alternative) | Alt | Missing | Not required if using Electron + Capacitor |

> **Honest blocker statement:** Standalone **Windows installer** can be built once `better-sqlite3` ABI compatibility is confirmed (or VS Build Tools installed). Standalone **Android APK** cannot be compiled or tested on this machine until **JDK 17/21**, **Android SDK (command-line tools / build-tools / platform)**, and an **Android device or emulator** are available.

---

## 4. Twelve-Point Offline Verification Matrix

*Status: **NOT TESTED** (Phase 0 — no application built yet). Complete offline functionality must NOT be claimed until every applicable row passes on actual Windows and Android environments.*

| # | Verification Scenario | Windows Status | Android Status | Evidence Required |
|---|---|---|---|---|
| 1 | Fresh installation without network access (after obtaining installer/APK) | NOT TESTED | NOT TESTED | Installer/APK offline install screenshot/log |
| 2 | First app launch in airplane mode / disconnected | NOT TESTED | NOT TESTED | Cold launch + seeded UI render w/ zero errors |
| 3 | Create, edit, and delete tasks offline | NOT TESTED | NOT TESTED | DB row assertions + UI reload |
| 4 | Habit tracking offline (incl. linked `Move` auto-check) | NOT TESTED | NOT TESTED | State + `Day plan` ring check |
| 5 | Planner & calendar offline (events, free-time slots) | NOT TESTED | NOT TESTED | Event CRUD + date strip switch |
| 6 | Focus timer offline (countdown + persist across close) | NOT TESTED | NOT TESTED | Start → close → reopen → complete |
| 7 | Notifications offline (event / timer / habit reminders) | NOT TESTED | NOT TESTED | OS notification receipt in airplane mode |
| 8 | Close and reopen application offline | NOT TESTED | NOT TESTED | Full data persistence check |
| 9 | Database persistence after full device restart/reboot | NOT TESTED | NOT TESTED | Post-reboot launch verification |
| 10 | Backup and restore without internet | NOT TESTED | NOT TESTED | Export → clear → import → hash/row match |
| 11 | Application update without data loss (vN → vN+1 migration) | NOT TESTED | NOT TESTED | Upgrade install preserves prior records |
| 12 | Zero hidden network requests / permissions | NOT TESTED | NOT TESTED | Electron `webRequest` audit + AndroidManifest/APK permission dump (`no INTERNET`) + packet/DevTools check |

---

## 5. Planned Final Deliverables (End of Project)

1. Standalone **Android APK** (`muraiko-<version>.apk`, sideloadable, verified permission list)
2. Standalone **Windows Installer** (`MURAIKO-Setup-<version>.exe`, NSIS)
3. Complete **source code** (shared React/TS app + Electron + Capacitor Android projects)
4. **Installation instructions** (`docs/INSTALLATION_GUIDE.md` — Windows + Android sideloading)
5. **Offline verification report** (`docs/OFFLINE_VERIFICATION_REPORT.md` — actual device/OS test results only)
6. **Database backup & restore guide** (`docs/DATABASE_BACKUP_GUIDE.md`)
