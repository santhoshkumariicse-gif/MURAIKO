import type {
  InsightsDayBar,
  InsightsSnapshot,
  LifeAreaPoint,
  ReviewHighlight,
  TrendWeekPoint,
  WeeklyBriefSummary,
} from '../../shared/types';
import { addDays, getCalendarWeek } from '../../shared/dates';
import type { DatabaseManager } from '../db/databaseManager';
import { getSettings } from './todayService';

interface HabitMeta {
  id: string;
  title: string;
}

interface DayTaskRow {
  scheduled_date: string;
  total: number;
  done: number;
}

interface DayMetricRow {
  log_date: string;
  water_glasses: number;
  sleep_hours: number | null;
  move_minutes: number;
}

function roundPct(num: number, den: number): number | null {
  if (den <= 0) return null;
  return Math.round((num / den) * 100);
}

function buildWeekBrief(
  weekDates: string[],
  referenceToday: string,
  prevWeekDates: string[],
  habits: HabitMeta[],
  taskByDate: Map<string, DayTaskRow>,
  habitLogsByKey: Set<string>,
  metricsByDate: Map<string, DayMetricRow>,
  journalDates: Set<string>,
  focusByDate: Map<string, { sessions: number; minutes: number }>,
  sleepGoalHours: number,
  moveGoalMinutes: number,
  topGoal: { title: string; percent: number } | null,
): {
  brief: WeeklyBriefSummary;
  days: InsightsDayBar[];
  elapsedDates: string[];
  prevSameWindowPct: number | null;
  avgSleep: number | null;
} {
  const elapsedDates = weekDates.filter((d) => d <= referenceToday);

  let totalDone = 0;
  let totalPlanned = 0;
  let tasksDone = 0;
  let tasksTotal = 0;
  let habitLogsDone = 0;
  let habitLogsTotal = 0;
  let focusSessions = 0;
  let focusMinutes = 0;
  let sleepSum = 0;
  let sleepNights = 0;
  let moveTargetDays = 0;
  let journalDays = 0;

  const days: InsightsDayBar[] = weekDates.map((d) => {
    const isFuture = d > referenceToday;
    const isToday = d === referenceToday;

    if (isFuture) {
      return { date: d, done: 0, total: 0, percent: null, isFuture: true, isToday: false };
    }

    const tRow = taskByDate.get(d);
    const tDone = tRow?.done ?? 0;
    const tTotal = tRow?.total ?? 0;

    let hDone = 0;
    for (const h of habits) {
      if (habitLogsByKey.has(`${h.id}::${d}`)) {
        hDone += 1;
      }
    }
    const hTotal = habits.length;

    const done = tDone + hDone;
    const total = tTotal + hTotal;

    tasksDone += tDone;
    tasksTotal += tTotal;
    habitLogsDone += hDone;
    habitLogsTotal += hTotal;
    totalDone += done;
    totalPlanned += total;

    const metric = metricsByDate.get(d);
    if (metric?.sleep_hours !== null && metric?.sleep_hours !== undefined) {
      sleepSum += metric.sleep_hours;
      sleepNights += 1;
    }
    if (metric && metric.move_minutes >= moveGoalMinutes) {
      moveTargetDays += 1;
    }
    if (journalDates.has(d)) {
      journalDays += 1;
    }

    const foc = focusByDate.get(d);
    if (foc) {
      focusSessions += foc.sessions;
      focusMinutes += foc.minutes;
    }

    return {
      date: d,
      done,
      total,
      percent: roundPct(done, total),
      isFuture: false,
      isToday,
    };
  });

  // Same weekday window comparison vs previous week
  let prevDone = 0;
  let prevTotal = 0;
  const compareCount = elapsedDates.length > 0 ? elapsedDates.length : 7;
  for (let i = 0; i < compareCount; i += 1) {
    const pd = prevWeekDates[i];
    if (!pd) continue;
    const tRow = taskByDate.get(pd);
    prevDone += tRow?.done ?? 0;
    prevTotal += tRow?.total ?? 0;
    for (const h of habits) {
      if (habitLogsByKey.has(`${h.id}::${pd}`)) prevDone += 1;
    }
    prevTotal += habits.length;
  }

  const completionPercent = roundPct(totalDone, totalPlanned);
  const prevSameWindowPct = roundPct(prevDone, prevTotal);
  const deltaPts =
    completionPercent !== null && prevSameWindowPct !== null
      ? completionPercent - prevSameWindowPct
      : null;

  // Most consistent habit in elapsed days
  let topHabitTitle: string | null = null;
  let topHabitCount = 0;
  if (elapsedDates.length > 0) {
    for (const h of habits) {
      let c = 0;
      for (const d of elapsedDates) {
        if (habitLogsByKey.has(`${h.id}::${d}`)) c += 1;
      }
      if (c > topHabitCount) {
        topHabitCount = c;
        topHabitTitle = h.title;
      }
    }
  }

  const avgSleep = sleepNights > 0 ? Number((sleepSum / sleepNights).toFixed(2)) : null;

  // Suppress unused param lint cleanly (goal used in radar helper)
  void sleepGoalHours;

  return {
    brief: {
      weekStart: weekDates[0],
      weekEnd: weekDates[6],
      completionPercent,
      doneCount: totalDone,
      totalCount: totalPlanned,
      deltaPts,
      tasksDone,
      tasksTotal,
      habitLogsDone,
      habitLogsTotal,
      focusSessions,
      focusMinutes,
      avgSleepHours: avgSleep,
      sleepNights,
      moveTargetDays,
      elapsedDays: elapsedDates.length,
      journalDays,
      topHabitTitle,
      topHabitCount,
      topGoalTitle: topGoal?.title ?? null,
      topGoalPercent: topGoal?.percent ?? null,
    },
    days,
    elapsedDates,
    prevSameWindowPct,
    avgSleep,
  };
}

