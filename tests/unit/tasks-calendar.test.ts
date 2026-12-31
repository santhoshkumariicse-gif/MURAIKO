import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { DatabaseManager } from '../../electron/db/databaseManager';
import { UndoManager } from '../../electron/services/undoManager';
import { getTodaySnapshot } from '../../electron/services/todayService';
import { getInsightsSnapshot } from '../../electron/services/insightsService';
import { getCalendarSnapshot, getTasksViewSnapshot } from '../../electron/services/tasksCalendarService';
import {
  applyUndo,
  createEvent,
  createTask,
  deleteEvent,
  scheduleTaskOnCalendar,
  toggleTask,
  updateEvent,
  updateTask,
} from '../../electron/services/mutationsService';
import { addMonths, getMonthGridDates } from '../../shared/dates';
import {
  computeFreeTimeSlots,
  detectConflictEventIds,
  findConflictingEvents,
} from '../../shared/domain/freeTime';
import { DEMO_ANCHOR_DATE } from '../../shared/db/seedDemo';
import { translate } from '../../src/i18n/translations';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'muraiko-p4-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop()!, { recursive: true, force: true });
  }
});

describe('Phase 4 Tasks & Calendar services, scheduling & conflict detection', () => {
  it('supports task categories, filters, search, and syncs immediately with Today & Insights', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'personal');
    const undo = new UndoManager();
    try {
      createTask(mgr, undo, {
        date: DEMO_ANCHOR_DATE,
        title: 'Ship release notes',
        notes: 'Mention offline SQLite',
        category: 'Work',
        isTopThree: true,
        scheduledDate: DEMO_ANCHOR_DATE,
        dueDate: DEMO_ANCHOR_DATE,
      });
      createTask(mgr, undo, {
        date: DEMO_ANCHOR_DATE,
        title: 'Unscheduled idea',
        category: 'Learning',
        scheduledDate: null,
        dueDate: null,
      });

      const all = getTasksViewSnapshot(mgr, { today: DEMO_ANCHOR_DATE, filter: 'all' });
      expect(all.counts.all).toBe(2);
      expect(all.counts.today).toBe(1);
      expect(all.counts.inbox).toBe(1);
      expect(all.counts.topThree).toBe(1);

      const searchHit = getTasksViewSnapshot(mgr, {
        today: DEMO_ANCHOR_DATE,
        filter: 'all',
        search: 'sqlite',
      });
      expect(searchHit.tasks).toHaveLength(1);
      expect(searchHit.tasks[0].title).toBe('Ship release notes');

      const catHit = getTasksViewSnapshot(mgr, {
        today: DEMO_ANCHOR_DATE,
        filter: 'all',
        category: 'Learning',
      });
      expect(catHit.tasks).toHaveLength(1);
      expect(catHit.tasks[0].title).toBe('Unscheduled idea');

      // Completing updates Today & Insights immediately from canonical source table
      const workId = searchHit.tasks[0].id;
      toggleTask(mgr, undo, { date: DEMO_ANCHOR_DATE, id: workId });
      expect(getTodaySnapshot(mgr, DEMO_ANCHOR_DATE).tasks.done).toHaveLength(1);
      expect(
        getInsightsSnapshot(mgr, DEMO_ANCHOR_DATE, DEMO_ANCHOR_DATE).weeklyBrief.tasksDone,
      ).toBe(1);
    } finally {
      mgr.closeAll();
    }
  });

  it('schedules a task onto Calendar without duplicates and rolls back atomically on Undo', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'demo');
    const undo = new UndoManager();
    try {
      const s1 = scheduleTaskOnCalendar(mgr, undo, {
        date: DEMO_ANCHOR_DATE,
        taskId: 'task-1',
        eventDate: DEMO_ANCHOR_DATE,
        startTime: '08:30',
        durationMin: 60,
        category: 'Work',
      });
      expect(s1.snapshot.events).toHaveLength(5);

      // Re-scheduling same task updates the linked event instead of creating a duplicate!
      const s2 = scheduleTaskOnCalendar(mgr, undo, {
        date: DEMO_ANCHOR_DATE,
        taskId: 'task-1',
        eventDate: DEMO_ANCHOR_DATE,
        startTime: '14:00',
        durationMin: 45,
        category: 'Work',
      });
      expect(s2.snapshot.events).toHaveLength(5);
      const linked = s2.snapshot.events.filter((e) => e.taskId === 'task-1');
      expect(linked).toHaveLength(1);
      expect(linked[0].startTime).toBe('14:00');

      // Undo reverts both the event time AND the task's scheduled_time
      const undone = applyUndo(mgr, undo, { date: DEMO_ANCHOR_DATE, token: s2.undo!.token });
      const linkedAfterUndo = undone.events.find((e) => e.taskId === 'task-1')!;
      expect(linkedAfterUndo.startTime).toBe('08:30');
    } finally {
      mgr.closeAll();
    }
  });

  it('detects overlapping event conflicts and computes free time slots accurately', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'demo');
    const undo = new UndoManager();
    try {
      // Overlaps Design review (10:00 - 11:00)
      const added = createEvent(mgr, undo, {
        date: DEMO_ANCHOR_DATE,
        title: 'Urgent sync',
        eventDate: DEMO_ANCHOR_DATE,
        startTime: '10:30',
        durationMin: 45,
        category: 'Work',
      });
      const cal = getCalendarSnapshot(mgr, { anchorDate: DEMO_ANCHOR_DATE, view: 'day' });
      expect(cal.conflictEventIds.length).toBeGreaterThanOrEqual(2);
      expect(detectConflictEventIds(added.snapshot.events)).toHaveLength(2);

      const candidateConflicts = findConflictingEvents(cal.events, {
        eventDate: DEMO_ANCHOR_DATE,
        startTime: '10:45',
        durationMin: 30,
      });
      expect(candidateConflicts.length).toBeGreaterThanOrEqual(2);

      // Edit event out of conflict window -> zero conflicts remain
      const urgentId = cal.events.find((e) => e.title === 'Urgent sync')!.id;
      updateEvent(mgr, undo, {
        date: DEMO_ANCHOR_DATE,
        id: urgentId,
        startTime: '15:00',
        durationMin: 30,
      });
      const calFixed = getCalendarSnapshot(mgr, { anchorDate: DEMO_ANCHOR_DATE, view: 'day' });
      expect(calFixed.conflictEventIds).toHaveLength(0);

      const slots = computeFreeTimeSlots(calFixed.events);
      expect(slots[0]).toEqual({ startTime: '08:00', endTime: '10:00', durationMin: 120 });

      deleteEvent(mgr, undo, { date: DEMO_ANCHOR_DATE, id: urgentId });
      expect(getCalendarSnapshot(mgr, { anchorDate: DEMO_ANCHOR_DATE, view: 'day' }).events).toHaveLength(4);
    } finally {
      mgr.closeAll();
    }
  });

  it('handles Calendar month/year transitions and leap year grids cleanly', () => {
    expect(addMonths('2026-12-31', 1)).toBe('2027-01-31');
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28');
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29'); // leap year

    const gridJan27 = getMonthGridDates('2027-01-06', 0);
    expect(gridJan27).toHaveLength(42);
    expect(gridJan27[0]).toBe('2026-12-27');
    expect(gridJan27).toContain('2027-01-01');
    expect(gridJan27).toContain('2027-01-31');
  });

  it('preserves Demo/Personal isolation and persistence across reopen', () => {
    const dir = makeTempDir();
    const mgr1 = new DatabaseManager(dir, 'personal');
    const undo = new UndoManager();
    createTask(mgr1, undo, {
      date: DEMO_ANCHOR_DATE,
      title: 'Private task',
      category: 'Personal',
    });
    const privId = getTasksViewSnapshot(mgr1, { today: DEMO_ANCHOR_DATE }).tasks[0].id;
    updateTask(mgr1, undo, {
      date: DEMO_ANCHOR_DATE,
      id: privId,
      notes: 'Persisted private note',
    });
    mgr1.closeAll();

    const mgr2 = new DatabaseManager(dir, 'personal');
    try {
      const pTasks = getTasksViewSnapshot(mgr2, { today: DEMO_ANCHOR_DATE });
      expect(pTasks.tasks).toHaveLength(1);
      expect(pTasks.tasks[0].notes).toBe('Persisted private note');

      mgr2.setWorkspace('demo');
      const dTasks = getTasksViewSnapshot(mgr2, { today: DEMO_ANCHOR_DATE });
      expect(dTasks.tasks.some((t) => t.title === 'Private task')).toBe(false);
      expect(dTasks.counts.overdue).toBe(4);

      expect(translate('ta', 'calendarPage.day')).toBe('நாள்');
      expect(translate('ta', 'tasksPage.filter.overdue')).toBe('காலம் கடந்த');
    } finally {
      mgr2.closeAll();
    }
  });
});
