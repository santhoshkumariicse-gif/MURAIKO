# GATE 8 — Backup & Restore Test Plan & Audit Results

**Product:** MURAIKAL (`com.muraikal.app`)  
**Gate Status:** **`NOT TESTED` (`NOT IMPLEMENTED`)**

---

## Audit Result

Static inspection confirms that **in-app Backup & Restore is NOT IMPLEMENTED**:
- `AboutBrandingView.tsx` (lines 222–241) displays an informational card stating: *"In-app offline JSON and SQLite backup/restore workflows are planned for a future phase — zero cloud dependency."*
- Zero backup/restore IPC channels exist in `shared/schemas.ts` or `electron/ipc/handlers.ts`.
- Zero export/import services exist under `shared/` or `electron/`.
- Android cloud auto-backup (`android:allowBackup="false"`, `android:fullBackupContent="false"`) is **explicitly disabled** in the merged manifest (`aapt2` verified), preventing automatic Google Drive uploads.
- Privacy Policy §9 accurately discloses that in-app backup/restore is not yet implemented.

Per Gate 8 instructions, no backup feature was invented or silently built during this audit.

---

## Backup & Restore Test Matrix

| Test ID | Description | Preconditions | Execution Steps | Expected Result | Actual Result | Evidence | Status | Defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T-G8-01 | Android cloud auto-backup disabled & Policy §9 accurate | Compiled APK + `PrivacyPolicyView.tsx` | Inspect merged manifest & Policy §9 | `allowBackup=false`, honest disclosure | Confirmed `allowBackup=false`, `fullBackupContent=false`, Policy §9 matches | `aapt2` + static inspection | `PASS` | — |
| T-G8-02 | Backup creation (JSON/SQLite export) | Backup feature | Trigger in-app backup | Valid backup file written locally | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-026 |
| T-G8-03 | Backup integrity checksum verification | Backup feature | Compute/verify digest | Tampered backup rejected | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-026 |
| T-G8-04 | Full restore into clean workspace | Backup feature | Restore exported file | All records match source | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-026 |
| T-G8-05 | Invalid / corrupted backup rejection | Backup feature | Import garbage file | Rejected with clear error; existing DB untouched | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-026 |
| T-G8-06 | Interrupted backup safety | Backup feature | Interrupt mid-write | Source DB intact; temp file cleaned | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-026 |
| T-G8-07 | Interrupted restore rollback | Backup feature | Interrupt mid-restore | Atomic rollback preserves pre-restore DB | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-026 |
| T-G8-08 | Schema & version compatibility check | Backup feature | Restore v1 backup into v2 app | Safely migrated or clearly rejected | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-026 |
| T-G8-09 | Duplicate restoration handling | Backup feature | Restore same file twice | No duplicate primary-key rows | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-026 |
| T-G8-10 | Data overwrite confirmation dialog | Backup feature | Restore over populated DB | Explicit user confirmation required | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-026 |
| T-G8-11 | Cross-platform Windows ↔ Android backup compatibility | Backup feature | Export on Windows, import on Android | Seamless offline migration | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-026 |

---

## Gate 8 Summary

- **PASS:** 1 (`T-G8-01`)
- **NOT TESTED (`NOT IMPLEMENTED`):** 10 (`T-G8-02`..`11`, `DEF-026`)
- **Release Decision Required:** Either implement and verify atomic offline backup/restore **before** v1.0 release, or formally sign off on a documented release waiver disclosing manual Windows `.db` backup only (and no Android user-accessible backup).
