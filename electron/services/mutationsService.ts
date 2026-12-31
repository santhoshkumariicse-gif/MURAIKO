import crypto from 'node:crypto';
import type { EventCategory, MutationResult, TaskCategory, TodaySnapshot } from '../../shared/types';
import { nowLocalTimestamp } from '../../shared/dates';
import type { DatabaseManager } from '../db/databaseManager';
import { getSettings, getTodaySnapshot } from './todayService';
import type { UndoManager } from './undoManager';

interface HabitLogSnapshot {
  habit_id: string;
  log_date: string;
  completed: number;
  source: 'manual' | 'auto';
  updated_at: string;
}

interface DailyMetricsSnapshot {
  log_date: string;
  water_glasses: number;
  sleep_hours: number | null;
  move_minutes: number;
  updated_at: string;
}

function captureHabitLog(
  dbManager: DatabaseManager,
  habitId: string,
  logDate: string,
): HabitLogSnapshot | undefined {
  return dbManager
    .getDriver()
    .get<HabitLogSnapshot>('SELECT * FROM habit_logs WHERE habit_id = ? AND log_date = ?', [
      habitId,
      logDate,
    ]);
}

function restoreHabitLog(
  dbManager: DatabaseManager,
  habitId: string,
  logDate: string,
  prev: HabitLogSnapshot | undefined,
): void {
  const driver = dbManager.getDriver();
  if (!prev) {
    driver.run('DELETE FROM habit_logs WHERE habit_id = ? AND log_date = ?', [habitId, logDate]);
    return;
  }
  driver.run(
    `INSERT INTO habit_logs (habit_id, log_date, completed, source, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(habit_id, log_date) DO UPDATE SET
       completed = excluded.completed,
       source = excluded.source,
       updated_at = excluded.updated_at`,
    [prev.habit_id, prev.log_date, prev.completed, prev.source, prev.updated_at],
  );
}

function restoreMetrics(
  dbManager: DatabaseManager,
  logDate: string,
  prev: DailyMetricsSnapshot | undefined,
): void {
  const driver = dbManager.getDriver();
  if (!prev) {
    driver.run('DELETE FROM daily_metrics WHERE log_date = ?', [logDate]);
    return;
  }
  driver.run(
    `INSERT INTO daily_metrics (log_date, water_glasses, sleep_hours, move_minutes, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(log_date) DO UPDATE SET
       water_glasses = excluded.water_glasses,
       sleep_hours = excluded.sleep_hours,
       move_minutes = excluded.move_minutes,
       updated_at = excluded.updated_at`,
    [prev.log_date, prev.water_glasses, prev.sleep_hours, prev.move_minutes, prev.updated_at],
  );
}

function syncLinkedHabitsForMetric(
  dbManager: DatabaseManager,
  metric: 'water' | 'move' | 'journal',
  logDate: string,
  currentValue: number,
  defaultThreshold: number,
): Array<{ habitId: string; prev: HabitLogSnapshot | undefined; autoChangedTo?: 0 | 1 }> {
  const driver = dbManager.getDriver();
  const ts = nowLocalTimestamp();
  const linked = driver.all<{ id: string; target_threshold: number | null }>(
    'SELECT id, target_threshold FROM habits WHERE active = 1 AND linked_metric = ?',
    [metric],
  );

  const changes: Array<{ habitId: string; prev: HabitLogSnapshot | undefined; autoChangedTo?: 0 | 1 }> = [];

  for (const h of linked) {
    const threshold = h.target_threshold ?? defaultThreshold;
    const prev = captureHabitLog(dbManager, h.id, logDate);

    if (currentValue >= threshold && (!prev || prev.completed === 0)) {
      driver.run(
        `INSERT INTO habit_logs (habit_id, log_date, completed, source, updated_at)
         VALUES (?, ?, 1, 'auto', ?)
         ON CONFLICT(habit_id, log_date) DO UPDATE SET
           completed = 1,
           source = 'auto',
           updated_at = excluded.updated_at`,
        [h.id, logDate, ts],
      );
      changes.push({ habitId: h.id, prev, autoChangedTo: 1 });
    } else if (currentValue < threshold && prev && prev.completed === 1 && prev.source === 'auto') {
      driver.run('DELETE FROM habit_logs WHERE habit_id = ? AND log_date = ?', [h.id, logDate]);
      changes.push({ habitId: h.id, prev, autoChangedTo: 0 });
    }
  }

  return changes;
}

