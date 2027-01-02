# GATE 3 — Preset & Realistic User Scenarios Audit

**Product:** MURAIKAL (`com.muraikal.app`)  
**Gate Status:** **`NOT TESTED` (`NOT IMPLEMENTED`)**

---

## Audit Result

Static inspection across `shared/`, `electron/`, and `src/` confirms that **no Preset / Routine Template system exists** in MURAIKAL at commit `b20f159` (nor in uncommitted local edits):
- Zero `presets` or `routines` SQLite tables in `shared/db/migrations/001_initial.ts` or `002_task_category.ts`.
- Zero preset IPC channels in `shared/schemas.ts` or `electron/ipc/handlers.ts`.
- Zero preset UI components under `src/`.
- The only pre-populated dataset is the isolated **Demo workspace** (`Alex`), which is strictly separated in `muraiko-demo.db` / `muraiko-demo` and never copied into the Personal workspace.

Per Master Rule #9 & Gate 3 instructions, no preset system was invented or implemented during this audit.

---

## Preset Scenario Test Matrix

| Test ID | Description | Preconditions | Execution Steps | Expected Result | Actual Result | Evidence | Status | Defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T-G3-01 | First-time user blank Personal workspace | Fresh install | Launch Personal workspace | Empty tasks/habits/events; optional display name | Verified via `migrations.test.ts` & `onboarding-privacy.test.tsx` | Automated: `vitest` (`task-1262`, exit `0`) | `PASS` | — |
| T-G3-02 | Student routine preset | Preset system | Apply student preset | Student tasks/habits created safely | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-007 |
| T-G3-03 | Working professional routine preset | Preset system | Apply professional preset | Workday tasks/blocks created safely | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-007 |
| T-G3-04 | Personal productivity routine preset | Preset system | Apply productivity preset | Routine created safely | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-007 |
| T-G3-05 | Custom routine preset (create/modify/duplicate/remove) | Preset system | Full custom preset CRUD | Persists offline | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-007 |
| T-G3-06 | Switch presets & preserve existing personal data | Preset system + existing data | Switch active preset | No accidental overwrite/loss of personal records | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-007 |
| T-G3-07 | Preset labels in English & Tamil | Preset system | Toggle EN/TA | All preset names/descriptions translated | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-007 |

---

## Gate 3 Summary

- **PASS:** 1 (`T-G3-01`)
- **NOT TESTED (`NOT IMPLEMENTED`):** 6 (`T-G3-02`..`07`, `DEF-007`)
- **Release Note:** Documented honestly as absent. Product decision required before release on whether Presets are deferred to a post-v1 phase or required for initial release.
