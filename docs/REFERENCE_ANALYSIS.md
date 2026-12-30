# Reference Analysis — LifePilot 2027 → MURAIKO

> **Phase 0 Audit Deliverable** · Strictly evidence-based. No unseen screens, features, or illegible text have been fabricated.

## 1. Source Material Metadata

| Property | Verified Value |
|---|---|
| **Original file (Downloads)** | `C:\Users\SATHAN\Downloads\WhatsApp Video 2026-12-30 at 11.40.18 AM.mp4` |
| **Uploaded attachment copy** | `C:\Users\SATHAN\.gemini\antigravity\brain\1ccc9945-3956-4a68-9c20-cab7d4d726a5\.user_uploaded\media_1798612910609_558e9117.mp4` |
| **File size** | `3,178,230` bytes (~3.03 MB) |
| **Container / Codecs** | MP4 (`mp42` / `isom`) · Video: H.264 (`avc1`) · Audio: AAC (`mp4a`) |
| **Dimensions** | `478 × 850` px (vertical 9:16 social reel) |
| **Duration** | `17.004 s` container (`16.867 s` video track, `505` frames ≈ `29.94 fps`; `17.004 s` audio track, `732` samples) |
| **Audio track** | Background music only (*"It's Beginning to Look a Lot Like Christmas"* by Michael Bublé). No spoken narration or UI explanation. |
| **Source attribution watermark** | `@ATLAS_STUDIO2` (Instagram reel overlay) |
| **Marketing overlays (non-UI)** | Top headline *"It's almost 2027. I built a planner just to watch this ring fill up."* (`00:00–00:02.5`), *"Today's plan 78% → 100%"* (`00:03–00:08.25`), *"LifePilot 2027 — $4.99 once. No subscription."* (`00:08.5–00:12`), Instagram outro (`00:12–00:17`). |

### Inspection Method & Resolution Limitations

- **Method:** Direct multi-pass visual frame inspection via tool-based video frame reading at:
  - `0.5 fps` (`0–17 s`, medium resolution) — full timeline overview
  - `1 fps` (`0–12.5 s`, high resolution) — primary screen inspection
  - `2 fps` (`0–7.5 s`, high resolution) — task, water, and move micro-interactions & toasts
  - `4 fps` (`8.0–10.5 s`, high resolution) — Insights transition, chart layout, and return to Today
- **Standalone PNG extraction:** Not performed in Phase 0 because `ffmpeg`, `ffprobe`, OpenCV (`cv2`), and Pillow (`PIL`) are not installed in this environment, and PowerShell 5.1 WinRT `MediaComposition.Clips` projection did not expose an `Add`/`IList` binding. No packages were installed during Phase 0.
- **Legibility caveat:** Because the desktop app is filmed inside a laptop frame within a `478 × 850` vertical video, the app UI spans roughly ~400–430 px wide in each frame. Primary headings, numbers, buttons, layout, and colors are clearly visible; several micro-labels and cropped bottom-row digits are marked `[partially legible]` or `[unclear]` below rather than guessed.

---

## 2. Timeline Walkthrough (00:00 – 00:17)