export function createTask(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: {
    date: string;
    title: string;
    notes?: string;
    scheduledDate?: string | null;
    dueDate?: string | null;
    scheduledTime?: string | null;
    durationMin?: number | null;
    priority?: 0 | 1;
    category?: TaskCategory;
    isTopThree?: boolean;
    goalId?: string | null;
  },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const id = `task-${crypto.randomUUID()}`;
  const ts = nowLocalTimestamp();
  const schedDate = input.scheduledDate === undefined ? input.date : input.scheduledDate;
  const dueDate = input.dueDate === undefined ? schedDate : input.dueDate;
  const category = input.category ?? 'Personal';
  const priority = input.priority ?? (input.isTopThree ? 1 : 0);
  const maxOrder = schedDate
    ? (driver.get<{ max_o: number | null }>(
        'SELECT MAX(sort_order) AS max_o FROM tasks WHERE scheduled_date = ?',
        [schedDate],
      )?.max_o ?? -1)
    : 0;

  driver.run(
    `INSERT INTO tasks
     (id, title, notes, scheduled_date, due_date, scheduled_time, duration_min, priority, is_top_three, category, goal_id, completed, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
    [
      id,
      input.title,
      input.notes ?? '',
      schedDate,
      dueDate,
      input.scheduledTime ?? null,
      input.durationMin ?? null,
      priority,
      input.isTopThree ? 1 : 0,
      category,
      input.goalId ?? null,
      maxOrder + 1,
      ts,
      ts,
    ],
  );

  const token = undoManager.record(workspace, () => {
    driver.run('DELETE FROM tasks WHERE id = ?', [id]);
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: { token, messageKey: 'toast.taskAdded', messageParams: { title: input.title } },
  };
}

export function updateTask(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: {
    date: string;
    id: string;
    title?: string;
    notes?: string;
    scheduledDate?: string | null;
    dueDate?: string | null;
    scheduledTime?: string | null;
    durationMin?: number | null;
    priority?: 0 | 1;
    category?: TaskCategory;
    isTopThree?: boolean;
    goalId?: string | null;
  },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const prev = driver.get<Record<string, string | number | null>>(
    'SELECT * FROM tasks WHERE id = ?',
    [input.id],
  );
  if (!prev) {
    return { snapshot: getTodaySnapshot(dbManager, input.date) };
  }

  const ts = nowLocalTimestamp();
  const nextIsTop = input.isTopThree !== undefined ? (input.isTopThree ? 1 : 0) : (prev.is_top_three as number);
  const nextPriority =
    input.priority !== undefined
      ? input.priority
      : input.isTopThree !== undefined
        ? (input.isTopThree ? 1 : 0)
        : (prev.priority as number);

  driver.run(
    `UPDATE tasks SET
       title = ?,
       notes = ?,
       scheduled_date = ?,
       due_date = ?,
       scheduled_time = ?,
       duration_min = ?,
       is_top_three = ?,
       priority = ?,
       category = ?,
       goal_id = ?,
       updated_at = ?
     WHERE id = ?`,
    [
      input.title ?? (prev.title as string),
      input.notes ?? (prev.notes as string),
      input.scheduledDate !== undefined ? input.scheduledDate : (prev.scheduled_date as string | null),
      input.dueDate !== undefined ? input.dueDate : (prev.due_date as string | null),
      input.scheduledTime !== undefined ? input.scheduledTime : (prev.scheduled_time as string | null),
      input.durationMin !== undefined ? input.durationMin : (prev.duration_min as number | null),
      nextIsTop,
      nextPriority,
      input.category ?? ((prev.category as string | null) ?? 'Personal'),
      input.goalId !== undefined ? input.goalId : (prev.goal_id as string | null),
      ts,
      input.id,
    ],
  );

  const token = undoManager.record(workspace, () => {
    driver.run(
      `UPDATE tasks SET
         title = ?, notes = ?, scheduled_date = ?, due_date = ?,
         scheduled_time = ?, duration_min = ?, is_top_three = ?,
         priority = ?, category = ?, goal_id = ?, updated_at = ?
       WHERE id = ?`,
      [
        prev.title,
        prev.notes,
        prev.scheduled_date,
        prev.due_date,
        prev.scheduled_time,
        prev.duration_min,
        prev.is_top_three,
        prev.priority,
        prev.category ?? 'Personal',
        prev.goal_id,
        prev.updated_at,
        input.id,
      ],
    );
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: { token, messageKey: 'toast.taskUpdated' },
  };
}

export function toggleTask(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: { date: string; id: string },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const prev = driver.get<{
    id: string;
    title: string;
    completed: number;
    completed_at: string | null;
    updated_at: string;
  }>('SELECT id, title, completed, completed_at, updated_at FROM tasks WHERE id = ?', [input.id]);

  if (!prev) {
    return { snapshot: getTodaySnapshot(dbManager, input.date) };
  }

  const nextCompleted = prev.completed === 1 ? 0 : 1;
  const ts = nowLocalTimestamp();
  const nextCompletedAt = nextCompleted === 1 ? ts : null;

  driver.run(
    'UPDATE tasks SET completed = ?, completed_at = ?, updated_at = ? WHERE id = ?',
    [nextCompleted, nextCompletedAt, ts, input.id],
  );

  const token = undoManager.record(workspace, () => {
    driver.run(
      'UPDATE tasks SET completed = ?, completed_at = ?, updated_at = ? WHERE id = ?',
      [prev.completed, prev.completed_at, prev.updated_at, prev.id],
    );
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: {
      token,
      messageKey: nextCompleted === 1 ? 'toast.taskCompleted' : 'toast.taskReopened',
      messageParams: { title: prev.title },
    },
  };
}

export function deleteTask(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: { date: string; id: string },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const prev = driver.get<Record<string, string | number | null>>(
    'SELECT * FROM tasks WHERE id = ?',
    [input.id],
  );
  if (!prev) {
    return { snapshot: getTodaySnapshot(dbManager, input.date) };
  }

  driver.run('DELETE FROM tasks WHERE id = ?', [input.id]);

  const token = undoManager.record(workspace, () => {
    driver.run(
      `INSERT OR REPLACE INTO tasks
       (id, title, notes, scheduled_date, due_date, scheduled_time, duration_min, priority, is_top_three, category, goal_id, completed, completed_at, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        prev.id,
        prev.title,
        prev.notes,
        prev.scheduled_date,
        prev.due_date,
        prev.scheduled_time,
        prev.duration_min,
        prev.priority,
        prev.is_top_three,
        prev.category ?? 'Personal',
        prev.goal_id,
        prev.completed,
        prev.completed_at,
        prev.sort_order,
        prev.created_at,
        prev.updated_at,
      ],
    );
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: {
      token,
      messageKey: 'toast.taskDeleted',
      messageParams: { title: prev.title as string },
    },
  };
}

