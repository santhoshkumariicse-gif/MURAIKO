import type { SqlDriver } from '../platform/adapter';
import type { WorkspaceMode } from '../types';
import { getCurrentAsyncSchemaVersion, runAsyncMigrations } from './asyncMigrator';
import { seedAsyncDemoWorkspace, seedAsyncPersonalWorkspace } from './asyncSeedDemo';

export type AsyncSqlDriverFactory = (mode: WorkspaceMode) => Promise<SqlDriver>;

/**
 * Platform-neutral async SQLite manager preserving strict isolation between
 * `muraiko-personal` and `muraiko-demo` databases.
 * Never swallows initialization failures or substitutes demo data on error.
 */
export class AsyncDatabaseManager {
  private readonly createDriver: AsyncSqlDriverFactory;
  private mode: WorkspaceMode;
  private drivers: Partial<Record<WorkspaceMode, SqlDriver>> = {};
  private opening: Partial<Record<WorkspaceMode, Promise<SqlDriver>>> = {};

  constructor(createDriver: AsyncSqlDriverFactory, initialMode: WorkspaceMode = 'personal') {
    this.createDriver = createDriver;
    this.mode = initialMode;
  }

  getDbLabel(mode: WorkspaceMode = this.mode): string {
    return mode === 'demo' ? 'muraiko-demo.db' : 'muraiko-personal.db';
  }

  getWorkspace(): WorkspaceMode {
    return this.mode;
  }

  async setWorkspace(mode: WorkspaceMode): Promise<WorkspaceMode> {
    await this.getDriver(mode);
    this.mode = mode;
    return this.mode;
  }

  async getDriver(mode: WorkspaceMode = this.mode): Promise<SqlDriver> {
    const existing = this.drivers[mode];
    if (existing) return existing;

    const pending = this.opening[mode];
    if (pending) return pending;

    const promise = (async () => {
      let driver: SqlDriver | null = null;
      try {
        driver = await this.createDriver(mode);
        await runAsyncMigrations(driver);
        if (mode === 'demo') {
          await seedAsyncDemoWorkspace(driver);
        } else {
          await seedAsyncPersonalWorkspace(driver);
        }
        this.drivers[mode] = driver;
        return driver;
      } catch (err) {
        if (driver) {
          await driver.close().catch(() => {});
        }
        throw err;
      } finally {
        delete this.opening[mode];
      }
    })();

    this.opening[mode] = promise;
    return promise;
  }

  async getSchemaVersion(mode: WorkspaceMode = this.mode): Promise<number> {
    return getCurrentAsyncSchemaVersion(await this.getDriver(mode));
  }

  async getSqliteVersion(mode: WorkspaceMode = this.mode): Promise<string> {
    const driver = await this.getDriver(mode);
    const row = await driver.get<{ v: string }>('SELECT sqlite_version() AS v');
    return row?.v ?? 'unknown';
  }

  async closeAll(): Promise<void> {
    const modes = Object.keys(this.drivers) as WorkspaceMode[];
    for (const mode of modes) {
      const driver = this.drivers[mode];
      delete this.drivers[mode];
      if (driver) {
        await driver.close();
      }
    }
  }
}
