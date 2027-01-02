# MURAIKAL — Release Master Checklist

**Product:** MURAIKAL (`com.muraikal.app`)  
**Branch / HEAD:** `feature/android-foundation` @ `b20f15964f2f4b761ea1d647ca3e7524a3202592`  
**Audit Date:** `2027-01-02`  
**Overall Release Status:** **`NOT READY`**

---

## Approved V1 Scope Decision (Quality-First)

- **Required in v1:** Today Dashboard, Tasks, Calendar, Insights, **Journal (full CRUD)**, **Monthly Balance (full CRUD)**, Onboarding, **Functional Settings**, **Functional Global Search**, and **Backup & Restore** (before public release).
- **Deferred from v1 (schema & existing data preserved intact, nothing deleted):** Presets (`DEF-007`), Focus Timer (`DEF-003`, `focus_sessions` table kept), Local Notifications (`DEF-004`, `reminders` table kept).

---

## Release Acceptance Criteria Evaluation

| # | Criterion | Status | Evidence / Report |
| --- | --- | --- | --- |
| 1 | All critical functional tests pass | `FAIL` | Core modules pass; Journal/Balance CRUD incomplete; Search/Settings disabled; Focus/Notifications/Presets unimplemented ([FUNCTIONAL_TEST_PLAN.md](file:///d:/murai/docs/release-testing/FUNCTIONAL_TEST_PLAN.md)). |
| 2 | Database integrity has no unresolved critical defects | `PARTIALLY VERIFIED` | Phase 8A resolved handle leak (`DEF-010`) and startup recovery (`DEF-008`) with unit tests; live Windows corrupt-DB GUI check & physical Android SQLite runtime (`DEF-009`) remain pending ([DATABASE_TEST_PLAN.md](file:///d:/murai/docs/release-testing/DATABASE_TEST_PLAN.md)). |
| 3 | Android testing is complete | `BLOCKED` | No physical device attached; intermediate APK is `x86_64`-only (`DEF-011`) ([ANDROID_TEST_PLAN.md](file:///d:/murai/docs/release-testing/ANDROID_TEST_PLAN.md)). |
| 4 | Windows testing is complete | `NOT TESTED` | Dev/smoke/unit pass; NSIS installer not present in `dist/` and clean-account/reboot/DPI/Defender tests unrun ([WINDOWS_TEST_PLAN.md](file:///d:/murai/docs/release-testing/WINDOWS_TEST_PLAN.md)). |
| 5 | Offline requirements are verified | `PARTIALLY VERIFIED` | Source/CSP/manifest/asset checks pass; live disconnected hardware tests blocked/unrun ([OFFLINE_TEST_PLAN.md](file:///d:/murai/docs/release-testing/OFFLINE_TEST_PLAN.md)). |
| 6 | No unresolved critical/high security findings remain | `FAIL` | `8` `npm audit` advisories (`2` critical dev, `5` high incl. `electron`/`zod`, `1` moderate), unsigned builds, unencrypted SQLite, Privacy Policy permission omission ([SECURITY_AUDIT.md](file:///d:/murai/docs/release-testing/SECURITY_AUDIT.md)). |
| 7 | Backup & restore verified (or waived) | `NOT TESTED` | **NOT IMPLEMENTED** (`DEF-026`); no formal waiver signed ([BACKUP_RESTORE_TEST_PLAN.md](file:///d:/murai/docs/release-testing/BACKUP_RESTORE_TEST_PLAN.md)). |
| 8 | Performance targets measured & met | `PARTIALLY VERIFIED` | SQLite queries < 5 ms median at `3,002` rows; UI launch/CPU/battery/soak/physical Android unmeasured ([PERFORMANCE_TEST_PLAN.md](file:///d:/murai/docs/release-testing/PERFORMANCE_TEST_PLAN.md)). |
| 9 | Production signing verified | `FAIL` | Android debug keystore (`CN=Android Debug`) only; Windows NSIS unsigned (`DEF-017`). |
| 10 | Installation & upgrade tests pass | `BLOCKED` | Not executed on physical Android or clean Windows test account. |

---

## Ten-Gate Execution Register

| Gate | Deliverable | Status | PASS | FAIL | BLOCKED | NOT TESTED | PARTIAL |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1 | [FUNCTIONAL_TEST_PLAN.md](file:///d:/murai/docs/release-testing/FUNCTIONAL_TEST_PLAN.md) | `FAIL` | 12 | 5 | 1 | 3 | 0 |
| 2 | [DATABASE_TEST_PLAN.md](file:///d:/murai/docs/release-testing/DATABASE_TEST_PLAN.md) | `PARTIALLY VERIFIED` | 15 | 1 | 1 | 1 | 0 |
| 3 | [PRESET_SCENARIO_TEST_PLAN.md](file:///d:/murai/docs/release-testing/PRESET_SCENARIO_TEST_PLAN.md) | `NOT TESTED` | 1 | 0 | 0 | 6 | 0 |
| 4 | [ANDROID_TEST_PLAN.md](file:///d:/murai/docs/release-testing/ANDROID_TEST_PLAN.md) | `BLOCKED` | 3 | 4 | 4 | 3 | 0 |
| 5 | [WINDOWS_TEST_PLAN.md](file:///d:/murai/docs/release-testing/WINDOWS_TEST_PLAN.md) | `PARTIALLY VERIFIED` | 4 | 2 | 0 | 6 | 0 |
| 6 | [OFFLINE_TEST_PLAN.md](file:///d:/murai/docs/release-testing/OFFLINE_TEST_PLAN.md) | `PARTIALLY VERIFIED` | 6 | 0 | 1 | 1 | 0 |
| 7 | [SECURITY_AUDIT.md](file:///d:/murai/docs/release-testing/SECURITY_AUDIT.md) | `FAIL` | 6 | 4 | 0 | 1 | 1 |
| 8 | [BACKUP_RESTORE_TEST_PLAN.md](file:///d:/murai/docs/release-testing/BACKUP_RESTORE_TEST_PLAN.md) | `NOT TESTED` | 1 | 0 | 0 | 10 | 0 |
| 9 | [PERFORMANCE_TEST_PLAN.md](file:///d:/murai/docs/release-testing/PERFORMANCE_TEST_PLAN.md) | `PARTIALLY VERIFIED` | 10 | 0 | 1 | 3 | 0 |
| 10 | [RELEASE_ACCEPTANCE_REPORT.md](file:///d:/murai/docs/release-testing/RELEASE_ACCEPTANCE_REPORT.md) | `FAIL` | 3 | 5 | 1 | 3 | 0 |
| **Total** | **10 Gates + Defect Register** | **`NOT READY`** | **61** | **21** | **9** | **37** | **1** |

Defect register: [DEFECT_REGISTER.md](file:///d:/murai/docs/release-testing/DEFECT_REGISTER.md).  
Phase 8A stabilization report: [PHASE_8A_STABILIZATION_REPORT.md](file:///d:/murai/docs/release-testing/PHASE_8A_STABILIZATION_REPORT.md) (`DEF-008`, `DEF-010`, `DEF-012`, `DEF-013`, `DEF-014`, `DEF-016`, `DEF-018`, `DEF-023` resolved; `12/12` test files, `67/67` tests passed; `DEF-025` & other release blockers remain open).
