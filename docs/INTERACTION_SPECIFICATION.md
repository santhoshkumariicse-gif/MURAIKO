# Interaction Specification — MURAIKO (LifePilot 2027 Reference)

> Distinguishes **Confirmed** interactions observed directly in the video from **Inferred / Extended** behaviors required for a complete desktop app.

## 1. Confirmed Core Interactions (Directly Observed)

### `INT-01` — Complete a Task in `Today's tasks`
- **Trigger:** Click circular checkbox on a task row (`00:01.0`, `00:02.0`, `00:06.5`).
- **Immediate visual result:**
  - Task row disappears from `Open` list (transitions smoothly to `Done` list).
  - Header counters update: `Open N → N-1`, `Done M → M+1`.
  - Hero `Day plan` ring animates smoothly from old % to `round((doneTasks + doneHabits) / (totalTasks + totalHabits) * 100)`.
  - `Life Score` badge and `Plan done` % in the summary strip update live.
  - When `Open` hits `0`, card transitions to `You're all caught up` empty state with `+ New task` button (`00:07.0`).
- **Expected persistence:** Update task `completed = 1`, `completed_at = now()`; push reversible undo action.

### `INT-02` — Increment Water Tracker (`+`)
- **Trigger:** Click orange `+` button inside `Water` card (`00:03.5–00:04.0`).
- **Immediate visual result:**
  - Counter updates `5 / 8 glasses` → `6 / 8 glasses`.
  - Blue liquid height inside the glass SVG animates upward smoothly.
  - `Life Score` strip `Water` readout updates live.
  - Floating bottom-center toast appears: **`Water · 6 / 8 glasses`** + **`Undo`**.
