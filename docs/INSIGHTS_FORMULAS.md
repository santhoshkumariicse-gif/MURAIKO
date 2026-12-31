# Insights Analytics Formulas — MURAIKO (Phase 3)

Every value on the `Insights` screen is calculated deterministically in [`electron/services/insightsService.ts`](../electron/services/insightsService.ts) directly from local SQLite source tables (`tasks`, `habits`, `habit_logs`, `daily_metrics`, `goals`, `journal_entries`, `focus_sessions`). Zero hardcoded chart numbers and zero redundant analytics tables exist.

## 1. Calendar Week & Future-Day Exclusion
- **Week boundaries:** Local `YYYY-MM-DD` calendar week respecting `settings.weekStartsOn` (`0` = Sunday, default matching the LifePilot 2027 reference; `1` = Monday).
- **Elapsed days:** For any selected week containing days after `referenceToday` (Demo: `2027-01-06`; Personal: device local today), days where `date > referenceToday` are marked `isFuture = true`, rendered as diagonally hatched bars, and **excluded** from denominators and averages.

## 2. Plan Completion (7-Day Bar Chart & Weekly KPI)
- **Daily completion:**
  - `done(d) = completedTasksScheduledOn(d) + completedActiveHabitsOn(d)`
  - `total(d) = totalTasksScheduledOn(d) + totalActiveHabits`
  - `percent(d) = total(d) > 0 ? round(done(d) / total(d) * 100) : null`
- **Weekly completion:**
  - `percent(week) = sum(total) > 0 ? round(sum(done) / sum(total) * 100) : null`
- **Delta vs. previous week:** Compares **the exact same elapsed weekday window** (e.g., Sun–Wed vs. prior Sun–Wed). Returns `null` when either week has zero planned items.

## 3. Life Areas (6-Axis Radar Chart)
All six axes evaluate strictly over the selected week's elapsed days (`d <= referenceToday`) and return `null` (rendered as **`—`**) when unmeasured:

| Axis | Formula | Returns `—` (`null`) when |
|---|---|---|
| **Tasks** | `round(tasksDone / tasksTotal * 100)` | `tasksTotal === 0` |
| **Habits** | `round(habitLogsDone / (activeHabits * elapsedDays) * 100)` | `activeHabits === 0` or `elapsedDays === 0` |
| **Move** | `round(sum(min(move_minutes, moveGoal)) / (moveGoal * moveLoggedDays) * 100)` | `moveLoggedDays === 0` |
| **Sleep** | `round(sum(min(sleep_hours, sleepGoal)) / (sleepGoal * sleepLoggedNights) * 100)` | `sleepLoggedNights === 0` |
| **Goals** | `round(mean(activeGoal.progressPercent))` (`manual_percent` when set, else linked task ratio) | No active goals with progress |
| **Journal** | `round(distinctJournalDays / elapsedDays * 100)` | No workspace activity yet or `elapsedDays === 0` |

*Note: Capping `Move` and `Sleep` per-day contributions at their respective daily goals prevents a single over-target day from hiding missed days.*

## 4. Completion Trend (6-Week Area Chart)
- Six consecutive calendar weeks ending on the selected week (`weekStart - 35d` .. `weekEnd`).
- Uses the exact same combined `done / total` ratio as Plan Completion, excluding future dates inside the current week.

## 5. Week in Review (`Local data` Highlights)
Up to 3 numbered highlights (`01`, `02`, `03`) are emitted strictly when backed by actual rows:
1. Best elapsed day (`date`, `done` of `total`, `%`)
2. Average sleep across logged nights (`hours`, `nights`)
3. Days meeting `moveGoalMinutes` target (`days` of `moveLoggedDays`)
4. Most consistent habit (fallback if fewer than 3 above)
5. Top active goal progress (fallback if fewer than 3 above)

## 6. Weekly Brief Modal
Displays only real aggregated SQLite values: combined completion %, delta vs prior same weekday window, tasks done/total, habit logs done/total, completed focus sessions & minutes, average sleep, move target days, journal days, top habit, and top goal. Missing dimensions show honest dashes/empty text instead of invented numbers.
