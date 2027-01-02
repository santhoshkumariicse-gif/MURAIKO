import Database from 'better-sqlite3';
import type { SqlParam, SyncSqlDriver } from '../../shared/platform/adapter';

/**
 * Node / Electron implementation of SyncSqlDriver backed by better-sqlite3.
 * Enforces WAL journaling, foreign keys, busy timeout, and parameterized statements.
 */
export class ElectronSqliteDriver implements SyncSqlDriver {
  private readonly db: Database.Database;
  private closed = false;

  constructor(filePath: string) {
    const db = new Database(filePath);
    try {
      db.pragma('journal_mode = WAL');
      db.pragma('foreign_keys = ON');
      db.pragma('busy_timeout = 5000');
      db.pragma('synchronous = NORMAL');
    } catch (err) {
      // Ensure partially initialized handles are always released on Windows (no EBUSY leak)
      // while preserving the original SQLite initialization error.
      try {
        db.close();
      } catch {
        // Ignore secondary close errors so the root cause error is never masked.
      }
      throw err;
    }
    this.db = db;
  }

  getSqliteVersion(): string {
    const row = this.db.prepare('SELECT sqlite_version() AS version').get() as
      | { version: string }
      | undefined;
    return row?.version ?? 'unknown';
  }

  exec(sql: string): void {
    this.db.exec(sql);
  }

  run(sql: string, params: SqlParam[] = []): { changes: number } {
    const info = this.db.prepare(sql).run(...params);
    return { changes: info.changes };
  }

  get<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []): T | undefined {
    return this.db.prepare(sql).get(...params) as T | undefined;
  }

  all<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []): T[] {
    return this.db.prepare(sql).all(...params) as T[];
  }

  transaction<T>(fn: () => T): T {
    const tx = this.db.transaction(fn);
    return tx();
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    this.db.close();
  }
}
