import type {
  AppSettings,
  GoalRecord,
  HabitRecord,
  PeekDayBar,
  ScheduleEvent,
  TaskRecord,
  TodaySnapshot,
} from '../types';
import {
  getCalendarWeek,
  getMonthPrefix,
  getRollingSevenDays,
  nowLocalTimestamp,
} from '../dates';
import { computeDayPlan, computeLifeScore, getInitials } from '../domain/calculations';
import { computeFreeTimeSlots } from '../domain/freeTime';
import type { AsyncDatabaseManager } from '../db/asyncDatabaseManager';

const DEFAULT_SETTINGS: AppSettings = {
  userName: '',
  userInitials: 'ME',
  theme: 'dark',
  language: 'en',
  waterGoalGlasses: 8,
  sleepGoalHours: 8,
  moveGoalMinutes: 30,
  currency: 'USD',
  weekStartsOn: 0,
  onboardingCompleted: false,
  privacyPolicyAcceptedVersion: null,
  privacyPolicyAcceptedAt: null,
};

function parseSetting<T>(raw: string | undefined, fallback: T): T {
  if (raw === undefined) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getSettingsAsync(dbManager: AsyncDatabaseManager): Promise<AppSettings> {
  const driver = await dbManager.getDriver();
  const rows = await driver.all<{ key: string; value: string }>('SELECT key, value FROM settings');
  const map = new Map(rows.map((r) => [r.key, r.value]));

  return {
    userName: parseSetting(map.get('userName'), DEFAULT_SETTINGS.userName),
    userInitials: parseSetting(map.get('userInitials'), DEFAULT_SETTINGS.userInitials),
    theme: parseSetting(map.get('theme'), DEFAULT_SETTINGS.theme),
    language: parseSetting(map.get('language'), DEFAULT_SETTINGS.language),
    waterGoalGlasses: parseSetting(map.get('waterGoalGlasses'), DEFAULT_SETTINGS.waterGoalGlasses),
    sleepGoalHours: parseSetting(map.get('sleepGoalHours'), DEFAULT_SETTINGS.sleepGoalHours),
    moveGoalMinutes: parseSetting(map.get('moveGoalMinutes'), DEFAULT_SETTINGS.moveGoalMinutes),
    currency: parseSetting(map.get('currency'), DEFAULT_SETTINGS.currency),
    weekStartsOn: parseSetting(map.get('weekStartsOn'), DEFAULT_SETTINGS.weekStartsOn),
    onboardingCompleted: parseSetting(
      map.get('onboardingCompleted'),
      DEFAULT_SETTINGS.onboardingCompleted,
    ),
    privacyPolicyAcceptedVersion: parseSetting(
      map.get('privacyPolicyAcceptedVersion'),
      DEFAULT_SETTINGS.privacyPolicyAcceptedVersion,
    ),
    privacyPolicyAcceptedAt: parseSetting(
      map.get('privacyPolicyAcceptedAt'),
      DEFAULT_SETTINGS.privacyPolicyAcceptedAt,
    ),
  };
}

export async function updateSettingsAsync(
  dbManager: AsyncDatabaseManager,
  patch: Partial<AppSettings>,
): Promise<AppSettings> {
  const driver = await dbManager.getDriver();
  const ts = nowLocalTimestamp();

  const entries: Array<[keyof AppSettings, unknown]> = Object.entries(patch).filter(
    ([, val]) => val !== undefined,
  ) as Array<[keyof AppSettings, unknown]>;

  if (patch.userName !== undefined) {
    const cleanName = patch.userName.trim().slice(0, 60);
    const idx = entries.findIndex(([k]) => k === 'userName');
    if (idx !== -1) entries[idx] = ['userName', cleanName];
    if (patch.userInitials === undefined) {
      entries.push(['userInitials', getInitials(cleanName)]);
    }
  }

  await driver.transaction(async () => {
    for (const [key, value] of entries) {
      await driver.run(
        `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
        [key, JSON.stringify(value), ts],
      );
    }
  });

  return getSettingsAsync(dbManager);
}

export interface RawTask {
  id: string;
  title: string;
  notes: string;
  scheduled_date: string | null;
  due_date: string | null;
  scheduled_time: string | null;
  duration_min: number | null;
  priority: 0 | 1;
  is_top_three: number;
  category?: string;
  goal_id: string | null;
  completed: number;
  completed_at: string | null;
  sort_order: number;
}

export function mapTask(r: RawTask): TaskRecord {
  const rawCat = r.category ?? 'Personal';
  const validCat = (['Personal', 'Work', 'Health', 'Learning', 'Travel', 'General'].includes(rawCat)
    ? rawCat
    : 'Personal') as TaskRecord['category'];
  return {
    id: r.id,
    title: r.title,
    notes: r.notes,
    scheduledDate: r.scheduled_date,
    dueDate: r.due_date,
    scheduledTime: r.scheduled_time,
    durationMin: r.duration_min,
    priority: r.priority,
    isTopThree: r.is_top_three === 1,
    category: validCat,
    goalId: r.goal_id,
    completed: r.completed === 1,
    completedAt: r.completed_at,
    sortOrder: r.sort_order,
  };
}

export async function getTodaySnapshotAsync(
  dbManager: AsyncDatabaseManager,
  date: string,
): Promise<TodaySnapshot> {
  const driver = await dbManager.getDriver();
  const settings = await getSettingsAsync(dbManager);
  const rollingDays = getRollingSevenDays(date);
  const weekDates = getCalendarWeek(date, settings.weekStartsOn);
  const monthPrefix = getMonthPrefix(date);

  const taskRows = await driver.all<RawTask>(
    'SELECT * FROM tasks WHERE scheduled_date = ? ORDER BY sort_order ASC, created_at ASC',
    [date],
  );
  const allTodayTasks = taskRows.map(mapTask);
  const open = allTodayTasks.filter((t) => !t.completed);
  const done = allTodayTasks.filter((t) => t.completed);

  const overdueRows = await driver.all<RawTask>(
    `SELECT * FROM tasks
     WHERE completed = 0 AND due_date IS NOT NULL AND due_date < ?
     ORDER BY due_date ASC, sort_order ASC`,
    [date],
  );
  const overdue = overdueRows.map(mapTask);

  const habitRows = await driver.all<{
    id: string;
    title: string;
    linked_metric: 'water' | 'move' | 'sleep' | 'journal' | null;
    target_threshold: number | null;
    active: number;
    sort_order: number;
  }>('SELECT * FROM habits WHERE active = 1 ORDER BY sort_order ASC, created_at ASC');

  const habitLogRows = await driver.all<{
    habit_id: string;
    log_date: string;
    completed: number;
    source: 'manual' | 'auto';
  }>('SELECT habit_id, log_date, completed, source FROM habit_logs WHERE log_date >= ? AND log_date <= ?', [
    rollingDays[0],
    rollingDays[6],
  ]);

  const logIndex = new Map<string, { completed: boolean; source: 'manual' | 'auto' }>();
  for (const row of habitLogRows) {
    logIndex.set(`${row.habit_id}::${row.log_date}`, {
      completed: row.completed === 1,
      source: row.source,
    });
  }

  const habits: HabitRecord[] = habitRows.map((h) => {
    const days = rollingDays.map((d) => {
      const hit = logIndex.get(`${h.id}::${d}`);
      return {
        date: d,
        completed: hit?.completed ?? false,
        source: hit?.source ?? 'manual',
      };
    });
    return {
      id: h.id,
      title: h.title,
      linkedMetric: h.linked_metric,
      targetThreshold: h.target_threshold,
      active: h.active === 1,
      sortOrder: h.sort_order,
      days,
      completedToday: days[days.length - 1]?.completed ?? false,
    };
  });

  const habitsDoneToday = habits.filter((h) => h.completedToday).length;

  const metricRows = await driver.all<{
    log_date: string;
    water_glasses: number;
    sleep_hours: number | null;
    move_minutes: number;
  }>('SELECT * FROM daily_metrics WHERE log_date >= ? AND log_date <= ?', [
    rollingDays[0],
    rollingDays[6],
  ]);
  const metricMap = new Map(metricRows.map((m) => [m.log_date, m]));
  const todayMetric = metricMap.get(date);
  const metrics = {
    logDate: date,
    waterGlasses: todayMetric?.water_glasses ?? 0,
    sleepHours: todayMetric?.sleep_hours ?? null,
    moveMinutes: todayMetric?.move_minutes ?? 0,
  };

  const sleepHistory = rollingDays.map((d) => ({
    date: d,
    hours: metricMap.get(d)?.sleep_hours ?? null,
  }));

  const goalRows = await driver.all<{
    id: string;
    title: string;
    description: string;
    category: string;
    target_value: number | null;
    current_value: number;
    unit: string;
    manual_percent: number | null;
    target_date: string | null;
    status: 'active' | 'completed' | 'archived';
    sort_order: number;
    linked_total: number;
    linked_done: number;
  }>(
    `SELECT g.*,
            COUNT(t.id) AS linked_total,
            SUM(CASE WHEN t.completed = 1 THEN 1 ELSE 0 END) AS linked_done
     FROM goals g
     LEFT JOIN tasks t ON t.goal_id = g.id
     WHERE g.status = 'active'
     GROUP BY g.id
     ORDER BY g.sort_order ASC, g.created_at ASC`,
  );

  const goals: GoalRecord[] = goalRows.map((g) => {
    const linkedDone = g.linked_done ?? 0;
    const progressPercent =
      g.manual_percent !== null
        ? Math.round(g.manual_percent)
        : g.linked_total > 0
          ? Math.round((linkedDone / g.linked_total) * 100)
          : 0;
    return {
      id: g.id,
      title: g.title,
      description: g.description,
      category: g.category,
      targetValue: g.target_value,
      currentValue: g.current_value,
      unit: g.unit,
      manualPercent: g.manual_percent,
      targetDate: g.target_date,
      status: g.status,
      sortOrder: g.sort_order,
      linkedTotal: g.linked_total,
      linkedDone,
      progressPercent,
    };
  });

  const eventRows = await driver.all<{
    id: string;
    title: string;
    event_date: string;
    start_time: string;
    duration_min: number;
    category: ScheduleEvent['category'];
    notes: string;
    task_id: string | null;
  }>('SELECT * FROM schedule_events WHERE event_date = ? ORDER BY start_time ASC', [date]);

  const events: ScheduleEvent[] = eventRows.map((e) => ({
    id: e.id,
    title: e.title,
    eventDate: e.event_date,
    startTime: e.start_time,
    durationMin: e.duration_min,
    category: e.category,
    notes: e.notes,
    taskId: e.task_id,
  }));

  const freeTimeSlots = computeFreeTimeSlots(events);

  const weekEventDates = (
    await driver.all<{ event_date: string }>(
      'SELECT DISTINCT event_date FROM schedule_events WHERE event_date >= ? AND event_date <= ?',
      [weekDates[0], weekDates[6]],
    )
  ).map((r) => r.event_date);

  const dayPlan = computeDayPlan({
    doneTasks: done.length,
    totalTasks: allTodayTasks.length,
    doneHabits: habitsDoneToday,
    totalHabits: habits.length,
  });

  const lifeScore = computeLifeScore({
    dayPlanPercent: dayPlan.percent,
    waterGlasses: metrics.waterGlasses,
    waterGoalGlasses: settings.waterGoalGlasses,
    moveMinutes: metrics.moveMinutes,
    moveGoalMinutes: settings.moveGoalMinutes,
    sleepHours: metrics.sleepHours,
    sleepGoalHours: settings.sleepGoalHours,
  });

  const rollingTaskStats = await driver.all<{
    scheduled_date: string;
    total: number;
    done: number;
  }>(
    `SELECT scheduled_date,
            COUNT(*) AS total,
            SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) AS done
     FROM tasks
     WHERE scheduled_date >= ? AND scheduled_date <= ?
     GROUP BY scheduled_date`,
    [rollingDays[0], rollingDays[6]],
  );
  const taskStatMap = new Map(rollingTaskStats.map((r) => [r.scheduled_date, r]));

  let weekDone = 0;
  let weekTotal = 0;
  const peekDays: PeekDayBar[] = rollingDays.map((d) => {
    const hDone = habitRows.filter((h) => logIndex.get(`${h.id}::${d}`)?.completed).length;
    const hTotal = habitRows.length;
    const tStat = taskStatMap.get(d);
    const tDone = tStat?.done ?? 0;
    const tTotal = tStat?.total ?? 0;
    const combinedDone = hDone + tDone;
    const combinedTotal = hTotal + tTotal;
    weekDone += combinedDone;
    weekTotal += combinedTotal;
    return {
      date: d,
      done: combinedDone,
      total: combinedTotal,
      percent: combinedTotal > 0 ? Math.round((combinedDone / combinedTotal) * 100) : 0,
    };
  });

  const journalRow = await driver.get<{ cnt: number; title: string | null; body: string | null }>(
    `SELECT COUNT(*) AS cnt,
            (SELECT title FROM journal_entries WHERE entry_date = ? ORDER BY created_at DESC LIMIT 1) AS title,
            (SELECT body FROM journal_entries WHERE entry_date = ? ORDER BY created_at DESC LIMIT 1) AS body
     FROM journal_entries WHERE entry_date = ?`,
    [date, date, date],
  );

  const balanceRow = await driver.get<{ net: number | null }>(
    `SELECT SUM(CASE WHEN type = 'income' THEN amount_cents ELSE -amount_cents END) AS net
     FROM transactions
     WHERE substr(txn_date, 1, 7) = ?`,
    [monthPrefix],
  );

  return {
    workspace: dbManager.getWorkspace(),
    date,
    settings,
    dayPlan,
    lifeScore,
    tasks: {
      open,
      done,
      overdue,
      overdueCount: overdue.length,
    },
    habits,
    habitsDoneToday,
    metrics,
    sleepHistory,
    goals,
    events,
    freeTimeSlots,
    weekDates,
    eventDatesInWeek: weekEventDates,
    peek: {
      weekStart: rollingDays[0],
      weekEnd: rollingDays[6],
      weekDone,
      weekTotal,
      days: peekDays,
      journalEntriesToday: journalRow?.cnt ?? 0,
      latestJournalTitle: journalRow?.title || journalRow?.body?.slice(0, 60) || '',
      monthlyBalanceCents: balanceRow?.net ?? 0,
    },
  };
}
