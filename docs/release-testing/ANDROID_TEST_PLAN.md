# GATE 4 — Android Compatibility Audit & Test Results

**Product:** MURAIKAL (`com.muraikal.app`)  
**Gate Status:** **`BLOCKED`** (Intermediate `x86_64` debug APK inspected with `aapt2`/`apksigner`; **no physical Android device** connected and **no running emulator** attached during this session.)

> **Critical distinction:** Emulator results documented in prior uncommitted file `docs/PHASE_7B_ANDROID_EMULATOR_VALIDATION_REPORT.md` are **NOT** physical-device validation and are NOT counted as `PASS` here. Furthermore, that report contains an **inaccurate statement** (see `DEF-013` below) and premature production-readiness claims.

---

## Host Environment & Inspected Build Artifact

- Android SDK present locally at `C:\Users\SATHAN\AppData\Local\Android\Sdk` (not on default `PATH`):
  - Platforms: `android-36`, `android-36.1`
  - Build-tools: `35.0.0`, `36.1.0`, `37.0.0`
  - AVD present: `Medium_Phone.avd` (`Medium_Phone_API_37.2.ini`)
  - Android Studio JBR: `C:\Program Files\Android\Android Studio\jbr\bin\java.exe` (present)
  - `adb devices -l`: **Empty** (no device or running emulator attached)
- Local intermediate APK inspected (`read-only`):
  - Path: `D:\murai\android\app\build\intermediates\apk\debug\app-debug.apk`
  - Size: `13,526,428` bytes (`12.90 MiB`)
  - Modified: `2027-01-02 14:01:22`
  - SHA-256: `0FEA6C225855E8EE4B90D3862332EABC24A7CACD3EB7CDE0EAD1C819BEF0BF3E`
  - `package`: `com.muraikal.app`, `versionCode='1'`, `versionName='1.0'`, `compileSdkVersion='36'`, `minSdkVersion=24`, `targetSdkVersion=36`
  - `application-label`: `MURAIKAL`
  - **`application-debuggable`:** `true`
  - **`native-code`:** **`'x86_64'` ONLY** (`lib/x86_64/libsqlcipher.so` — NO `arm64-v8a` or `armeabi-v7a`!) — **see `DEF-011`**
  - Signing: APK Signature Scheme **v2** (`CN=Android Debug`, RSA-2048, debug keystore; v1/v3/v4 `false`).
  - Merged permissions: `android.permission.USE_BIOMETRIC`, `android.permission.USE_FINGERPRINT`, `com.muraikal.app.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` (`INTERNET` **ABSENT**!).
  - CI artifact from run `53244617864` (`muraikal-android-debug-apk`, zip `16,046,910` bytes, `sha256:35ae4acfd7e325526d273ee9041691dd3b22cf9f5439479bec15744d6e555f39`): **NOT downloaded locally** (requires GitHub sign-in).

---

## Android Test Matrix