| Timestamp | Screen / Action | Observed UI State Change |
|---|---|---|
| `00:00.0 – 00:00.5` | **Today** (initial load) | Day plan ring `56%` · Life Score `68` · Tasks `Open 3 / Done 2` · Habits `3 of 4 today` · Water `5 / 8 glasses` · Sleep `7.5 h` · Move `20 min` (`Goal · 30 min`). |
| `00:01.0 – 00:01.5` | Click task 1 (`Review project timeline`) | Task moves out of Open → `Open 2 / Done 3` · Ring animates to `67%` (via intermediate `65%` frame) · Life Score `68` → `72`. |
| `00:02.0 – 00:03.0` | Click task 2 (`Book flights to Tokyo`) | Task moves out of Open → `Open 1 / Done 4` · Ring animates to `78%` · Life Score `72` → `76`. |
| `00:03.5 – 00:04.0` | Click Water **`+`** button | Water `5 / 8 glasses` → `6 / 8 glasses` · Blue water glass graphic fills higher · Toast appears: `Water · 6 / 8 glasses` + `Undo` · Day plan ring remains `78%`. |
| `00:04.5` | Cursor passes over **Sleep** bars | No click or state change observed; 7-day bar chart (`T F S S M T W`) remains at `7.5 h` / `Goal · 8 h`. |
| `00:05.0 – 00:06.0` | Click Move **`+10 min`** button | Move ring animates `20 min` → `30 min` · `Move for 30 min` habit row **auto-checks** (`3 of 4 today` → `4 of 4 today`) · Toast updates: `10 minutes logged` + `Undo` · Day plan ring animates `78% → 82% → 88% → 89%` · Life Score `76` → `90`. |
| `00:06.5 – 00:07.5` | Click task 3 (`Chapter 3 of Deep Work`) | `Open 0 / Done 5` · Empty state appears: `You're all caught up` + `+ New task` button · Day plan ring animates `89% → 94% → 99% → 100%` · Life Score `90` → `94`. |
| `00:08.0 – 00:08.25` | Hover & click **`Insights`** nav tab | Cursor moves from hero to top nav `Insights` tab. |
| `00:08.5` | **Insights** transition frame | Brief dark canvas showing page header, `Last full week` banner, and lingering `10 minutes logged  Undo` toast while 4 grid cards mount. |
| `00:08.75 – 00:09.75` | **Insights** full screen | Shows `Plan completion 91% (20 / 22 tasks & habits)`, `Life areas` 6-axis radar chart, `Completion trend` 6-week area chart, and `Week in review` (`Local data`, 3 numbered insights). Cursor hovers near radar chart. |
| `00:10.0 – 00:10.5` | Click **`Today`** nav tab | Brief staggered entrance/transition (Hero + Life Score visible before lower cards settle). |
| `00:11.0 – 00:12.0` | **Today** restored | Preserves completed session state (`100%` ring, Life Score `94`, `Open 0 / Done 5`, `4 of 4 today`, Water `6 / 8`, Move `30 min`). |
| `00:12.5 – 00:17.0` | Video outro overlay | Dimmed app behind Instagram logo and `@ATLAS_STUDIO2`. No new UI. |

---

## 3. Navigation Structure

### Confirmed Persistent Top Bar
```
[Logo + LifePilot | 2027]   [Today] [Calendar] [Tasks] [Insights] [More]   [• Demo · Open my plan] [🔍] [☀] [⚙?] [+ Quick add] [AM]
```

| Position | Item | Type | Observed in Video |
|---|---|---|---|
| Left | Brand mark + wordmark + `2027` badge | Brand anchor | Yes (all frames) |
| Center 1 | `Today` | Primary route tab | **Yes — Screen 1 (confirmed)** |
| Center 2 | `Calendar` | Primary route tab | Label only — **screen unseen** |
| Center 3 | `Tasks` | Primary route tab | Label only — **screen unseen** |
| Center 4 | `Insights` | Primary route tab | **Yes — Screen 2 (confirmed)** |
| Center 5 | `More` | Overflow / secondary nav menu or tab | Label only — **menu/screens unseen** |
| Right 1 | `• Demo · Open my plan` | Mode/workspace pill | Label only — **behavior unseen** |
| Right 2 | Search icon (magnifying glass) | Global search trigger | Icon only — **modal unseen** |
| Right 3 | Theme icon (sun-like circle) | Theme switcher | Icon only — **light mode unseen** |
| Right 4 | Utility icon (`[partially legible]`) | Settings / sync / notifications | Icon only — **behavior unseen** |
| Right 5 | `+ Quick add` | Primary orange CTA button | Button only — **modal unseen** |
| Right 6 | `AM` | Profile/initials avatar badge | Badge only — **menu unseen** |

---

## 4. Quantitative Verification of the "Day plan" Progress Ring

The video confirms exact integer-fraction progression across the 9 daily items (**5 tasks + 4 habits = 9**):