export function rescheduleTask(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: { date: string; id: string; targetDate: string },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const prev = driver.get<{
    id: string;
    title: string;
    scheduled_date: string | null;
    due_date: string | null;
    updated_at: string;
  }>('SELECT id, title, scheduled_date, due_date, updated_at FROM tasks WHERE id = ?', [input.id]);

  if (!prev) {
    return { snapshot: getTodaySnapshot(dbManager, input.date) };
  }

  const ts = nowLocalTimestamp();
  driver.run(
    'UPDATE tasks SET scheduled_date = ?, due_date = ?, updated_at = ? WHERE id = ?',
    [input.targetDate, input.targetDate, ts, input.id],
  );

  const token = undoManager.record(workspace, () => {
    driver.run(
      'UPDATE tasks SET scheduled_date = ?, due_date = ?, updated_at = ? WHERE id = ?',
      [prev.scheduled_date, prev.due_date, prev.updated_at, prev.id],
    );
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: { token, messageKey: 'toast.taskMovedToday', messageParams: { title: prev.title } },
  };
}

export function createHabit(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: {
    date: string;
    title: string;
    linkedMetric?: 'water' | 'move' | 'sleep' | 'journal' | null;
    targetThreshold?: number | null;
  },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const id = `hab-${crypto.randomUUID()}`;
  const ts = nowLocalTimestamp();
  const maxOrder =
    driver.get<{ max_o: number | null }>('SELECT MAX(sort_order) AS max_o FROM habits')?.max_o ?? -1;

  driver.run(
    `INSERT INTO habits (id, title, linked_metric, target_threshold, active, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, 1, ?, ?, ?)`,
    [id, input.title, input.linkedMetric ?? null, input.targetThreshold ?? null, maxOrder + 1, ts, ts],
  );

  const token = undoManager.record(workspace, () => {
    driver.run('DELETE FROM habits WHERE id = ?', [id]);
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: { token, messageKey: 'toast.habitAdded', messageParams: { title: input.title } },
  };
}

export function deleteHabit(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: { date: string; id: string },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const prev = driver.get<Record<string, string | number | null>>(
    'SELECT * FROM habits WHERE id = ?',
    [input.id],
  );
  if (!prev) {
    return { snapshot: getTodaySnapshot(dbManager, input.date) };
  }
  const prevLogs = driver.all<HabitLogSnapshot>('SELECT * FROM habit_logs WHERE habit_id = ?', [
    input.id,
  ]);

  driver.run('DELETE FROM habits WHERE id = ?', [input.id]);

  const token = undoManager.record(workspace, () => {
    driver.run(
      `INSERT OR REPLACE INTO habits (id, title, linked_metric, target_threshold, active, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        prev.id,
        prev.title,
        prev.linked_metric,
        prev.target_threshold,
        prev.active,
        prev.sort_order,
        prev.created_at,
        prev.updated_at,
      ],
    );
    for (const log of prevLogs) {
      restoreHabitLog(dbManager, log.habit_id, log.log_date, log);
    }
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: { token, messageKey: 'toast.habitDeleted', messageParams: { title: prev.title as string } },
  };
}

export function toggleHabit(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: { date: string; habitId: string; logDate: string },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const habit = driver.get<{ id: string; title: string }>('SELECT id, title FROM habits WHERE id = ?', [
    input.habitId,
  ]);
  if (!habit) {
    return { snapshot: getTodaySnapshot(dbManager, input.date) };
  }

  const prev = captureHabitLog(dbManager, input.habitId, input.logDate);
  const nextCompleted = prev?.completed === 1 ? 0 : 1;
  const ts = nowLocalTimestamp();

  if (nextCompleted === 1) {
    driver.run(
      `INSERT INTO habit_logs (habit_id, log_date, completed, source, updated_at)
       VALUES (?, ?, 1, 'manual', ?)
       ON CONFLICT(habit_id, log_date) DO UPDATE SET
         completed = 1,
         source = 'manual',
         updated_at = excluded.updated_at`,
      [input.habitId, input.logDate, ts],
    );
  } else {
    driver.run('DELETE FROM habit_logs WHERE habit_id = ? AND log_date = ?', [
      input.habitId,
      input.logDate,
    ]);
  }

  const token = undoManager.record(workspace, () => {
    restoreHabitLog(dbManager, input.habitId, input.logDate, prev);
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: {
      token,
      messageKey: nextCompleted === 1 ? 'toast.habitChecked' : 'toast.habitUnchecked',
      messageParams: { title: habit.title },
    },
  };
}

export function adjustWater(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: { date: string; delta: number },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const settings = getSettings(dbManager);
  const ts = nowLocalTimestamp();

  let prevMetric: DailyMetricsSnapshot | undefined;
  let linkedChanges: Array<{ habitId: string; prev: HabitLogSnapshot | undefined; autoChangedTo?: 0 | 1 }> = [];
  let nextGlasses = 0;

  driver.transaction(() => {
    prevMetric = driver.get<DailyMetricsSnapshot>(
      'SELECT * FROM daily_metrics WHERE log_date = ?',
      [input.date],
    );
    const prevGlasses = prevMetric?.water_glasses ?? 0;
    nextGlasses = Math.max(0, Math.min(30, prevGlasses + input.delta));

    driver.run(
      `INSERT INTO daily_metrics (log_date, water_glasses, sleep_hours, move_minutes, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(log_date) DO UPDATE SET
         water_glasses = excluded.water_glasses,
         updated_at = excluded.updated_at`,
      [input.date, nextGlasses, prevMetric?.sleep_hours ?? null, prevMetric?.move_minutes ?? 0, ts],
    );

    linkedChanges = syncLinkedHabitsForMetric(
      dbManager,
      'water',
      input.date,
      nextGlasses,
      settings.waterGoalGlasses,
    );
  });

  const token = undoManager.record(workspace, () => {
    restoreMetrics(dbManager, input.date, prevMetric);
    for (const c of linkedChanges) {
      restoreHabitLog(dbManager, c.habitId, input.date, c.prev);
    }
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: {
      token,
      messageKey: 'toast.waterUpdated',
      messageParams: { count: nextGlasses, goal: settings.waterGoalGlasses },
    },
  };
}

export function logMove(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: { date: string; deltaMinutes: number },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const settings = getSettings(dbManager);
  const ts = nowLocalTimestamp();

  let prevMetric: DailyMetricsSnapshot | undefined;
  let linkedChanges: Array<{ habitId: string; prev: HabitLogSnapshot | undefined; autoChangedTo?: 0 | 1 }> = [];
  let nextMove = 0;

  driver.transaction(() => {
    prevMetric = driver.get<DailyMetricsSnapshot>(
      'SELECT * FROM daily_metrics WHERE log_date = ?',
      [input.date],
    );
    const prevMove = prevMetric?.move_minutes ?? 0;
    nextMove = Math.max(0, Math.min(600, prevMove + input.deltaMinutes));

    driver.run(
      `INSERT INTO daily_metrics (log_date, water_glasses, sleep_hours, move_minutes, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(log_date) DO UPDATE SET
         move_minutes = excluded.move_minutes,
         updated_at = excluded.updated_at`,
      [input.date, prevMetric?.water_glasses ?? 0, prevMetric?.sleep_hours ?? null, nextMove, ts],
    );

    linkedChanges = syncLinkedHabitsForMetric(
      dbManager,
      'move',
      input.date,
      nextMove,
      settings.moveGoalMinutes,
    );
  });

  const token = undoManager.record(workspace, () => {
    restoreMetrics(dbManager, input.date, prevMetric);
    for (const c of linkedChanges) {
      restoreHabitLog(dbManager, c.habitId, input.date, c.prev);
    }
  });

  const autoCompleted = linkedChanges.some((c) => c.autoChangedTo === 1);

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: {
      token,
      messageKey: autoCompleted ? 'toast.moveLoggedWithHabit' : 'toast.moveLogged',
      messageParams: { minutes: Math.abs(input.deltaMinutes) },
    },
  };
}

export function setSleep(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: { date: string; logDate: string; hours: number },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const ts = nowLocalTimestamp();

  const prevMetric = driver.get<DailyMetricsSnapshot>(
    'SELECT * FROM daily_metrics WHERE log_date = ?',
    [input.logDate],
  );
  const clamped = Math.max(0, Math.min(24, Math.round(input.hours * 2) / 2));

  driver.run(
    `INSERT INTO daily_metrics (log_date, water_glasses, sleep_hours, move_minutes, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(log_date) DO UPDATE SET
       sleep_hours = excluded.sleep_hours,
       updated_at = excluded.updated_at`,
    [input.logDate, prevMetric?.water_glasses ?? 0, clamped, prevMetric?.move_minutes ?? 0, ts],
  );

  const token = undoManager.record(workspace, () => {
    restoreMetrics(dbManager, input.logDate, prevMetric);
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: { token, messageKey: 'toast.sleepUpdated', messageParams: { hours: clamped } },
  };
}

export function createGoal(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: {
    date: string;
    title: string;
    category?: string;
    targetValue?: number | null;
    currentValue?: number;
    unit?: string;
    manualPercent?: number | null;
  },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const id = `goal-${crypto.randomUUID()}`;
  const ts = nowLocalTimestamp();
  const maxOrder =
    driver.get<{ max_o: number | null }>('SELECT MAX(sort_order) AS max_o FROM goals')?.max_o ?? -1;

  driver.run(
    `INSERT INTO goals (id, title, category, target_value, current_value, unit, manual_percent, status, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?)`,
    [
      id,
      input.title,
      input.category ?? 'Personal',
      input.targetValue ?? null,
      input.currentValue ?? 0,
      input.unit ?? '',
      input.manualPercent ?? null,
      maxOrder + 1,
      ts,
      ts,
    ],
  );

  const token = undoManager.record(workspace, () => {
    driver.run('DELETE FROM goals WHERE id = ?', [id]);
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: { token, messageKey: 'toast.goalAdded', messageParams: { title: input.title } },
  };
}

export function updateGoalProgress(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: { date: string; id: string; manualPercent: number },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const prev = driver.get<{ id: string; manual_percent: number | null; updated_at: string }>(
    'SELECT id, manual_percent, updated_at FROM goals WHERE id = ?',
    [input.id],
  );
  if (!prev) {
    return { snapshot: getTodaySnapshot(dbManager, input.date) };
  }

  const ts = nowLocalTimestamp();
  const clamped = Math.max(0, Math.min(100, Math.round(input.manualPercent)));
  driver.run('UPDATE goals SET manual_percent = ?, updated_at = ? WHERE id = ?', [
    clamped,
    ts,
    input.id,
  ]);

  const token = undoManager.record(workspace, () => {
    driver.run('UPDATE goals SET manual_percent = ?, updated_at = ? WHERE id = ?', [
      prev.manual_percent,
      prev.updated_at,
      prev.id,
    ]);
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: { token, messageKey: 'toast.goalUpdated', messageParams: { percent: clamped } },
  };
}

export function createEvent(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: {
    date: string;
    title: string;
    eventDate: string;
    startTime: string;
    durationMin: number;
    category?: EventCategory;
    notes?: string;
  },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const id = `evt-${crypto.randomUUID()}`;
  const ts = nowLocalTimestamp();

  driver.run(
    `INSERT INTO schedule_events (id, title, event_date, start_time, duration_min, category, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.title,
      input.eventDate,
      input.startTime,
      input.durationMin,
      input.category ?? 'Personal',
      input.notes ?? '',
      ts,
      ts,
    ],
  );

  const token = undoManager.record(workspace, () => {
    driver.run('DELETE FROM schedule_events WHERE id = ?', [id]);
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: { token, messageKey: 'toast.eventAdded', messageParams: { title: input.title } },
  };
}

export function updateEvent(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: {
    date: string;
    id: string;
    title?: string;
    eventDate?: string;
    startTime?: string;
    durationMin?: number;
    category?: EventCategory;
    notes?: string;
  },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const prev = driver.get<Record<string, string | number | null>>(
    'SELECT * FROM schedule_events WHERE id = ?',
    [input.id],
  );
  if (!prev) {
    return { snapshot: getTodaySnapshot(dbManager, input.date) };
  }

  const ts = nowLocalTimestamp();
  driver.run(
    `UPDATE schedule_events SET
       title = ?, event_date = ?, start_time = ?, duration_min = ?, category = ?, notes = ?, updated_at = ?
     WHERE id = ?`,
    [
      input.title ?? (prev.title as string),
      input.eventDate ?? (prev.event_date as string),
      input.startTime ?? (prev.start_time as string),
      input.durationMin ?? (prev.duration_min as number),
      input.category ?? (prev.category as string),
      input.notes ?? (prev.notes as string),
      ts,
      input.id,
    ],
  );

  const token = undoManager.record(workspace, () => {
    driver.run(
      `UPDATE schedule_events SET
         title = ?, event_date = ?, start_time = ?, duration_min = ?, category = ?, notes = ?, updated_at = ?
       WHERE id = ?`,
      [
        prev.title,
        prev.event_date,
        prev.start_time,
        prev.duration_min,
        prev.category,
        prev.notes,
        prev.updated_at,
        input.id,
      ],
    );
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: { token, messageKey: 'toast.eventUpdated' },
  };
}

/**
 * Atomically schedules a task onto the Calendar:
 *   1. Updates task scheduled_date, scheduled_time, duration_min, due_date (if empty).
 *   2. Upserts (updates if already linked, otherwise inserts) a single linked schedule_event
 *      to prevent duplicate event records for the same task.
 */
export function scheduleTaskOnCalendar(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: {
    date: string;
    taskId: string;
    eventDate: string;
    startTime: string;
    durationMin: number;
    category?: EventCategory;
  },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const task = driver.get<Record<string, string | number | null>>(
    'SELECT * FROM tasks WHERE id = ?',
    [input.taskId],
  );
  if (!task) {
    return { snapshot: getTodaySnapshot(dbManager, input.date) };
  }

  const ts = nowLocalTimestamp();
  let existingEvent: Record<string, string | number | null> | undefined;
  let createdEventId: string | null = null;
  const resolvedCategory: EventCategory =
    input.category ??
    (['Health', 'Work', 'Social', 'Learning', 'Personal'].includes(String(task.category))
      ? (task.category as EventCategory)
      : 'Work');

  driver.transaction(() => {
    existingEvent = driver.get<Record<string, string | number | null>>(
      'SELECT * FROM schedule_events WHERE task_id = ? LIMIT 1',
      [input.taskId],
    );

    driver.run(
      `UPDATE tasks SET
         scheduled_date = ?,
         due_date = COALESCE(due_date, ?),
         scheduled_time = ?,
         duration_min = ?,
         updated_at = ?
       WHERE id = ?`,
      [input.eventDate, input.eventDate, input.startTime, input.durationMin, ts, input.taskId],
    );

    if (existingEvent) {
      driver.run(
        `UPDATE schedule_events SET
           title = ?, event_date = ?, start_time = ?, duration_min = ?, category = ?, updated_at = ?
         WHERE id = ?`,
        [
          task.title,
          input.eventDate,
          input.startTime,
          input.durationMin,
          resolvedCategory,
          ts,
          existingEvent.id,
        ],
      );
    } else {
      createdEventId = `evt-${crypto.randomUUID()}`;
      driver.run(
        `INSERT INTO schedule_events
         (id, title, event_date, start_time, duration_min, category, notes, task_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          createdEventId,
          task.title,
          input.eventDate,
          input.startTime,
          input.durationMin,
          resolvedCategory,
          task.notes ?? '',
          input.taskId,
          ts,
          ts,
        ],
      );
    }
  });

  const token = undoManager.record(workspace, () => {
    driver.transaction(() => {
      driver.run(
        `UPDATE tasks SET
           scheduled_date = ?, due_date = ?, scheduled_time = ?, duration_min = ?, updated_at = ?
         WHERE id = ?`,
        [task.scheduled_date, task.due_date, task.scheduled_time, task.duration_min, task.updated_at, input.taskId],
      );
      if (existingEvent) {
        driver.run(
          `UPDATE schedule_events SET
             title = ?, event_date = ?, start_time = ?, duration_min = ?, category = ?, updated_at = ?
           WHERE id = ?`,
          [
            existingEvent.title,
            existingEvent.event_date,
            existingEvent.start_time,
            existingEvent.duration_min,
            existingEvent.category,
            existingEvent.updated_at,
            existingEvent.id,
          ],
        );
      } else if (createdEventId) {
        driver.run('DELETE FROM schedule_events WHERE id = ?', [createdEventId]);
      }
    });
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: {
      token,
      messageKey: 'toast.taskScheduled',
      messageParams: { title: task.title as string },
    },
  };
}

export function deleteEvent(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: { date: string; id: string },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const prev = driver.get<Record<string, string | number | null>>(
    'SELECT * FROM schedule_events WHERE id = ?',
    [input.id],
  );
  if (!prev) {
    return { snapshot: getTodaySnapshot(dbManager, input.date) };
  }

  driver.run('DELETE FROM schedule_events WHERE id = ?', [input.id]);

  const token = undoManager.record(workspace, () => {
    driver.run(
      `INSERT OR REPLACE INTO schedule_events
       (id, title, event_date, start_time, duration_min, category, notes, task_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        prev.id,
        prev.title,
        prev.event_date,
        prev.start_time,
        prev.duration_min,
        prev.category,
        prev.notes,
        prev.task_id,
        prev.created_at,
        prev.updated_at,
      ],
    );
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: { token, messageKey: 'toast.eventDeleted', messageParams: { title: prev.title as string } },
  };
}

export function addJournalEntry(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: { date: string; title?: string; body: string; mood?: string },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const id = `jrn-${crypto.randomUUID()}`;
  const ts = nowLocalTimestamp();

  let linkedChanges: Array<{ habitId: string; prev: HabitLogSnapshot | undefined; autoChangedTo?: 0 | 1 }> = [];

  driver.transaction(() => {
    driver.run(
      `INSERT INTO journal_entries (id, entry_date, title, body, mood, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, input.date, input.title ?? '', input.body, input.mood ?? null, ts, ts],
    );
    linkedChanges = syncLinkedHabitsForMetric(dbManager, 'journal', input.date, 1, 1);
  });

  const token = undoManager.record(workspace, () => {
    driver.run('DELETE FROM journal_entries WHERE id = ?', [id]);
    for (const c of linkedChanges) {
      restoreHabitLog(dbManager, c.habitId, input.date, c.prev);
    }
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: { token, messageKey: 'toast.journalSaved' },
  };
}

export function addTransaction(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: {
    date: string;
    type: 'income' | 'expense';
    amountCents: number;
    category?: string;
    note?: string;
  },
): MutationResult {
  const driver = dbManager.getDriver();
  const workspace = dbManager.getWorkspace();
  const id = `txn-${crypto.randomUUID()}`;
  const ts = nowLocalTimestamp();

  driver.run(
    `INSERT INTO transactions (id, txn_date, type, amount_cents, category, note, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, input.date, input.type, input.amountCents, input.category ?? 'General', input.note ?? '', ts, ts],
  );

  const token = undoManager.record(workspace, () => {
    driver.run('DELETE FROM transactions WHERE id = ?', [id]);
  });

  return {
    snapshot: getTodaySnapshot(dbManager, input.date),
    undo: { token, messageKey: 'toast.transactionAdded' },
  };
}

export function applyUndo(
  dbManager: DatabaseManager,
  undoManager: UndoManager,
  input: { date: string; token: string },
): TodaySnapshot {
  const workspace = dbManager.getWorkspace();
  const revert = undoManager.consume(workspace, input.token);
  if (revert) {
    dbManager.getDriver().transaction(() => {
      revert();
    });
  }
  return getTodaySnapshot(dbManager, input.date);
}
