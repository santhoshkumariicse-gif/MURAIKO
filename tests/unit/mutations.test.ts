import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { DatabaseManager } from '../../electron/db/databaseManager';
import { UndoManager } from '../../electron/services/undoManager';
import { getTodaySnapshot, updateSettings } from '../../electron/services/todayService';
import {
  addJournalEntry,
  addTransaction,
  adjustWater,
  applyUndo,
  createEvent,
  createHabit,
  createTask,
  deleteEvent,
  deleteTask,
  logMove,
  rescheduleTask,
  setSleep,
  toggleHabit,
  toggleTask,
  updateTask,
} from '../../electron/services/mutationsService';
import { computeFreeTimeSlots } from '../../shared/domain/freeTime';
import { DEMO_ANCHOR_DATE } from '../../shared/db/seedDemo';
import { IPC_CHANNELS } from '../../shared/schemas';
import { translate } from '../../src/i18n/translations';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'muraiko-p2-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop()!, { recursive: true, force: true });
  }
});

describe('Phase 2 Today Dashboard mutations, auto-linking & Undo', () => {
  it('reproduces the exact reference completion progression (56 -> 67 -> 78 -> 89 -> 100%)', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'demo');
    const undo = new UndoManager();
    try {
      const s0 = getTodaySnapshot(mgr, DEMO_ANCHOR_DATE);
      expect(s0.dayPlan).toEqual({ done: 5, total: 9, percent: 56 });

      const r1 = toggleTask(mgr, undo, { date: DEMO_ANCHOR_DATE, id: 'task-1' });
      expect(r1.snapshot.dayPlan.percent).toBe(67);
      expect(r1.snapshot.tasks.open).toHaveLength(2);
      expect(r1.snapshot.tasks.done).toHaveLength(3);

      const r2 = toggleTask(mgr, undo, { date: DEMO_ANCHOR_DATE, id: 'task-2' });
      expect(r2.snapshot.dayPlan.percent).toBe(78);

      // Move +10 min (20 -> 30) MUST auto-complete "Move for 30 min" habit
      const r3 = logMove(mgr, undo, { date: DEMO_ANCHOR_DATE, deltaMinutes: 10 });
      expect(r3.snapshot.metrics.moveMinutes).toBe(30);
      expect(r3.snapshot.habitsDoneToday).toBe(4);
      expect(r3.snapshot.dayPlan.percent).toBe(89);
      expect(r3.undo?.messageKey).toBe('toast.moveLoggedWithHabit');

      // Undo MUST revert BOTH move minutes AND the auto-checked habit atomically
      const afterUndoMove = applyUndo(mgr, undo, {
        date: DEMO_ANCHOR_DATE,
        token: r3.undo!.token,
      });
      expect(afterUndoMove.metrics.moveMinutes).toBe(20);
      expect(afterUndoMove.habitsDoneToday).toBe(3);
      expect(afterUndoMove.dayPlan.percent).toBe(78);

      // Re-apply move and finish final task -> 100%
      logMove(mgr, undo, { date: DEMO_ANCHOR_DATE, deltaMinutes: 10 });
      const r4 = toggleTask(mgr, undo, { date: DEMO_ANCHOR_DATE, id: 'task-3' });
      expect(r4.snapshot.tasks.open).toHaveLength(0);
      expect(r4.snapshot.tasks.done).toHaveLength(5);
      expect(r4.snapshot.dayPlan).toEqual({ done: 9, total: 9, percent: 100 });
    } finally {
      mgr.closeAll();
    }
  });

  it('supports task create, edit, delete, overdue reschedule and undo rollback', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'personal');
    const undo = new UndoManager();
    try {
      const created = createTask(mgr, undo, {
        date: DEMO_ANCHOR_DATE,
        title: 'Write unit tests',
        isTopThree: true,
      });
      expect(created.snapshot.tasks.open).toHaveLength(1);
      const taskId = created.snapshot.tasks.open[0].id;
      expect(created.snapshot.tasks.open[0].isTopThree).toBe(true);

      const edited = updateTask(mgr, undo, {
        date: DEMO_ANCHOR_DATE,
        id: taskId,
        title: 'Write comprehensive unit tests',
      });
      expect(edited.snapshot.tasks.open[0].title).toBe('Write comprehensive unit tests');

      const deleted = deleteTask(mgr, undo, { date: DEMO_ANCHOR_DATE, id: taskId });
      expect(deleted.snapshot.tasks.open).toHaveLength(0);

      // Undo delete restores the exact task
      const restored = applyUndo(mgr, undo, {
        date: DEMO_ANCHOR_DATE,
        token: deleted.undo!.token,
      });
      expect(restored.tasks.open).toHaveLength(1);
      expect(restored.tasks.open[0].title).toBe('Write comprehensive unit tests');

      // Overdue reschedule test on demo workspace
      mgr.setWorkspace('demo');
      const moved = rescheduleTask(mgr, undo, {
        date: DEMO_ANCHOR_DATE,
        id: 'task-ov-1',
        targetDate: DEMO_ANCHOR_DATE,
      });
      expect(moved.snapshot.tasks.overdueCount).toBe(3);
      expect(moved.snapshot.tasks.open.some((t) => t.id === 'task-ov-1')).toBe(true);
    } finally {
      mgr.closeAll();
    }
  });

  it('handles water, sleep, habits, journal, transactions and undo', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'demo');
    const undo = new UndoManager();
    try {
      const w1 = adjustWater(mgr, undo, { date: DEMO_ANCHOR_DATE, delta: 1 });
      expect(w1.snapshot.metrics.waterGlasses).toBe(6);
      const wUndone = applyUndo(mgr, undo, { date: DEMO_ANCHOR_DATE, token: w1.undo!.token });
      expect(wUndone.metrics.waterGlasses).toBe(5);

      const sl = setSleep(mgr, undo, { date: DEMO_ANCHOR_DATE, logDate: DEMO_ANCHOR_DATE, hours: 8.5 });
      expect(sl.snapshot.metrics.sleepHours).toBe(8.5);
      const slUndone = applyUndo(mgr, undo, { date: DEMO_ANCHOR_DATE, token: sl.undo!.token });
      expect(slUndone.metrics.sleepHours).toBe(7.5);

      const hc = createHabit(mgr, undo, { date: DEMO_ANCHOR_DATE, title: 'Meditate' });
      const newHabitId = hc.snapshot.habits.find((h) => h.title === 'Meditate')!.id;
      const ht = toggleHabit(mgr, undo, {
        date: DEMO_ANCHOR_DATE,
        habitId: newHabitId,
        logDate: DEMO_ANCHOR_DATE,
      });
      expect(ht.snapshot.habits.find((h) => h.id === newHabitId)?.completedToday).toBe(true);

      const jn = addJournalEntry(mgr, undo, {
        date: DEMO_ANCHOR_DATE,
        title: 'Evening reflection',
        body: 'Great momentum.',
      });
      expect(jn.snapshot.peek.journalEntriesToday).toBe(2);

      const tx = addTransaction(mgr, undo, {
        date: DEMO_ANCHOR_DATE,
        type: 'expense',
        amountCents: 2500,
        note: 'Coffee',
      });
      expect(tx.snapshot.peek.monthlyBalanceCents).toBe(
        getTodaySnapshot(mgr, DEMO_ANCHOR_DATE).peek.monthlyBalanceCents,
      );
      const beforeUndoBal = tx.snapshot.peek.monthlyBalanceCents;
      const afterUndoBal = applyUndo(mgr, undo, {
        date: DEMO_ANCHOR_DATE,
        token: tx.undo!.token,
      }).peek.monthlyBalanceCents;
      expect(afterUndoBal - beforeUndoBal).toBe(2500);
    } finally {
      mgr.closeAll();
    }
  });

  it('computes Schedule free-time slots and supports event CRUD', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'demo');
    const undo = new UndoManager();
    try {
      const snap = getTodaySnapshot(mgr, DEMO_ANCHOR_DATE);
      const slots = computeFreeTimeSlots(snap.events);
      expect(slots[0]).toEqual({ startTime: '08:00', endTime: '10:00', durationMin: 120 });

      const added = createEvent(mgr, undo, {
        date: DEMO_ANCHOR_DATE,
        title: 'Focus sprint',
        eventDate: DEMO_ANCHOR_DATE,
        startTime: '08:30',
        durationMin: 60,
        category: 'Work',
      });
      expect(added.snapshot.events).toHaveLength(5);

      const evtId = added.snapshot.events.find((e) => e.title === 'Focus sprint')!.id;
      const removed = deleteEvent(mgr, undo, { date: DEMO_ANCHOR_DATE, id: evtId });
      expect(removed.snapshot.events).toHaveLength(4);
    } finally {
      mgr.closeAll();
    }
  });

  it('persists English/Tamil language preference separately per workspace', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'personal');
    try {
      updateSettings(mgr, { language: 'ta' });
      expect(getTodaySnapshot(mgr, DEMO_ANCHOR_DATE).settings.language).toBe('ta');

      mgr.setWorkspace('demo');
      expect(getTodaySnapshot(mgr, DEMO_ANCHOR_DATE).settings.language).toBe('en');

      expect(translate('ta', 'nav.today')).toBe('இன்று');
      expect(translate('en', 'nav.today')).toBe('Today');
      expect(translate('ta', 'tasks.allCaughtUp')).toBe('அனைத்தும் முடிந்தது');
    } finally {
      mgr.closeAll();
    }
  });

  it('keeps preload.ts synced with all IPC_CHANNELS without local runtime imports', () => {
    const preloadSrc = fs.readFileSync(
      path.resolve(__dirname, '..', '..', 'electron', 'preload.ts'),
      'utf8',
    );
    expect(preloadSrc).not.toMatch(/from\s+['"]\.\.\/shared\/schemas['"]/);
    for (const channel of Object.values(IPC_CHANNELS)) {
      expect(preloadSrc).toContain(`'${channel}'`);
    }
  });

  it('handles stale/double Undo safely and simulates restart cleanly', () => {
    const dir = makeTempDir();
    const mgr1 = new DatabaseManager(dir, 'demo');
    const undo1 = new UndoManager();

    const moveRes = logMove(mgr1, undo1, { date: DEMO_ANCHOR_DATE, deltaMinutes: 10 });
    expect(moveRes.snapshot.metrics.moveMinutes).toBe(30);
    expect(moveRes.snapshot.habitsDoneToday).toBe(4);
    expect(moveRes.snapshot.dayPlan).toEqual({ done: 6, total: 9, percent: 67 });

    const token = moveRes.undo!.token;

    // First Undo reverts both Move and auto-checked habit atomically
    const undone = applyUndo(mgr1, undo1, { date: DEMO_ANCHOR_DATE, token });
    expect(undone.metrics.moveMinutes).toBe(20);
    expect(undone.habitsDoneToday).toBe(3);
    expect(undone.dayPlan).toEqual({ done: 5, total: 9, percent: 56 });

    // Ensure auto habit_log row was truly deleted, not left as completed=0 artifact
    const rawLog = mgr1
      .getDriver('demo')
      .get('SELECT * FROM habit_logs WHERE habit_id = ? AND log_date = ?', [
        'hab-move',
        DEMO_ANCHOR_DATE,
      ]);
    expect(rawLog).toBeUndefined();

    // Second Undo with same consumed token is a safe no-op
    const doubleUndo = applyUndo(mgr1, undo1, { date: DEMO_ANCHOR_DATE, token });
    expect(doubleUndo.metrics.moveMinutes).toBe(20);
    expect(doubleUndo.habitsDoneToday).toBe(3);

    // Re-apply move, close & reopen DB with fresh UndoManager (simulating app restart)
    const afterReapply = logMove(mgr1, undo1, { date: DEMO_ANCHOR_DATE, deltaMinutes: 10 });
    const preRestartToken = afterReapply.undo!.token;
    mgr1.closeAll();

    const mgr2 = new DatabaseManager(dir, 'demo');
    const undo2 = new UndoManager();
    try {
      const staleResult = applyUndo(mgr2, undo2, {
        date: DEMO_ANCHOR_DATE,
        token: preRestartToken,
      });
      // Committed data persists across restart; stale pre-restart token is safely ignored
      expect(staleResult.metrics.moveMinutes).toBe(30);
      expect(staleResult.habitsDoneToday).toBe(4);
    } finally {
      mgr2.closeAll();
    }
  });

  it('auto-links water habit threshold without clobbering manual completions', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'demo');
    const undo = new UndoManager();
    try {
      // Demo starts with Drink water manually checked (5/8 glasses)
      const below = adjustWater(mgr, undo, { date: DEMO_ANCHOR_DATE, delta: -1 });
      expect(below.snapshot.metrics.waterGlasses).toBe(4);
      expect(
        below.snapshot.habits.find((h) => h.id === 'hab-water')?.completedToday,
      ).toBe(true); // manual check preserved!

      // Uncheck Drink water manually, then push water to 8 -> auto-checks
      const drinkHabit = 'hab-water';
      toggleHabit(mgr, undo, { date: DEMO_ANCHOR_DATE, habitId: drinkHabit, logDate: DEMO_ANCHOR_DATE });
      const hitGoal = adjustWater(mgr, undo, { date: DEMO_ANCHOR_DATE, delta: 4 });
      expect(hitGoal.snapshot.metrics.waterGlasses).toBe(8);
      const logAfterGoal = hitGoal.snapshot.habits
        .find((h) => h.id === drinkHabit)
        ?.days.at(-1);
      expect(logAfterGoal?.completed).toBe(true);
      expect(logAfterGoal?.source).toBe('auto');

      // Decrement 8 -> 7 auto-unchecks because source was 'auto'
      const drop = adjustWater(mgr, undo, { date: DEMO_ANCHOR_DATE, delta: -1 });
      expect(drop.snapshot.metrics.waterGlasses).toBe(7);
      expect(drop.snapshot.habits.find((h) => h.id === drinkHabit)?.completedToday).toBe(false);

      // Undo restores 8 glasses AND auto-checked state
      const restored = applyUndo(mgr, undo, { date: DEMO_ANCHOR_DATE, token: drop.undo!.token });
      expect(restored.metrics.waterGlasses).toBe(8);
      expect(restored.habits.find((h) => h.id === drinkHabit)?.completedToday).toBe(true);
    } finally {
      mgr.closeAll();
    }
  });
});