| Moment | Tasks Done / Total | Habits Done / Total | Combined | Exact % | Displayed Ring % | Displayed Life Score |
|---|---|---|---|---|---|---|
| `00:00.0` (initial) | `2 / 5` (`Open 3, Done 2`) | `3 / 4` | `5 / 9` | `55.6%` | **`56%`** | **`68`** |
| `00:01.5` (task 1 done) | `3 / 5` (`Open 2, Done 3`) | `3 / 4` | `6 / 9` | `66.7%` | **`67%`** | **`72`** |
| `00:02.5` (task 2 done) | `4 / 5` (`Open 1, Done 4`) | `3 / 4` | `7 / 9` | `77.8%` | **`78%`** | **`76`** |
| `00:04.0` (water 5 → 6) | `4 / 5` (`Open 1, Done 4`) | `3 / 4` | `7 / 9` | `77.8%` | **`78%`** | **`76`** |
| `00:06.0` (move 20 → 30) | `4 / 5` (`Open 1, Done 4`) | `4 / 4` (auto-check!) | `8 / 9` | `88.9%` | **`89%`** | **`90`** |
| `00:07.5` (task 3 done) | `5 / 5` (`Open 0, Done 5`) | `4 / 4` | `9 / 9` | `100.0%` | **`100%`** | **`94`** |