- **Expected extension:** `−` decrements down to `0` (clamped); reaching `8 / 8` auto-checks the linked `Drink water` habit (consistent with Move's confirmed rule!).

### `INT-03` — Log Movement (`+10 min`) with Linked Habit Auto-Completion
- **Trigger:** Click orange **`+10 min`** pill button inside `Move` card (`00:05.0–00:06.0`).
- **Immediate visual result:**
  - `Move` ring animates `20 min` → `30 min` (fills to 100% arc).
  - **Cross-card side effect (confirmed):** `Daily habits` row **`Move for 30 min`** automatically toggles from unchecked to checked (`3 of 4 today` → `4 of 4 today`)!
  - `Day plan` ring animates (`78% → 89%`, matching `7/9 → 8/9`).
  - `Life Score` updates (`76 → 90`).
  - Floating bottom-center toast updates to: **`10 minutes logged`** + **`Undo`**.
- **Expected persistence:** Add `10` min to `daily_metrics.move_minutes`; evaluate habit auto-completion thresholds in a single DB transaction so Undo reverts **both** the minutes and the auto-checked habit atomically.

### `INT-04` — Undo Toast Action
- **Trigger:** Click **`Undo`** button on floating toast (`00:04.0–00:08.5`). *(Observed visible across route switch `Today` → `Insights` at `00:08.5`!)*
- **Expected behavior:**
  - Toast persists globally at app-shell level across tab switches until auto-dismissed (e.g., ~5–6 s) or clicked.
  - Clicking `Undo` atomically reverts the associated mutation (task status, water delta, or move minutes + auto-checked habit), refreshes derived KPIs, and dismisses the toast.

### `INT-05` — Primary Tab Navigation (`Today` ↔ `Insights`)
- **Trigger:** Click `Insights` (`00:08.25`) or `Today` (`00:10.25`) in the persistent top bar.
- **Immediate visual result:**
  - Active pill shifts immediately in top bar.
  - Content area transitions with a quick fade/stagger mount animation (`~150–250 ms`).
  - State completed in `Today` remains intact when returning from `Insights` (`00:11.0`).

---

## 2. Inferred / Expected Interactions on Visible Controls (Not Clicked in Video)

| Control | Screen | Expected Behavior |
|---|---|---|
| `Daily habits` matrix cell click | `SCR-01` | Toggle completion for that habit on that date (past 7 days + today). Updates `X of Y today`, `Day plan` ring, `Life Score`, and `Insights`. |
| `Water −` button | `SCR-01` | Decrement today's glass count by 1 (min 0), show toast with Undo. |
| `Sleep` bar / `+` click | `SCR-01` | Open quick popover to adjust sleep hours (0–16 h in 0.25/0.5 h steps) for today or selected day bar; updates `7.5 h` and bar height. |
| `Done` tab / `Open` tab in Tasks | `SCR-01` | Switch view between open and completed tasks (with ability to uncheck/restore done tasks). |
| `★` star icon on task row | `SCR-01` | Toggle `Top three` priority flag. |
| `Top three` pill filter | `SCR-01` | Filter `Today's tasks` card to show only starred Top 3 tasks. |
| `Review 4 overdue` link | `SCR-01` | Open overdue triage drawer/filter (Move to Today, Reschedule, Complete, or Delete). |
| `+ Add task` / `+ New task` | `SCR-01` | Inline quick input or modal creating a task scheduled for Today (optionally linked to a Goal). |
| `Schedule` 7-day strip (`Su 3`–`Sa 9`) | `SCR-01` | Select day to preview that day's schedule blocks, `NEXT` event, and free gaps; `< >` shifts week. |
| `Find free time` | `SCR-01` | Highlight open schedule windows and offer one-click scheduling of an open task into the gap. |
| `Open day` | `SCR-01` | Navigate to `Calendar` focused on the selected day. |
| `Plan my day` | `SCR-01` | Guided planning modal: review overdue, pick Top 3, estimate blocks, optionally slot tasks onto today's schedule. |
| `Quick capture` | `SCR-01` | Zero-friction capture modal to drop a task, note, habit check, or journal snippet. |
| `Daily review` | `SCR-01` | End-of-day reflection modal: review `Day plan %`, log journal prompt, roll over unfinished tasks to tomorrow. |
| `Plan completion · 7 days` card | `SCR-01` | Open 7-day breakdown or navigate to `Insights`. |
| `Journal` card `+` | `SCR-01` | Quick journal entry modal (mood/tags optional) saving to today's date; affects `Journal` axis on `Life areas` radar chart. |
| `Monthly balance` card `+` | `SCR-01` | Quick income/expense entry modal; updates monthly net balance. |
| `Goals` card `+` / row click | `SCR-01` | Open goal detail drawer showing linked tasks, manual progress override, and target date. |
| `Insights` `< >` / `This week` | `SCR-02` | Step backward/forward across calendar weeks (recomputes bars, radar, and `Week in review` for selected week). |
| `Weekly brief` / `Last full week >` | `SCR-02` | Open structured weekly summary report modal/drawer with printable/exportable markdown summary. |
| `+ Quick add` | Global | Unified launcher modal (`Task`, `Event`, `Habit`, `Journal`, `Expense/Income`, `Goal`). |
| Search icon (`Ctrl+K`) | Global | Command/search palette querying tasks, events, habits, goals, and journal entries via SQLite. |
| Theme toggle icon | Global | Toggle dark (default, warm obsidian) ↔ light theme; persist preference in `settings` table. |
| `• Demo · Open my plan` | Global | Switch cleanly between seeded **Demo Mode** database snapshot and user's personal plan workspace (with confirmation so data is never lost). |
| `AM` avatar badge | Global | Account/profile popover: user display name/initials, daily goals, backup/export, settings shortcut. |

---

## 3. Keyboard Shortcuts (Recommended for Desktop Craft)

| Shortcut | Action |
|---|---|
| `Ctrl+K` | Open global search / command palette |
| `Ctrl+N` | Open `+ Quick add` modal |
| `Ctrl+Z` | Trigger latest undo toast action (when not typing in an input) |
| `1`–`4` (with `Alt` or `Ctrl`) | Switch between `Today`, `Calendar`, `Tasks`, `Insights` |
| `Esc` | Close active modal, drawer, or popover |

## 4. Accessibility & Focus Behavior

- Every icon-only button (`+`, `−`, `🔍`, theme, menu arrows) requires `aria-label`.
- Task checkboxes, habit matrix buttons, and day-strip buttons are proper `<button>` elements with `aria-pressed` / `aria-checked`.
- Modals trap focus, restore focus on close, and close on `Esc`.
- Live region (`aria-live="polite"`) announces undo toasts and `Day plan` milestone updates (e.g., `100%`).
