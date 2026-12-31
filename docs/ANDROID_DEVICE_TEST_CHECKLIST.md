# MURAIKAL — Physical Android Device Test Checklist

Status legend: `NOT TESTED` | `PASS` | `FAIL` | `BLOCKED`

> **Current status:** All physical-device items below are **`NOT TESTED`**. No physical Android device or emulator is available in the local Windows environment, and the GitHub Actions APK workflow has not yet executed on a hosted runner.

## Test Environment (fill in when testing)
- Device model: _TBD_
- Android OS version / API level: _TBD_ (target min API 24, target API 36)
- APK SHA-256 / GitHub Actions run URL: _TBD_
- Install mode: Sideloaded `app-debug.apk` (`com.muraikal.app`)

## Checklist

| # | Scenario | Expected Result | Status |
| --- | --- | --- | --- |
| 1 | Fresh installation | Installs cleanly with label **MURAIKAL** and Interlock icon (adaptive circle/squircle mask crisp) | `NOT TESTED` |
| 2 | First database initialization | Launches past obsidian **MURAIKAL** splash without crash; creates `muraiko-personal` SQLite DB at schema v2 | `NOT TESTED` |
| 3 | Personal workspace | Starts strictly empty (`0` tasks, `0` habits, no Alex demo data) | `NOT TESTED` |
| 4 | Demo workspace | Switching to Demo loads Alex (`2027-01-06`, Day Plan `5/9 = 56%`, 6-week history) | `NOT TESTED` |
| 5 | Task creation & completion | Create, edit, star, complete, reopen, delete task; Day Plan % updates immediately; Undo reverts atomically | `NOT TESTED` |
| 6 | Calendar event creation | Create/edit/delete event in Day/Week/Month views; conflict alert and free-time slots calculate accurately | `NOT TESTED` |
| 7 | Habit tracking | Toggle manual habit cells; log Move to 30 min and verify linked Move habit auto-completes (and Undo reverts both) | `NOT TESTED` |
| 8 | Insights calculations | Week navigation, 7-day bars, future-day hatching, 6-axis radar, 6-week trend, and highlights match SQLite records | `NOT TESTED` |
| 9 | Journal persistence | Add journal entry, verify Journal preview updates and linked journal habit completes | `NOT TESTED` |
| 10 | App termination & restart | Force-stop app from Android Recents/Settings, reopen, confirm all Personal & Demo edits persisted | `NOT TESTED` |
| 11 | Workspace switching | Switch Personal ↔ Demo repeatedly; zero cross-workspace record leakage | `NOT TESTED` |
| 12 | Offline airplane-mode operation | Enable Airplane Mode, cold-launch app, run CRUD across all screens with zero errors or missing fonts/icons | `NOT TESTED` |
| 13 | App upgrade | Install newer APK over existing `com.muraikal.app` build; verify existing user data survives intact | `NOT TESTED` |
| 14 | Database integrity after upgrade | Confirm `schema_migrations` contains versions `[1, 2]` with no duplicate runs and intact records | `NOT TESTED` |
| 15 | Android back navigation | Hardware/gesture Back closes open modal first, returns secondary tabs to Today, exits app from Today | `NOT TESTED` |
| 16 | Keyboard resizing | Opening soft keyboard on Task/Event/Journal inputs scrolls cleanly with `adjustResize` and no clipped Save buttons | `NOT TESTED` |
| 17 | Tamil localization | Toggle EN ↔ தமிழ்; verify bundled `Noto Sans Tamil` renders cleanly with no truncation or horizontal overflow | `NOT TESTED` |
| 18 | Light & dark themes | Toggle dark/light theme; verify status bar icons, nav bar, obsidian brand chip, and conflict alerts remain readable | `NOT TESTED` |
| 19 | Permissions audit on device | Android App Info → Permissions confirms zero network/storage/camera/location permissions requested | `NOT TESTED` |
