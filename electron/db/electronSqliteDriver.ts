import Database from 'better-sqlite3';
import type { SqlParam, SyncSqlDriver } from '../../shared/platform/adapter';

/**
 * Node / Electron implementation of SyncSqlDriver backed by better-sqlite3.
 * Enforces WAL journaling, foreign keys, busy timeout, and parameterized statements.
 */
export class ElectronSqliteDriver implements SyncSqlDriver {
  private readonly db: Database.Database;

  constructor(filePath: string) {
    this.db = new Database(filePath);
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('foreign_keys = ON');
    this.db.pragma('busy_timeout = 5000');
    this.db.pragma('synchronous = NORMAL');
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
    this.db.close();
  }
}