> **Key deduction (evidence-backed):**
> 1. `Day plan % = round((completedTasksToday + completedHabitsToday) / (totalTasksToday + totalHabitsToday) * 100)`.
> 2. Completing a quantitative metric threshold (e.g., reaching `30 / 30 min` in `Move`) **automatically marks the linked habit** (`Move for 30 min`) complete, which in turn advances the `Day plan` ring!
> 3. Incrementing `Water` below its goal (`5 → 6` of `8`) did **not** change the `Day plan` ring (likely because `Drink water` was already checked, or because partial water increments don't alter `Plan done` until the habit toggles).
> 4. **Life Score exact formula is INFERRED, not confirmed.** Notice the jumps: `+4` per task (`68 → 72 → 76 → 94`), `+14` when hitting Move goal + habit (`76 → 90`), and `94` instead of `100` when Plan is `100%`, Water is `6/8` (`75%`), Movement is `30/30` (`100%`), and Sleep is `7.5/8` (`93.75%`). (A weighted formula with tasks/habits, water, move, and sleep reproduces this range closely — documented as inferred in `ARCHITECTURE.md`.)

---

## 5. Confirmed vs. Inferred vs. Unknown Features

### Confirmed (Directly Observed in Video)
- Dark warm-espresso desktop workspace with top navigation bar (`Today`, `Calendar`, `Tasks`, `Insights`, `More`).
- `Today` dashboard with atmospheric airplane sunset hero card, greeting (`Good morning, Alex.`), next event preview, `Day plan` animated progress ring.
- `Life Score` summary strip showing score out of 100 + `Plan done`, `Water`, `Movement`, `Sleep` values.
- `Today's tasks` card with `Open`/`Done` counters, task completion checkboxes, star/priority indicators, overdue review link, `Top three` pill, `+ Add task`, and `You're all caught up` empty state.
- `Daily habits` card with `X of Y today` counter and 7-day rolling checkbox matrix (`T F S S M T W`).
- Linked `Move` (`+10 min`, circular ring, `Goal · 30 min`) auto-completing the `Move for 30 min` habit.
- `Water` tracker card with illustrated water glass graphic, `X / 8 glasses`, `−` and `+` buttons.
- `Sleep` tracker card with `7.5 h`, `Goal · 8 h`, and 7-day vertical bar chart (`T F S S M T W`).
- `Goals` card showing 3 goals with thin horizontal progress bars and linked-task progress subtitles.
- Right-hand `Schedule` sidebar with 7-day date strip (`Su 3` – `Sa 9`, orange active pill), chronological color-accented event blocks, `NEXT` event badge, free-time gap indicator, `Find free time`, and `Open day` actions.
- Cropped bottom peek cards proving vertical scrolling on `Today`: `Plan completion · 7 days`, `Journal`, and `Monthly balance`.
- Floating bottom-center undo toast (`Water · 6 / 8 glasses  Undo`, `10 minutes logged  Undo`).
- `Insights` screen with week selector (`< >`, `This week`), `Weekly brief` button, `Last full week` banner, `Plan completion` 7-day bar chart (with hatched future days), `Life areas` 6-axis radar chart, `Completion trend` 6-week area chart, and `Week in review` (`Local data`, 3 numbered insights).
- Local-first persistence implied by `Local data` badge and `$4.99 once. No subscription.`

### Inferred (Strongly Implied, Not Directly Demonstrated)
- Demo mode / sample dataset (`• Demo · Open my plan`) switchable to a user's own blank/custom workspace.
- Reversible undo stack wired to task completion, water, move, and habit toggles.
- `More` menu housing secondary modules visible as peek cards (`Journal`, `Monthly balance` / finances, `Goals`, `Habits`, `Settings`).
- Light theme toggle (sun icon in top bar).
- `Plan my day` guided planning workflow, `Quick capture` instant inbox entry, `Daily review` end-of-day reflection, `Weekly brief` summary report.
- Deterministic local analytics engine producing the `Week in review` bullets and `Life Score` weighting.
- Linked task-to-goal progress rollup (`Linked tasks · X of Y done`).

### Unknown / Unseen (Not Present in Video)
- Visual design and features of `Calendar`, `Tasks`, and `More` pages.
- Exact UI of `+ Quick add`, `Plan my day`, `Quick capture`, `Daily review`, `Weekly brief`, Search, Profile, and Settings modals/drawers.
- Full layouts of `Journal`, `Monthly balance` (currency, categories, income/expense entry), and `Plan completion · 7 days`.
- Task recurrence rules, subtasks, tags/categories, drag-and-drop rescheduling, keyboard shortcuts.
- Exact wording of cropped/small labels flagged `[partially legible]`:
  - `Goals` card exact subtitles and percentages (`Trip to Japan`, `Read 24 books`, `Run 100 km`).
  - `Monthly balance` headline dollar figure and subtitle.
  - `Journal` peek text.
  - `Plan completion · 7 days` exact fraction text.
  - `Insights` → `Last full week` percentage, `Plan completion` delta (`+30 pts`?), and radar vertex labels (`Habits`, `Move`, `Sleep`, `Goals`, `Journal` exact %).
  - Third utility icon next to sun/theme toggle in top bar.

---

## 6. Functionality Required Beyond What the Video Demonstrates

To make **MURAIKO** a genuinely complete, usable desktop application (not a static two-screen mockup):

1. **Full CRUD & persistence** in SQLite (`better-sqlite3`) for tasks, overdue tasks, habits + daily check logs, water/sleep/move daily logs, calendar events, goals + linked tasks, journal entries, and finance transactions/monthly balance.
2. **Complete unshown routes**:
   - `Calendar` (Month / Week / Day views + free-time finder + event CRUD)
   - `Tasks` (All / Today / Overdue / Top Three / Completed + search, filter, sort, goal linking)
   - `More` hub or sub-pages for `Journal`, `Finance / Monthly balance`, `Goals & Habits manager`, and `Settings` (name, daily targets, theme, demo-data toggle, JSON/CSV export & backup, DB reset)
3. **Interactive drawers/modals** for `+ Quick add`, `Plan my day`, `Quick capture`, `Daily review`, `Weekly brief`, global Search (`Ctrl+K`), and `Demo · Open my plan` mode switching.
4. **Undo/redo action history** backed by reversible database mutations so toast `Undo` buttons reliably restore previous DB state (even across navigation).
5. **Local deterministic Insights engine** computing week completion %, vs. previous week delta, 6-axis radar scores, 6-week trend series, and dynamic `Week in review` highlights directly from SQLite records.
6. **Electron desktop integration**: secure `contextIsolation: true` IPC bridge, window state management, native app icon/titlebar considerations, local file export dialogs, and optional system notifications/reminders.
7. **Brand decision confirmation**: Whether to keep the user's product name **`MURAIKO`** (with `2027` badge or custom badge) and default profile name / greeting.
