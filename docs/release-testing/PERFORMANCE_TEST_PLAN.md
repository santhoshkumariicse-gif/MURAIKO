# GATE 9 — Performance & Stability Test Plan & Measured Results

**Product:** MURAIKAL (`com.muraikal.app`)  
**Gate Status:** **`PARTIALLY VERIFIED`** — Service-layer SQLite benchmarks on **`1,002` tasks + `1,000` events + `1,000` journal entries (`3,002` rows, `360,448` bytes)** ran cleanly with sub-5 ms median query times on Node `v22.24.0` / Windows. UI launch times, CPU, battery, 30-min/60-min soak tests, and physical Android measurements remain `NOT TESTED` / `BLOCKED`.

> Every measurement below was captured directly from `node .../scratch/release-db-bench.cjs` (isolated disposable SQLite DB). No numbers are estimated or fabricated.

---

## Measured Service-Layer Performance (Windows / Node `v22.24.0`, SQLite `3.54.1`)

- Dataset size: **`1,002` tasks**, **`1,000` calendar events**, **`1,000` journal entries** (`3,002` combined records)
- Resulting SQLite `.db` file size: **`360,448` bytes** (`352 KiB`)
- Process memory after benchmark: RSS **`60.31 MB`**, heapUsed **`8.29 MB`**, external **`1.35 MB`**

| Test ID | Description | Preconditions | Execution Steps | Expected Result | Actual Result | Evidence | Status | Defect |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T-G9-01 | Bulk insert 1,002 mixed records (single txn) | Disposable DB | Insert 400 tasks + 300 events + 300 journal | < 2,000 ms | **`106.13 ms`** | `release-db-bench.cjs` | `PASS` | — |
| T-G9-02 | Bulk fill to 3,002 records (1k each) | Disposable DB | Insert remaining 2,000 rows in single txn | < 3,000 ms | **`156.89 ms`** | `release-db-bench.cjs` | `PASS` | — |
| T-G9-03 | `getTodaySnapshot` query latency (median of 7) | 3,002-row DB | Time 7 runs | < 50 ms median | median **`4.53 ms`**, max **`9.80 ms`** (`[3.62, 4.24, 4.33, 4.53, 4.54, 7.66, 9.8]`) | `release-db-bench.cjs` | `PASS` | — |
| T-G9-04 | `getTasksViewSnapshot` (`all`, 1,002 rows) | 3,002-row DB | Time 7 runs | < 50 ms median | median **`3.70 ms`**, max **`5.49 ms`** | `release-db-bench.cjs` | `PASS` | — |
| T-G9-05 | Task search (`"ALPHA"`, English) | 3,002-row DB | Time 7 runs | < 50 ms median | median **`4.48 ms`**, max **`5.03 ms`** | `release-db-bench.cjs` | `PASS` | — |
| T-G9-06 | Task search (`"பணி"`, Tamil Unicode) | 3,002-row DB | Time 7 runs | < 50 ms median | median **`3.82 ms`**, max **`4.48 ms`** | `release-db-bench.cjs` | `PASS` | — |
| T-G9-07 | Calendar month / week / search queries | 3,002-row DB | Time 7 runs each | < 50 ms median | Month **`2.30 ms`** (max `4.18`), Week **`2.37 ms`** (max `2.94`), Search **`2.49 ms`** (max `3.14`) | `release-db-bench.cjs` | `PASS` | — |
| T-G9-08 | `getInsightsSnapshot` 6-week aggregation | 3,002-row DB | Time 7 runs | < 50 ms median | median **`1.39 ms`**, max **`4.27 ms`** | `release-db-bench.cjs` | `PASS` | — |
| T-G9-09 | Rapid 200 sequential task updates | 3,002-row DB | 200 individual `UPDATE` statements | Zero errors, < 2,000 ms | **`24.91 ms`**, `0` errors | `release-db-bench.cjs` | `PASS` | — |
| T-G9-10 | Node service memory snapshot (3,002 rows) | 3,002-row DB | `process.memoryUsage()` | Reasonable baseline | RSS **`60.31 MB`**, heap **`8.29 MB`**, ext **`1.35 MB`** (DB layer only — excludes Electron/WebView UI) | `release-db-bench.cjs` | `PASS` | — |
| T-G9-11 | Electron/Android cold & warm launch, UI render, CPU, JS chunk split | Packaged apps | Measure on real Windows & Android | Fast cold launch, 60 fps scroll | Not measured on packaged UI. Note Vite warns single JS chunk `709.79 kB` (`194.26 kB` gzip). | Build warning (`task-1262`) | `NOT TESTED` | — |
| T-G9-12 | 30-min / 60-min continuous soak, battery, background/foreground | Packaged apps | Long-running session | Zero leaks/crashes | Not executed | None | `NOT TESTED` | — |
| T-G9-13 | Focus timer long-running drift/stability | Focus Timer | Run 25/60-min timer | Accurate elapsed time | **NOT IMPLEMENTED** | Static inspection | `NOT TESTED` | DEF-003 |
| T-G9-14 | Physical Android hardware performance (SQLCipher overhead) | Physical Android phone | Repeat 3,002-row benchmark on device | Acceptable latency & battery | No physical device attached | `adb devices -l` empty | `BLOCKED` | DEF-009 |

---

## Gate 9 Summary

- **PASS:** 10 (`T-G9-01`..`10`)
- **FAIL:** 0
- **BLOCKED:** 1 (`T-G9-14` `DEF-009`)
- **NOT TESTED:** 3 (`T-G9-11`, `T-G9-12`, `T-G9-13`)
- **Observation:** The SQLite query layer is very fast (< 5 ms median at 3,002 rows). Real UI-thread rendering (1,000 DOM rows without virtualization) and Android SQLCipher native bridge overhead remain unmeasured until hardware testing.
