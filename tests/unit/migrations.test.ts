import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { DatabaseManager } from '../../electron/db/databaseManager';
import { getTodaySnapshot, updateSettings } from '../../electron/services/todayService';
import { DEMO_ANCHOR_DATE } from '../../shared/db/seedDemo';
import { getCurrentSchemaVersion, runMigrations } from '../../shared/db/migrator';
import { MIGRATION_001_INITIAL } from '../../shared/db/migrations/001_initial';
import { ElectronSqliteDriver } from '../../electron/db/electronSqliteDriver';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'muraiko-test-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe('SQLite migrations, workspace isolation & demo seed', () => {
  it('runs migrations 001->002 idempotently and enforces schema version 2', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'personal');
    try {
      const driver = mgr.getDriver('personal');
      expect(mgr.getSchemaVersion('personal')).toBe(2);

      const rerun = runMigrations(driver);
      expect(rerun.applied).toEqual([]);
      expect(rerun.currentVersion).toBe(2);

      const tables = driver
        .all<{ name: string }>("SELECT name FROM sqlite_master WHERE type='table'")
        .map((r) => r.name);
      expect(tables).toEqual(
        expect.arrayContaining([
          'schema_migrations',
          'settings',
          'goals',
          'tasks',
          'habits',
          'habit_logs',
          'daily_metrics',
          'schedule_events',
          'journal_entries',
          'transactions',
          'focus_sessions',
          'reminders',
        ]),
      );
    } finally {
      mgr.closeAll();
    }
  });

  it('keeps personal workspace completely free of Alex demo data', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'personal');
    try {
      const snap = getTodaySnapshot(mgr, DEMO_ANCHOR_DATE);
      expect(snap.workspace).toBe('personal');
      expect(snap.settings.userName).toBe('');
      expect(snap.settings.userInitials).toBe('ME');
      expect(snap.tasks.open).toHaveLength(0);
      expect(snap.tasks.done).toHaveLength(0);
      expect(snap.habits).toHaveLength(0);
      expect(snap.goals).toHaveLength(0);
    } finally {
      mgr.closeAll();
    }
  });

  it('seeds Demo DB matching the LifePilot 2027 reference initial state', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'demo');
    try {
      const snap = getTodaySnapshot(mgr, DEMO_ANCHOR_DATE);
      expect(snap.workspace).toBe('demo');
      expect(snap.settings.userName).toBe('Alex');
      expect(snap.settings.userInitials).toBe('AM');
      expect(snap.tasks.open).toHaveLength(3);
      expect(snap.tasks.done).toHaveLength(2);
      expect(snap.tasks.overdueCount).toBe(4);
      expect(snap.habits).toHaveLength(4);
      expect(snap.habitsDoneToday).toBe(3);
      expect(snap.dayPlan).toEqual({ done: 5, total: 9, percent: 56 });
      expect(snap.metrics.waterGlasses).toBe(5);
      expect(snap.metrics.sleepHours).toBe(7.5);
      expect(snap.metrics.moveMinutes).toBe(20);
      expect(snap.goals).toHaveLength(3);
      expect(snap.events).toHaveLength(4);
    } finally {
      mgr.closeAll();
    }
  });

  it('persists settings across reopen in separate DB files', () => {
    const dir = makeTempDir();
    const mgr1 = new DatabaseManager(dir, 'personal');
    updateSettings(mgr1, { userName: 'Santhosh Kumar', theme: 'light' });
    mgr1.closeAll();

    const mgr2 = new DatabaseManager(dir, 'personal');
    try {
      const snap = getTodaySnapshot(mgr2, DEMO_ANCHOR_DATE);
      expect(snap.settings.userName).toBe('Santhosh Kumar');
      expect(snap.settings.userInitials).toBe('SK');
      expect(snap.settings.theme).toBe('light');

      // Demo workspace remains untouched and isolated
      mgr2.setWorkspace('demo');
      const demoSnap = getTodaySnapshot(mgr2, DEMO_ANCHOR_DATE);
      expect(demoSnap.settings.userName).toBe('Alex');
      expect(demoSnap.settings.theme).toBe('dark');
    } finally {
      mgr2.closeAll();
    }
  });

  it('enforces foreign keys and rolls back failed transactions atomically', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'personal');
    try {
      const driver = mgr.getDriver('personal');

      // Foreign key rejection: habit_logs pointing to missing habit_id must fail
      expect(() =>
        driver.run(
          "INSERT INTO habit_logs (habit_id, log_date, completed, source, updated_at) VALUES (?, ?, 1, 'manual', ?)",
          ['missing-habit', DEMO_ANCHOR_DATE, '2027-01-06T00:00:00.000Z'],
        ),
      ).toThrow(/FOREIGN KEY/i);

      // Atomic transaction rollback: first insert must revert when second statement throws
      expect(() =>
        driver.transaction(() => {
          driver.run(
            "INSERT INTO goals (id, title, created_at, updated_at) VALUES ('g-tx', 'Temp goal', '2027-01-06T00:00:00Z', '2027-01-06T00:00:00Z')",
          );
          driver.run(
            "INSERT INTO habit_logs (habit_id, log_date, completed, source, updated_at) VALUES ('bad-fk', '2027-01-06', 1, 'manual', '2027-01-06T00:00:00Z')",
          );
        }),
      ).toThrow(/FOREIGN KEY/i);

      expect(driver.get('SELECT id FROM goals WHERE id = ?', ['g-tx'])).toBeUndefined();
    } finally {
      mgr.closeAll();
    }
  });

  it('keeps preload IPC channel literals in sync with shared IPC_CHANNELS', () => {
    const preloadSource = fs.readFileSync(
      path.resolve(__dirname, '..', '..', 'electron', 'preload.ts'),
      'utf8',
    );
    expect(preloadSource).not.toMatch(/from\s+['"]\.\.\/shared\/schemas['"]/);
    for (const ch of [
      'app:health',
      'workspace:get',
      'workspace:set',
      'settings:get',
      'settings:update',
      'today:getSnapshot',
    ]) {
      expect(preloadSource).toContain(`'${ch}'`);
    }
  });

  it('upgrades a v1 database to v2 non-destructively preserving existing tasks', () => {
    const dir = makeTempDir();
    const dbPath = path.join(dir, 'muraiko-personal.db');
    const raw = new ElectronSqliteDriver(dbPath);
    runMigrations(raw, [MIGRATION_001_INITIAL]);
    expect(getCurrentSchemaVersion(raw)).toBe(1);
    raw.run(
      "INSERT INTO tasks (id, title, scheduled_date, due_date, completed, sort_order, created_at, updated_at) VALUES ('legacy-1', 'Keep me on upgrade', '2027-01-06', '2027-01-06', 0, 0, '2027-01-06T00:00:00Z', '2027-01-06T00:00:00Z')",
    );
    raw.close();

    const upgraded = new DatabaseManager(dir, 'personal');
    try {
      expect(upgraded.getSchemaVersion('personal')).toBe(2);
      const snap = getTodaySnapshot(upgraded, '2027-01-06');
      expect(snap.tasks.open).toHaveLength(1);
      expect(snap.tasks.open[0].title).toBe('Keep me on upgrade');
      expect(snap.tasks.open[0].category).toBe('Personal');
    } finally {
      upgraded.closeAll();
    }
  });
});
