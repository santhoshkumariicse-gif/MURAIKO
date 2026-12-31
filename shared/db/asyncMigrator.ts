import type { SqlDriver } from '../platform/adapter';
import { nowLocalTimestamp } from '../dates';
import type { Migration } from './migrations/001_initial';
import { CURRENT_ALL_MIGRATIONS } from './migrator';

export async function getCurrentAsyncSchemaVersion(driver: SqlDriver): Promise<number> {
  const table = await driver.get<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='schema_migrations'",
  );
  if (!table) return 0;

  const row = await driver.get<{ max_version: number | null }>(
    'SELECT MAX(version) AS max_version FROM schema_migrations',
  );
  return row?.max_version ?? 0;
}

/**
 * Executes the exact same shared migration definitions (`CURRENT_ALL_MIGRATIONS`)
 * over an async `SqlDriver` (Android Capacitor SQLite or async test harnesses).
 * Each migration runs inside an atomic transaction and records its version to
 * prevent duplicate execution across app restarts or upgrades.
 */
export async function runAsyncMigrations(
  driver: SqlDriver,
  migrations: Migration[] = CURRENT_ALL_MIGRATIONS,
): Promise<{ applied: number[]; currentVersion: number }> {
  await driver.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version     INTEGER PRIMARY KEY,
      name        TEXT NOT NULL,
      applied_at  TEXT NOT NULL
    );
  `);

  const appliedRows = await driver.all<{ version: number }>('SELECT version FROM schema_migrations');
  const appliedVersions = new Set(appliedRows.map((r) => r.version));

  const ordered = [...migrations].sort((a, b) => a.version - b.version);
  const applied: number[] = [];

  for (const migration of ordered) {
    if (appliedVersions.has(migration.version)) continue;

    await driver.transaction(async () => {
      await driver.exec(migration.upSql);
      await driver.run(
        'INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)',
        [migration.version, migration.name, nowLocalTimestamp()],
      );
    });
    applied.push(migration.version);
  }

  return {
    applied,
    currentVersion: await getCurrentAsyncSchemaVersion(driver),
  };
}
