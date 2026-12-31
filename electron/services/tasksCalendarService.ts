import type {
  CalendarSnapshot,
  CalendarViewMode,
  ScheduleEvent,
  TaskCategory,
  TaskFilterId,
  TasksViewSnapshot,
} from '../../shared/types';
import { getCalendarWeek, getMonthGridDates } from '../../shared/dates';
import { computeFreeTimeSlots, detectConflictEventIds } from '../../shared/domain/freeTime';
import type { DatabaseManager } from '../db/databaseManager';
import { getSettings, mapTask, type RawTask } from './todayService';

export function getTasksViewSnapshot(
  dbManager: DatabaseManager,
  input: {
    today: string;
    filter?: TaskFilterId;
    category?: 'all' | TaskCategory;
    goalId?: string;
    search?: string;
  },
): TasksViewSnapshot {
  const driver = dbManager.getDriver();
  const { today, filter = 'all', category = 'all', goalId = 'all', search = '' } = input;

  const allRows = driver.all<RawTask>(
    'SELECT * FROM tasks ORDER BY completed ASC, is_top_three DESC, due_date ASC, sort_order ASC, created_at DESC',
  );
  const allTasks = allRows.map(mapTask);

  const counts: Record<TaskFilterId, number> = {
    all: allTasks.filter((t) => !t.completed).length,
    today: allTasks.filter((t) => !t.completed && t.scheduledDate === today).length,
    upcoming: allTasks.filter(
      (t) =>
        !t.completed &&
        ((t.scheduledDate !== null && t.scheduledDate > today) ||
          (t.dueDate !== null && t.dueDate > today)),
    ).length,
    overdue: allTasks.filter(
      (t) => !t.completed && t.dueDate !== null && t.dueDate < today,
    ).length,
    topThree: allTasks.filter((t) => !t.completed && t.isTopThree).length,
    inbox: allTasks.filter((t) => !t.completed && t.scheduledDate === null).length,
    completed: allTasks.filter((t) => t.completed).length,
  };

  let filtered = allTasks.filter((t) => {
    switch (filter) {
      case 'today':
        return !t.completed && t.scheduledDate === today;
      case 'upcoming':
        return (
          !t.completed &&
          ((t.scheduledDate !== null && t.scheduledDate > today) ||
            (t.dueDate !== null && t.dueDate > today))
        );
      case 'overdue':
        return !t.completed && t.dueDate !== null && t.dueDate < today;
      case 'topThree':
        return !t.completed && t.isTopThree;
      case 'inbox':
        return !t.completed && t.scheduledDate === null;
      case 'completed':
        return t.completed;
      case 'all':
      default:
        return !t.completed;
    }
  });

  if (category !== 'all') {
    filtered = filtered.filter((t) => t.category === category);
  }
  if (goalId !== 'all' && goalId !== '') {
    filtered = filtered.filter((t) => t.goalId === goalId);
  }

  const q = search.trim().toLowerCase();
  if (q) {
    filtered = filtered.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.notes.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q),
    );
  }

  const goals = driver.all<{ id: string; title: string }>(
    "SELECT id, title FROM goals WHERE status = 'active' ORDER BY sort_order ASC, created_at ASC",
  );

  return {
    workspace: dbManager.getWorkspace(),
    today,
    counts,
    tasks: filtered,
    goals,
  };
}

export function getCalendarSnapshot(
  dbManager: DatabaseManager,
  input: {
    anchorDate: string;
    view: CalendarViewMode;
    search?: string;
  },
): CalendarSnapshot {
  const driver = dbManager.getDriver();
  const settings = getSettings(dbManager);
  const { anchorDate, view, search = '' } = input;

  let gridDates: string[];
  if (view === 'day') {
    gridDates = [anchorDate];
  } else if (view === 'week') {
    gridDates = getCalendarWeek(anchorDate, settings.weekStartsOn);
  } else {
    gridDates = getMonthGridDates(anchorDate, settings.weekStartsOn);
  }

  const rangeStart = gridDates[0];
  const rangeEnd = gridDates[gridDates.length - 1];

  const eventRows = driver.all<{
    id: string;
    title: string;
    event_date: string;
    start_time: string;
    duration_min: number;
    category: ScheduleEvent['category'];
    notes: string;
    task_id: string | null;
  }>(
    `SELECT * FROM schedule_events
     WHERE event_date >= ? AND event_date <= ?
     ORDER BY event_date ASC, start_time ASC`,
    [rangeStart, rangeEnd],
  );

  let events: ScheduleEvent[] = eventRows.map((e) => ({
    id: e.id,
    title: e.title,
    eventDate: e.event_date,
    startTime: e.start_time,
    durationMin: e.duration_min,
    category: e.category,
    notes: e.notes,
    taskId: e.task_id,
  }));

  const q = search.trim().toLowerCase();
  if (q) {
    events = events.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.notes.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q),
    );
  }

  // Conflicts calculated across ALL events in range (even when filtered!)
  const allEventsInRange: ScheduleEvent[] = eventRows.map((e) => ({
    id: e.id,
    title: e.title,
    eventDate: e.event_date,
    startTime: e.start_time,
    durationMin: e.duration_min,
    category: e.category,
    notes: e.notes,
    taskId: e.task_id,
  }));
  const conflictEventIds = detectConflictEventIds(allEventsInRange);

  const anchorDayEvents = allEventsInRange.filter((e) => e.eventDate === anchorDate);
  const freeTimeSlots = computeFreeTimeSlots(anchorDayEvents);

  const taskRows = driver.all<RawTask>(
    `SELECT * FROM tasks
     WHERE (scheduled_date >= ? AND scheduled_date <= ?)
        OR (due_date >= ? AND due_date <= ?)
     ORDER BY completed ASC, scheduled_time ASC, is_top_three DESC, sort_order ASC`,
    [rangeStart, rangeEnd, rangeStart, rangeEnd],
  );
  let tasks = taskRows.map(mapTask);
  if (q) {
    tasks = tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.notes.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q),
    );
  }

  const unscheduledRows = driver.all<RawTask>(
    `SELECT * FROM tasks
     WHERE completed = 0 AND (scheduled_time IS NULL OR scheduled_date IS NULL)
     ORDER BY is_top_three DESC, due_date ASC, sort_order ASC
     LIMIT 40`,
  );

  return {
    workspace: dbManager.getWorkspace(),
    view,
    anchorDate,
    rangeStart,
    rangeEnd,
    weekStartsOn: settings.weekStartsOn,
    events,
    tasks,
    unscheduledTasks: unscheduledRows.map(mapTask),
    conflictEventIds,
    freeTimeSlots,
    gridDates,
  };
}
