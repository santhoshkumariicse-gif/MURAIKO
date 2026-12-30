# Implementation Roadmap — MURAIKO

> Phased execution plan updated for **strict offline Windows + Android deliverables** (Electron NSIS installer + Capacitor standalone Android APK sharing a single React/TS/Tailwind codebase).

## Phase Overview

| Phase | Name | Primary Deliverable | Verification Gate |
|---|---|---|---|
| **Phase 0** | **Audit & Specification** *(current)* | 8 audit docs in `docs/` incl. strict offline & Android toolchain audit | User approval gate (STOP) |
| **Phase 1** | **Foundation, Dual-Platform Adapter & SQLite Core** | Vite + React + TS + Tailwind + local `@fontsource/inter`, Electron shell + `better-sqlite3` verified on Windows, `PlatformAdapter` (`SqlDriver`, `NotificationDriver`, `BackupDriver`), versioned SQL migrations (`001_initial.sql`), Demo DB seed, TopNav/mobile BottomNav responsive shell | Zero network requests, DB read/write verified in Electron, unit tests pass |
| **Phase 2** | **`Today` Dashboard (Reference Fidelity + Responsive)** | Pixel-faithful `SCR-01` (desktop cockpit + mobile stacked cards), sunset airplane hero, `Day plan` ring, `Life Score`, `Today's tasks`, `Daily habits` 7-day matrix, `Water`, `Sleep`, `Move` auto-habit link, `Goals`, `Schedule` sidebar/drawer, bottom peek cards, global Undo toast | All confirmed interactions (`INT-01`–`INT-04`) match reference math & persist offline |
| **Phase 3** | **`Insights` Dashboard (Reference Fidelity)** | Pixel-faithful `SCR-02` (`Plan completion` w/ hatched future days, `Life areas` 6-axis radar, `Completion trend` 6-week area chart, `Week in review` local engine, week stepper, `Weekly brief`) | Deterministic analytics unit tests + zero-network check |
| **Phase 4** | **Core Extended Screens (`Tasks` & `Calendar`)** | Full `Tasks` manager (`All/Today/Overdue/Top 3/Done`, goal linking, search/filter/sort) + full `Calendar` (`Day/Week/Month`, event CRUD, free-time finder) | CRUD + overdue triage + free-time slot booking tests |
| **Phase 5** | **`More` Hub, Focus Timer & Offline Notifications** | `Journal`, `Finance / Monthly balance`, `Goals & Habits` manager, **offline Focus Timer** (survives restart via persisted `ends_at`), **local notifications** (`Electron Notification` + Android `AlarmManager` adapter), `Plan my day`, `Quick capture`, `Daily review`, `+ Quick add`, Global Search (`Ctrl+K`) | Focus timer survives close/reopen; local notification fires offline |
| **Phase 6** | **Backup/Restore, Demo Switcher, Theme & Offline Hardening** | Versioned offline JSON backup/restore (+ checksum & pre-restore snapshot, optional `.sqlite` copy on Windows), `• Demo · Open my plan` isolated DB switch, Light/Dark theme, keyboard shortcuts, accessibility, Electron `webRequest` blocker (`connect-src 'none'`) | All offline backup/restore & migration (`v1→v2`) tests pass |
| **Phase 7** | **Windows Packaging & Offline Verification** | Standalone **Windows NSIS installer** (`MURAIKO-Setup-<ver>.exe`), `asarUnpack` native module check, execute Windows 12-point offline test matrix | Actual Windows installer offline install, reboot & upgrade test |
| **Phase 8** | **Android Capacitor Integration, APK Build & Device Verification** | Capacitor Android project, `@capacitor-community/sqlite`, `@capacitor/local-notifications` (no Play Services), SAF backup/restore, strip `INTERNET` permission in `AndroidManifest.xml`, build standalone **Android APK**, execute Android 12-point offline test matrix | **Prerequisite:** JDK 17/21 + Android SDK + device/emulator |

---

## Detailed Proposed Phase 1 Plan (Pending Approval)

1. **Initialize project scaffolding** in `d:\murai` using `npm`:
   - `electron`, `vite`, `vite-plugin-electron`, `react`, `react-dom`, `typescript`
   - `tailwindcss`, `framer-motion`, `lucide-react`, `zustand`, `zod`
   - **`@fontsource/inter`** (bundled local WOFF2 fonts — zero CDN/Google Fonts!)
   - `better-sqlite3` (+ `@types/better-sqlite3`) — verify prebuilt binary compatibility with pinned Electron ABI **first**!
   - `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, `@playwright/test`
2. **Verify Windows native SQLite (`better-sqlite3`)** inside Electron main process immediately (read/write test in `%APPDATA%\MURAIKO\`).
3. **Implement strict offline guards on Day 1**:
   - Electron CSP `connect-src 'none'` + `webRequest.onBeforeRequest` blocking external HTTP/HTTPS
   - Zero CDN URLs anywhere in HTML/CSS/assets
4. **Implement `PlatformAdapter` & SQLite layer (`shared/db/` + `electron/db/`)**:
   - Async `SqlDriver`, `NotificationDriver`, `BackupDriver` interfaces ready for Capacitor Android later
   - WAL mode, `foreign_keys = ON`, migration `001_initial.sql` (incl. `focus_sessions` & `reminders` tables)
   - Isolated `muraiko-demo.db` & `muraiko-personal.db` + Jan 2027 demo seed matching reference (`5/9 = 56%`)
5. **Implement design tokens (`src/styles/tokens.css`) & responsive shell**:
   - Desktop `TopNav` (`MURAIKO` + `2027` badge, 5 tabs, utility cluster)
   - Mobile/Android compact header + bottom navigation bar (`< 768 px`)
6. **Automated Phase 1 checks**:
   - `tsc --noEmit`, Vitest DB migration/seed/date tests, clean offline Electron boot check.

---

## Acceptance Criteria for Phase 1 Completion
- [ ] `npm run typecheck` passes with zero errors.
- [ ] `npm test` (Vitest) passes with real SQLite migration, `focus_sessions`/`reminders`, and seed invariants (`5/9 = 56%`).
- [ ] Electron desktop window launches offline with zero console/preload/network errors and bundled `@fontsource/inter` typography.
- [ ] `better-sqlite3` successfully creates, seeds, and reads DB in Windows `%APPDATA%\MURAIKO\`.
- [ ] `PlatformAdapter` boundary is strictly clean so Phase 8 Capacitor Android plugs in without rewriting UI or domain logic.