| Test ID | Description | Preconditions | Execution Steps | Expected Result | Actual Result | Evidence | Status | Defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T-G4-01 | `minSdkVersion=24`, `targetSdkVersion=36`, `applicationId=com.muraikal.app` | Compiled APK | Run `aapt2 dump badging` & `xmltree` | Exact SDK & ID values | `minSdk=24`, `targetSdk=36`, `compileSdk=36`, `com.muraikal.app`, label `MURAIKAL` | `aapt2` output | `PASS` | — |
| T-G4-02 | Universal CPU ABIs for real Android devices (`arm64-v8a`, `armeabi-v7a`) | Compiled APK | Inspect `lib/*` entries in APK zip | Contains `arm64-v8a` | Local intermediate APK contains **`lib/x86_64/libsqlcipher.so` ONLY** — would fail on ARM phones. (CI APK not yet inspected locally.) | `aapt2` + zip listing | `FAIL` | DEF-011 |
| T-G4-03 | Version consistency between Windows & Android | `package.json` + `build.gradle` | Compare version strings | Same semantic version | Windows `0.1.0` vs Android `1.0` (`versionCode 1`) | Static inspection | `FAIL` | DEF-012 |
| T-G4-04 | `AndroidManifest` hardening (`INTERNET` removed, `allowBackup=false`, `usesCleartextTraffic=false`) | Compiled APK | `aapt2 dump permissions` & `xmltree` | No `INTERNET`; backup/cleartext false | Confirmed `INTERNET` absent, `allowBackup=false`, `fullBackupContent=false`, `usesCleartextTraffic=false`, `windowSoftInputMode=0x10` (`adjustResize`) | `aapt2` merged manifest | `PASS` | — |
| T-G4-05 | `Capacitor` config offline flags & safe-area setup | `capacitor.config.json` + `MainActivity.java` + `styles.xml` | Read files | `https` scheme, `cleartext:false`, `allowMixedContent:false`, `webContentsDebuggingEnabled:false`, edge-to-edge enabled | All verified in source; `MainActivity.java` calls `WindowCompat.setDecorFitsSystemWindows(getWindow(), false)`; `styles.xml` sets transparent bars + `shortEdges` cutout | Static inspection | `PASS` | — |
| T-G4-06 | Local notifications Android support | Android project | Inspect `capacitor.plugins.json` | `@capacitor/local-notifications` if implemented | Only 5 plugins (`sqlite`, `app`, `keyboard`, `splash-screen`, `status-bar`). Notifications **NOT IMPLEMENTED**. | Static inspection | `NOT TESTED` | DEF-004 |
| T-G4-07 | Android back-button handling verification | Source & device | Inspect `App.tsx:52-66` + `androidShell.ts:57-62` | Closes modal / returns to `today` before exiting | JS listener IS registered (`onBack`). Contradicts uncommitted `PHASE_7B_ANDROID_EMULATOR_VALIDATION_REPORT.md` which claims "no custom JS interceptors found in src" and that back exits app. Needs live re-verification. | Static inspection | `FAIL` | DEF-013 |
| T-G4-08 | API 24 minimum OS compatibility test | API 24 device/emulator | Install & launch on Android 7.0 (API 24) | Launches & persists SQLite cleanly | Only API 37.2 AVD exists locally; no API 24 tested | Host AVD listing | `NOT TESTED` | DEF-009 |
| T-G4-09 | Physical device: fresh install, upgrade, uninstall, reinstall | Physical Android phone | Install APK, populate data, upgrade, uninstall, reinstall | Clean lifecycle; upgrade preserves DB | No physical device attached | `adb devices -l` empty | `BLOCKED` | DEF-009 |
| T-G4-10 | Physical device: portrait, landscape, rotation, cutouts, gestures, keyboard | Physical Android phone | Rotate, open keyboard on forms, use gesture nav | No overlap/clipping; smooth resize | No physical device attached | `adb devices -l` empty | `BLOCKED` | DEF-009 |
| T-G4-11 | Physical device: dark/light theme & Tamil text shaping | Physical Android phone | Toggle theme & Tamil | Readable icons, proper Tamil shaping | No physical device attached | `adb devices -l` empty | `BLOCKED` | DEF-009 |
| T-G4-12 | Physical device: Airplane Mode, low storage, force-stop, device restart, DB persistence | Physical Android phone | Enable Airplane Mode, write data, force-stop, reboot phone | All records persist offline | No physical device attached | `adb devices -l` empty | `BLOCKED` | DEF-009 |
| T-G4-13 | Emulator fresh install & safe-area verification (re-run check) | Running emulator | Run in current session | Live verified logcat + screenshots | Emulator not running during this session; prior report uncommitted and contains inaccurate back-button note | `adb devices -l` empty | `NOT TESTED` | DEF-013 |
| T-G4-14 | Uncommitted Android Studio `.idea/` files in Git index | Git working tree | `git status -s` | Machine-local IDE metadata not staged | `android/.idea/*` files are **staged (`A`)** in Git index (including `deploymentTargetSelector.xml`, `deviceManager.xml`, `misc.xml`) | `git status -s` | `FAIL` | DEF-014 |

---

## Gate 4 Summary

- **PASS:** 3 (`T-G4-01`, `T-G4-04`, `T-G4-05`)
- **FAIL:** 4 (`T-G4-02` `DEF-011`, `T-G4-03` `DEF-012`, `T-G4-07` `DEF-013`, `T-G4-14` `DEF-014`)
- **BLOCKED:** 4 (`T-G4-09`..`12` `DEF-009`)
- **NOT TESTED:** 3 (`T-G4-06` `DEF-004`, `T-G4-08`, `T-G4-13`)
- **Release Blockers:** No physical Android device validation (`DEF-009`), local intermediate APK is `x86_64`-only (`DEF-011`), Android/Windows version mismatch (`DEF-012`), back-button report contradiction (`DEF-013`), and uncommitted `android/.idea/*` files staged (`DEF-014`).
