import type { SyncSqlDriver } from '../platform/adapter';
import { nowLocalTimestamp } from '../dates';
import { ALL_MIGRATIONS as MIGRATIONS_V1, type Migration } from './migrations/001_initial';
import { MIGRATION_002_TASK_CATEGORY } from './migrations/002_task_category';

export const CURRENT_ALL_MIGRATIONS: Migration[] = [
  ...MIGRATIONS_V1,
  MIGRATION_002_TASK_CATEGORY,
];

export function getCurrentSchemaVersion(driver: SyncSqlDriver): number {
  const table = driver.get<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type='table' AND name='schema_migrations'",
  );
  if (!table) return 0;

  const row = driver.get<{ max_version: number | null }>(
    'SELECT MAX(version) AS max_version FROM schema_migrations',
  );
  return row?.max_version ?? 0;
}

export function runMigrations(
  driver: SyncSqlDriver,
  migrations: Migration[] = CURRENT_ALL_MIGRATIONS,
): { applied: number[]; currentVersion: number } {
  // Ensure tracking table exists before reading version
  driver.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version     INTEGER PRIMARY KEY,
      name        TEXT NOT NULL,
      applied_at  TEXT NOT NULL
    );
  `);

  const appliedVersions = new Set(
    driver.all<{ version: number }>('SELECT version FROM schema_migrations').map((r) => r.version),
  );

  const ordered = [...migrations].sort((a, b) => a.version - b.version);
  const applied: number[] = [];

  for (const migration of ordered) {
    if (appliedVersions.has(migration.version)) continue;

    driver.transaction(() => {
      driver.exec(migration.upSql);
      driver.run(
        'INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)',
        [migration.version, migration.name, nowLocalTimestamp()],
      );
    });
    applied.push(migration.version);
  }

  return {
    applied,
    currentVersion: getCurrentSchemaVersion(driver),
  };
}