/**
 * Computes all Phase 3 Insights analytics directly from SQLite source tables.
 * Zero hardcoded chart values; zero redundant analytics tables.
 *
 * Documented Life Areas formulas (evaluated over elapsed days of selected week):
 *   - Tasks:   completedTasks / totalTasks * 100 (null if 0 scheduled)
 *   - Habits:  completedHabitLogs / (activeHabits * elapsedDays) * 100 (null if 0 active/elapsed)
 *   - Move:    sum(min(moveMinutes, moveGoal)) / (moveGoal * loggedMoveDays) * 100 (null if 0 logged)
 *   - Sleep:   sum(min(sleepHours, sleepGoal)) / (sleepGoal * loggedSleepNights) * 100 (null if 0 logged)
 *   - Goals:   average(progressPercent across active goals) (null if 0 active goals)
 *   - Journal: distinctDaysWithEntry / elapsedDays * 100 (null if no entries anywhere in workspace & 0 elapsed)
 */
export function getInsightsSnapshot(
  dbManager: DatabaseManager,
  weekAnchorDate: string,
  referenceToday: string,
): InsightsSnapshot {
  const driver = dbManager.getDriver();
  const settings = getSettings(dbManager);

  const weekDates = getCalendarWeek(weekAnchorDate, settings.weekStartsOn);
  const weekStart = weekDates[0];
  const weekEnd = weekDates[6];
  const currentWeekDates = getCalendarWeek(referenceToday, settings.weekStartsOn);
  const isCurrentWeek = weekStart === currentWeekDates[0];

  const prevWeekDates = getCalendarWeek(addDays(weekStart, -7), settings.weekStartsOn);
  const lastFullWeekDates = getCalendarWeek(addDays(currentWeekDates[0], -7), settings.weekStartsOn);

  // Build 6-week trend window ending on the selected week
  const trendWeekStarts = Array.from({ length: 6 }, (_, idx) =>
    addDays(weekStart, (idx - 5) * 7),
  );
  const earliestNeeded =
    trendWeekStarts[0] < lastFullWeekDates[0] ? trendWeekStarts[0] : lastFullWeekDates[0];
  const latestNeeded = weekEnd > lastFullWeekDates[6] ? weekEnd : lastFullWeekDates[6];

  const habits = driver.all<HabitMeta>(
    'SELECT id, title FROM habits WHERE active = 1 ORDER BY sort_order ASC, created_at ASC',
  );

  const taskRows = driver.all<DayTaskRow>(
    `SELECT scheduled_date,
            COUNT(*) AS total,
            SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) AS done
     FROM tasks
     WHERE scheduled_date IS NOT NULL
       AND scheduled_date >= ? AND scheduled_date <= ?
     GROUP BY scheduled_date`,
    [earliestNeeded, latestNeeded],
  );
  const taskByDate = new Map(taskRows.map((r) => [r.scheduled_date, r]));

  const habitLogRows = driver.all<{ habit_id: string; log_date: string }>(
    `SELECT habit_id, log_date FROM habit_logs
     WHERE completed = 1 AND log_date >= ? AND log_date <= ?`,
    [earliestNeeded, latestNeeded],
  );
  const habitLogsByKey = new Set(habitLogRows.map((r) => `${r.habit_id}::${r.log_date}`));

  const metricRows = driver.all<DayMetricRow>(
    `SELECT log_date, water_glasses, sleep_hours, move_minutes
     FROM daily_metrics
     WHERE log_date >= ? AND log_date <= ?`,
    [earliestNeeded, latestNeeded],
  );
  const metricsByDate = new Map(metricRows.map((r) => [r.log_date, r]));

  const journalRows = driver.all<{ entry_date: string }>(
    `SELECT DISTINCT entry_date FROM journal_entries
     WHERE entry_date >= ? AND entry_date <= ?`,
    [earliestNeeded, latestNeeded],
  );
  const journalDates = new Set(journalRows.map((r) => r.entry_date));

  const focusRows = driver.all<{ day: string; sessions: number; minutes: number }>(
    `SELECT substr(started_at, 1, 10) AS day,
            COUNT(*) AS sessions,
            SUM(duration_min) AS minutes
     FROM focus_sessions
     WHERE status = 'completed'
       AND substr(started_at, 1, 10) >= ?
       AND substr(started_at, 1, 10) <= ?
     GROUP BY substr(started_at, 1, 10)`,
    [earliestNeeded, latestNeeded],
  );
  const focusByDate = new Map(
    focusRows.map((r) => [r.day, { sessions: r.sessions, minutes: r.minutes ?? 0 }]),
  );

  // Active goals (manual_percent override or linked task rollup)
  const goalRows = driver.all<{
    title: string;
    manual_percent: number | null;
    linked_total: number;
    linked_done: number;
  }>(
    `SELECT g.title, g.manual_percent,
            COUNT(t.id) AS linked_total,
            SUM(CASE WHEN t.completed = 1 THEN 1 ELSE 0 END) AS linked_done
     FROM goals g
     LEFT JOIN tasks t ON t.goal_id = g.id
     WHERE g.status = 'active'
     GROUP BY g.id
     ORDER BY g.sort_order ASC, g.created_at ASC`,
  );
  const goalPercents = goalRows
    .map((g) => {
      if (g.manual_percent !== null) return Math.round(g.manual_percent);
      if (g.linked_total > 0) return Math.round(((g.linked_done ?? 0) / g.linked_total) * 100);
      return null;
    })
    .filter((v): v is number => v !== null);

  const topGoal =
    goalRows.length > 0 && goalPercents.length > 0
      ? goalRows
          .map((g) => ({
            title: g.title,
            percent:
              g.manual_percent !== null
                ? Math.round(g.manual_percent)
                : g.linked_total > 0
                  ? Math.round(((g.linked_done ?? 0) / g.linked_total) * 100)
                  : -1,
          }))
          .sort((a, b) => b.percent - a.percent)[0]
      : null;

  const selectedRes = buildWeekBrief(
    weekDates,
    referenceToday,
    prevWeekDates,
    habits,
    taskByDate,
    habitLogsByKey,
    metricsByDate,
    journalDates,
    focusByDate,
    settings.sleepGoalHours,
    settings.moveGoalMinutes,
    topGoal && topGoal.percent >= 0 ? topGoal : null,
  );

  const lastFullPrevDates = getCalendarWeek(addDays(lastFullWeekDates[0], -7), settings.weekStartsOn);
  const lastFullRes = buildWeekBrief(
    lastFullWeekDates,
    referenceToday,
    lastFullPrevDates,
    habits,
    taskByDate,
    habitLogsByKey,
    metricsByDate,
    journalDates,
    focusByDate,
    settings.sleepGoalHours,
    settings.moveGoalMinutes,
    topGoal && topGoal.percent >= 0 ? topGoal : null,
  );

  // 6-axis Life Areas radar calculations (null when unmeasured!)
  const { elapsedDates, brief } = selectedRes;
  let moveCappedSum = 0;
  let moveLoggedDays = 0;
  let sleepCappedSum = 0;
  let sleepLoggedNights = 0;

  for (const d of elapsedDates) {
    const m = metricsByDate.get(d);
    if (m) {
      moveCappedSum += Math.min(m.move_minutes, settings.moveGoalMinutes);
      moveLoggedDays += 1;
      if (m.sleep_hours !== null) {
        sleepCappedSum += Math.min(m.sleep_hours, settings.sleepGoalHours);
        sleepLoggedNights += 1;
      }
    }
  }

  const goalsAvgPct =
    goalPercents.length > 0
      ? Math.round(goalPercents.reduce((a, b) => a + b, 0) / goalPercents.length)
      : null;

  const hasAnyWorkspaceActivity =
    brief.totalCount > 0 ||
    moveLoggedDays > 0 ||
    sleepLoggedNights > 0 ||
    brief.journalDays > 0 ||
    goalPercents.length > 0 ||
    taskRows.length > 0 ||
    habitLogRows.length > 0 ||
    journalRows.length > 0;

  const lifeAreas: LifeAreaPoint[] = [
    {
      key: 'tasks',
      percent: roundPct(brief.tasksDone, brief.tasksTotal),
      numerator: brief.tasksDone,
      denominator: brief.tasksTotal,
    },
    {
      key: 'habits',
      percent: roundPct(brief.habitLogsDone, brief.habitLogsTotal),
      numerator: brief.habitLogsDone,
      denominator: brief.habitLogsTotal,
    },
    {
      key: 'move',
      percent:
        moveLoggedDays > 0
          ? roundPct(moveCappedSum, settings.moveGoalMinutes * moveLoggedDays)
          : null,
      numerator: Math.round(moveCappedSum),
      denominator: settings.moveGoalMinutes * moveLoggedDays,
    },
    {
      key: 'sleep',
      percent:
        sleepLoggedNights > 0
          ? roundPct(sleepCappedSum, settings.sleepGoalHours * sleepLoggedNights)
          : null,
      numerator: Number(sleepCappedSum.toFixed(1)),
      denominator: settings.sleepGoalHours * sleepLoggedNights,
    },
    {
      key: 'goals',
      percent: goalsAvgPct,
      numerator: goalPercents.length,
      denominator: goalRows.length,
    },
    {
      key: 'journal',
      percent:
        hasAnyWorkspaceActivity && elapsedDates.length > 0
          ? roundPct(brief.journalDays, elapsedDates.length)
          : null,
      numerator: brief.journalDays,
      denominator: elapsedDates.length,
    },
  ];

  // 6-week Completion Trend aggregation
  const trend: TrendWeekPoint[] = trendWeekStarts.map((ws) => {
    const we = addDays(ws, 6);
    let done = 0;
    let total = 0;
    for (let i = 0; i < 7; i += 1) {
      const d = addDays(ws, i);
      if (d > referenceToday) continue;
      const tRow = taskByDate.get(d);
      done += tRow?.done ?? 0;
      total += tRow?.total ?? 0;
      for (const h of habits) {
        if (habitLogsByKey.has(`${h.id}::${d}`)) done += 1;
      }
      total += habits.length;
    }
    return {
      weekStart: ws,
      weekEnd: we,
      done,
      total,
      percent: roundPct(done, total),
      isCurrent: ws === currentWeekDates[0],
    };
  });

  // Deterministic Week in review highlights (ONLY included when supported by real data!)
  const candidates: Array<{ messageKey: string; messageParams: Record<string, string | number> }> = [];

  const bestDay = selectedRes.days
    .filter((d) => !d.isFuture && d.total > 0 && d.percent !== null)
    .sort((a, b) => (b.percent ?? 0) - (a.percent ?? 0) || b.done - a.done)[0];
  if (bestDay) {
    candidates.push({
      messageKey: 'insights.highlightBestDay',
      messageParams: {
        date: bestDay.date,
        done: bestDay.done,
        total: bestDay.total,
        percent: bestDay.percent ?? 0,
      },
    });
  }

  if (brief.avgSleepHours !== null && brief.sleepNights > 0) {
    candidates.push({
      messageKey: 'insights.highlightSleep',
      messageParams: {
        hours: brief.avgSleepHours.toFixed(2),
        nights: brief.sleepNights,
      },
    });
  }

  if (moveLoggedDays > 0) {
    candidates.push({
      messageKey: 'insights.highlightMove',
      messageParams: {
        days: brief.moveTargetDays,
        total: moveLoggedDays,
        goal: settings.moveGoalMinutes,
      },
    });
  }

  if (brief.topHabitTitle && brief.topHabitCount > 0 && elapsedDates.length > 0) {
    candidates.push({
      messageKey: 'insights.highlightHabit',
      messageParams: {
        habit: brief.topHabitTitle,
        days: brief.topHabitCount,
        total: elapsedDates.length,
      },
    });
  }

  if (topGoal && topGoal.percent >= 0) {
    candidates.push({
      messageKey: 'insights.highlightGoal',
      messageParams: {
        goal: topGoal.title,
        percent: topGoal.percent,
      },
    });
  }

  const highlights: ReviewHighlight[] = candidates.slice(0, 3).map((c, idx) => ({
    id: `hl-${idx + 1}`,
    number: (`0${idx + 1}` as '01' | '02' | '03'),
    messageKey: c.messageKey,
    messageParams: c.messageParams,
  }));

  return {
    workspace: dbManager.getWorkspace(),
    referenceToday,
    weekStart,
    weekEnd,
    isCurrentWeek,
    hasAnyData: hasAnyWorkspaceActivity,
    futureDaysExcluded: selectedRes.days.some((d) => d.isFuture),
    planCompletion: {
      done: brief.doneCount,
      total: brief.totalCount,
      percent: brief.completionPercent,
      deltaVsLastWeekPts: brief.deltaPts,
      days: selectedRes.days,
    },
    lastFullWeek: {
      weekStart: lastFullWeekDates[0],
      weekEnd: lastFullWeekDates[6],
      done: lastFullRes.brief.doneCount,
      total: lastFullRes.brief.totalCount,
      percent: lastFullRes.brief.completionPercent,
    },
    lifeAreas,
    trend,
    highlights,
    weeklyBrief: brief,
    lastFullWeekBrief: lastFullRes.brief,
  };
}
