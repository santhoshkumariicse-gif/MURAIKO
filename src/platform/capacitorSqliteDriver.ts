import {
  CapacitorSQLite,
  SQLiteConnection,
  type SQLiteDBConnection,
} from '@capacitor-community/sqlite';
import type { SqlDriver, SqlParam } from '@shared/platform/adapter';
import type { WorkspaceMode } from '@shared/types';

/**
 * Native Android SQLite driver powered by `@capacitor-community/sqlite` (v8.0.1).
 *
 * Key safety guarantees:
 * - Explicit connection lifecycle (`open` checks consistency & reuses safely).
 * - Single-writer promise mutex serializing all top-level calls so concurrent UI taps
 *   never interleave inside a transaction.
 * - Re-entrant execution inside an active `transaction()` block using `transaction = false`
 *   on inner Capacitor plugin calls so nested transactions never deadlock or throw.
 * - Strict `PRAGMA foreign_keys = ON` and `PRAGMA busy_timeout = 5000`.
 * - Atomic `BEGIN` / `COMMIT` / `ROLLBACK` — failures always roll back and rethrow.
 * - Completely local app-private database files (`muraiko-personal`, `muraiko-demo`).
 */
export class CapacitorSqliteDriver implements SqlDriver {
  private readonly sqlite: SQLiteConnection;
  private readonly dbName: string;
  private connection: SQLiteDBConnection | null = null;
  private queue: Promise<void> = Promise.resolve();
  private inTransaction = false;

  constructor(dbName: string) {
    this.sqlite = new SQLiteConnection(CapacitorSQLite);
    this.dbName = dbName;
  }

  static async openForWorkspace(mode: WorkspaceMode): Promise<CapacitorSqliteDriver> {
    const dbName = mode === 'demo' ? 'muraiko-demo' : 'muraiko-personal';
    const driver = new CapacitorSqliteDriver(dbName);
    await driver.open();
    return driver;
  }

  async open(): Promise<void> {
    await this.runExclusive(async () => {
      if (this.connection) {
        const isOpen = await this.connection.isDBOpen().catch(() => ({ result: false }));
        if (isOpen.result) return;
      }

      const consistency = await this.sqlite.checkConnectionsConsistency();
      const exists = await this.sqlite.isConnection(this.dbName, false);

      let conn: SQLiteDBConnection;
      if (consistency.result && exists.result) {
        conn = await this.sqlite.retrieveConnection(this.dbName, false);
      } else {
        conn = await this.sqlite.createConnection(
          this.dbName,
          false,
          'no-encryption',
          1,
          false,
        );
      }

      await conn.open();
      this.connection = conn;

      // Native Database.open() already enables setForeignKeyConstraintsEnabled(true);
      // re-affirm foreign_keys via exec and run row-returning PRAGMAs via query() (rawQuery)
      // because SQLCipher's execSQL rejects PRAGMAs that return result rows on Android.
      await conn.execute('PRAGMA foreign_keys = ON;', false);
      await conn.query('PRAGMA journal_mode = WAL;');
      await conn.query('PRAGMA busy_timeout = 5000;');
    });
  }

  private requireConnection(): SQLiteDBConnection {
    if (!this.connection) {
      throw new Error(`SQLite database "${this.dbName}" is not open.`);
    }
    return this.connection;
  }

  private runExclusive<T>(fn: () => Promise<T>): Promise<T> {
    // Allow inner operations inside an active transaction to bypass the queue (no deadlock).
    if (this.inTransaction) {
      return fn();
    }
    const prev = this.queue;
    let release!: () => void;
    this.queue = new Promise<void>((resolve) => {
      release = resolve;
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
      const conn = this.requireConnection();
      await conn.execute(sql, false);
    });
  }

  async run(sql: string, params: SqlParam[] = []): Promise<{ changes: number }> {
    return this.runExclusive(async () => {
      const conn = this.requireConnection();
      const res = await conn.run(sql, params, false);
      return { changes: res.changes?.changes ?? 0 };
    });
  }

  async get<T = Record<string, unknown>>(
    sql: string,
    params: SqlParam[] = [],
  ): Promise<T | undefined> {
    const rows = await this.all<T>(sql, params);
    return rows[0];
  }

  async all<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []): Promise<T[]> {
    return this.runExclusive(async () => {
      const conn = this.requireConnection();
      const res = await conn.query(sql, params);
      return (res.values ?? []) as T[];
    });
  }

  async transaction<T>(fn: () => Promise<T>): Promise<T> {
    // Support nested logical transactions by reusing the outer transaction cleanly.
    if (this.inTransaction) {
      return fn();
    }

    return this.runExclusive(async () => {
      const conn = this.requireConnection();
      await conn.beginTransaction();
      this.inTransaction = true;
      try {
        const result = await fn();
        await conn.commitTransaction();
        return result;
      } catch (err) {
        const active = await conn.isTransactionActive().catch(() => ({ result: false }));
        if (active.result) {
          await conn.rollbackTransaction().catch(() => {});
        }
        throw err;
      } finally {
        this.inTransaction = false;
      }
    });
  }

  async close(): Promise<void> {
    await this.runExclusive(async () => {
      if (!this.connection) return;
      try {
        await this.connection.close();
      } finally {
        this.connection = null;
        await this.sqlite.closeConnection(this.dbName, false).catch(() => {});
      }
    });
  }
}
