import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import Database from 'better-sqlite3';
import { afterEach, describe, expect, it } from 'vitest';
import type { SqlDriver, SqlParam } from '@shared/platform/adapter';
import { AsyncDatabaseManager } from '@shared/db/asyncDatabaseManager';
import { MIGRATION_001_INITIAL } from '@shared/db/migrations/001_initial';
import { runAsyncMigrations } from '@shared/db/asyncMigrator';
import { DEMO_ANCHOR_DATE } from '@shared/db/seedDemo';
import { createAsyncMuraikoApi } from '@shared/services/createAsyncMuraikoApi';

/**
 * Real-SQLite test harness mirroring `CapacitorSqliteDriver`'s serialized mutex
 * and re-entrant transaction behavior against `better-sqlite3` on disk.
 */
class SerializedAsyncSqliteDriver implements SqlDriver {
  private readonly db: Database.Database;
  private queue: Promise<void> = Promise.resolve();
  private inTransaction = false;

  constructor(filePath: string) {
    this.db = new Database(filePath);
    this.db.pragma('foreign_keys = ON');
    this.db.pragma('journal_mode = WAL');
  }

  private runExclusive<T>(fn: () => Promise<T>): Promise<T> {
    if (this.inTransaction) return fn();
    const prev = this.queue;
    let release!: () => void;
    this.queue = new Promise<void>((r) => {
      release = r;
    });
    return prev.then(async () => {
      try {
        return await fn();
      } finally {
        release();
      }
    });
  }

  async exec(sql: string): Promise<void> {
    await this.runExclusive(async () => {
      this.db.exec(sql);
    });
  }

  async run(sql: string, params: SqlParam[] = []): Promise<{ changes: number }> {
    return this.runExclusive(async () => {
      const info = this.db.prepare(sql).run(...params);
      return { changes: info.changes };
    });
  }

  async get<T = Record<string, unknown>>(
    sql: string,
    params: SqlParam[] = [],
  ): Promise<T | undefined> {
    return this.runExclusive(async () => this.db.prepare(sql).get(...params) as T | undefined);
  }

  async all<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []): Promise<T[]> {
    return this.runExclusive(async () => this.db.prepare(sql).all(...params) as T[]);
  }

  async transaction<T>(fn: () => Promise<T>): Promise<T> {
    if (this.inTransaction) return fn();
    return this.runExclusive(async () => {
      this.db.exec('BEGIN IMMEDIATE');
      this.inTransaction = true;
      try {
        const res = await fn();
        this.db.exec('COMMIT');
        return res;
      } catch (err) {
        this.db.exec('ROLLBACK');
        throw err;
      } finally {
        this.inTransaction = false;
      }
    });
  }

  async close(): Promise<void> {
    await this.runExclusive(async () => {
      this.db.close();
    });
  }
}

const tempDirs: string[] = [];

function createTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'muraiko-p5b-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('Phase 5B Android async SQLite integration (real SQLite)', () => {
  it('runs migrations in order on fresh DB and upgrades v1 -> v2 without losing rows', async () => {
    const dir = createTempDir();
    const dbPath = path.join(dir, 'upgrade.db');
    const driver = new SerializedAsyncSqliteDriver(dbPath);

    // Simulate v1 install
    const v1 = await runAsyncMigrations(driver, [MIGRATION_001_INITIAL]);
    expect(v1.applied).toEqual([1]);
    expect(v1.currentVersion).toBe(1);

    await driver.run(
      `INSERT INTO tasks (id, title, scheduled_date, due_date, completed, sort_order, created_at, updated_at)
       VALUES ('legacy-1', 'Existing v1 task', '2027-01-06', '2027-01-06', 0, 0, '2027-01-06T08:00:00Z', '2027-01-06T08:00:00Z')`,
    );

    // Simulate upgrade to v2
    const v2 = await runAsyncMigrations(driver);
    expect(v2.applied).toEqual([2]);
    expect(v2.currentVersion).toBe(2);

    const row = await driver.get<{ title: string; category: string }>(
      "SELECT title, category FROM tasks WHERE id = 'legacy-1'",
    );
    expect(row).toEqual({ title: 'Existing v1 task', category: 'Personal' });

    // Re-running migrations is a strict no-op (no duplicate execution)
    const noop = await runAsyncMigrations(driver);
    expect(noop.applied).toEqual([]);
    expect(noop.currentVersion).toBe(2);

    await driver.close();
  });

  it('rolls back failed transactions and enforces foreign-key & unique constraints', async () => {
    const dir = createTempDir();
    const dbPath = path.join(dir, 'tx.db');
    const driver = new SerializedAsyncSqliteDriver(dbPath);
    await runAsyncMigrations(driver);

    await expect(
      driver.transaction(async () => {
        await driver.run(
          `INSERT INTO tasks (id, title, scheduled_date, due_date, completed, sort_order, created_at, updated_at)
           VALUES ('t-roll', 'Should vanish', '2027-01-06', '2027-01-06', 0, 0, '2027-01-06T08:00:00Z', '2027-01-06T08:00:00Z')`,
        );
        throw new Error('simulated failure');
      }),
    ).rejects.toThrow('simulated failure');

    expect(await driver.get("SELECT id FROM tasks WHERE id = 't-roll'")).toBeUndefined();

    // Foreign key check: inserting habit_log for nonexistent habit must throw
    await expect(
      driver.run(
        `INSERT INTO habit_logs (habit_id, log_date, completed, source, updated_at)
         VALUES ('missing-habit', '2027-01-06', 1, 'manual', '2027-01-06T08:00:00Z')`,
      ),
    ).rejects.toThrow();

    // Unique primary key check on settings
    await driver.run(
      "INSERT INTO settings (key, value, updated_at) VALUES ('k1', '\"a\"', '2027-01-06T08:00:00Z')",
    );
    await expect(
      driver.run(
        "INSERT INTO settings (key, value, updated_at) VALUES ('k1', '\"b\"', '2027-01-06T08:00:00Z')",
      ),
    ).rejects.toThrow();

    await driver.close();
  });

  it('isolates Demo and Personal workspaces and persists across simulated restart', async () => {
    const dir = createTempDir();
    const factory = async (mode: 'demo' | 'personal') =>
      new SerializedAsyncSqliteDriver(path.join(dir, mode === 'demo' ? 'demo.db' : 'personal.db'));

    const mgr1 = new AsyncDatabaseManager(factory, 'personal');
    const api1 = createAsyncMuraikoApi(mgr1, 'android');

    const healthP = await api1.health();
    expect(healthP.platform).toBe('android');
    expect(healthP.schemaVersion).toBe(2);
    expect(healthP.offlineOnly).toBe(true);

    // Personal starts strictly empty (no Alex)
    const pToday = await api1.getTodaySnapshot('2027-01-06');
    expect(pToday.settings.userName).toBe('');
    expect(pToday.tasks.open).toHaveLength(0);
    expect(pToday.habits).toHaveLength(0);

    // Create personal records + concurrent mutations
    await Promise.all([
      api1.createTask({ date: '2027-01-06', title: 'Buy groceries', category: 'Personal' }),
      api1.createHabit({ date: '2027-01-06', title: 'Stretch 10 min' }),
      api1.createGoal({ date: '2027-01-06', title: 'Finish book', manualPercent: 40 }),
      api1.addJournalEntry({ date: '2027-01-06', title: 'Day 1', body: 'Offline journal entry.' }),
      api1.addTransaction({ date: '2027-01-06', type: 'income', amountCents: 50000, category: 'Salary' }),
    ]);

    // Switch to Demo — must have Alex and zero Personal leakage
    await api1.setWorkspace('demo');
    const dToday = await api1.getTodaySnapshot(DEMO_ANCHOR_DATE);
    expect(dToday.settings.userName).toBe('Alex');
    expect(dToday.dayPlan).toEqual({ done: 5, total: 9, percent: 56 });
    expect(dToday.tasks.open.some((t) => t.title === 'Buy groceries')).toBe(false);

    // Verify Move auto-links habit & Undo reverts both atomically on Android stack
    const moved = await api1.logMove({ date: DEMO_ANCHOR_DATE, deltaMinutes: 10 });
    expect(moved.snapshot.metrics.moveMinutes).toBe(30);
    expect(moved.snapshot.habits.find((h) => h.id === 'hab-move')?.completedToday).toBe(true);
    expect(moved.undo?.token).toBeTruthy();

    const undone = await api1.applyUndo({ date: DEMO_ANCHOR_DATE, token: moved.undo!.token });
    expect(undone.metrics.moveMinutes).toBe(20);
    expect(undone.habits.find((h) => h.id === 'hab-move')?.completedToday).toBe(false);

    // Verify Tasks, Calendar, and Insights services
    const tasksView = await api1.getTasksView({ today: DEMO_ANCHOR_DATE, filter: 'all' });
    expect(tasksView.counts.all).toBe(7);

    const schedRes = await api1.scheduleTask({
      date: DEMO_ANCHOR_DATE,
      taskId: 'task-1',
      eventDate: DEMO_ANCHOR_DATE,
      startTime: '10:30',
      durationMin: 45,
      category: 'Work',
    });
    expect(schedRes.snapshot.events.some((e) => e.taskId === 'task-1')).toBe(true);

    const cal = await api1.getCalendarSnapshot({ anchorDate: DEMO_ANCHOR_DATE, view: 'day' });
    expect(cal.conflictEventIds.length).toBeGreaterThanOrEqual(2);

    const insights = await api1.getInsightsSnapshot({
      weekAnchorDate: DEMO_ANCHOR_DATE,
      referenceToday: DEMO_ANCHOR_DATE,
    });
    expect(insights.hasAnyData).toBe(true);
    expect(insights.trend).toHaveLength(6);

    // Simulate full close & app restart
    await mgr1.closeAll();

    const mgr2 = new AsyncDatabaseManager(factory, 'personal');
    const api2 = createAsyncMuraikoApi(mgr2, 'android');
    const pAfter = await api2.getTodaySnapshot('2027-01-06');
    expect(pAfter.tasks.open.map((t) => t.title)).toEqual(['Buy groceries']);
    expect(pAfter.habits.map((h) => h.title)).toEqual(['Stretch 10 min']);
    expect(pAfter.goals.map((g) => g.title)).toEqual(['Finish book']);
    expect(pAfter.peek.journalEntriesToday).toBe(1);
    expect(pAfter.peek.monthlyBalanceCents).toBe(50000);
    expect(pAfter.tasks.open.some((t) => t.title === 'Book flights to Tokyo')).toBe(false);

    await mgr2.closeAll();
  });

  it('propagates database initialization failures honestly without substituting demo data', async () => {
    const mgr = new AsyncDatabaseManager(async () => {
      throw new Error('SQLite disk open failed');
    }, 'personal');
    const api = createAsyncMuraikoApi(mgr, 'android');

    await expect(api.health()).rejects.toThrow('SQLite disk open failed');
    await expect(api.getTodaySnapshot('2027-01-06')).rejects.toThrow('SQLite disk open failed');
  });
});
