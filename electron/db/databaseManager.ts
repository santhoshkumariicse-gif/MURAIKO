import fs from 'node:fs';
import path from 'node:path';
import type { WorkspaceMode } from '../../shared/types';
import { getCurrentSchemaVersion, runMigrations } from '../../shared/db/migrator';
import { seedDemoWorkspace, seedPersonalWorkspace } from '../../shared/db/seedDemo';
import { ElectronSqliteDriver } from './electronSqliteDriver';

export class DatabaseManager {
  private readonly userDataDir: string;
  private mode: WorkspaceMode = 'personal';
  private drivers: Partial<Record<WorkspaceMode, ElectronSqliteDriver>> = {};

  constructor(userDataDir: string, initialMode: WorkspaceMode = 'personal') {
    this.userDataDir = userDataDir;
    this.mode = initialMode;
    fs.mkdirSync(this.userDataDir, { recursive: true });
    // Initialize both workspace DBs lazily or on demand
    this.getDriver(this.mode);
  }

  getFilePath(mode: WorkspaceMode): string {
    const filename = mode === 'demo' ? 'muraiko-demo.db' : 'muraiko-personal.db';
    return path.join(this.userDataDir, filename);
  }

  getWorkspace(): WorkspaceMode {
    return this.mode;
  }

  setWorkspace(mode: WorkspaceMode): WorkspaceMode {
    this.mode = mode;
    this.getDriver(mode);
    return this.mode;
  }

  getDriver(mode: WorkspaceMode = this.mode): ElectronSqliteDriver {
    const existing = this.drivers[mode];
    if (existing) return existing;

    const dbPath = this.getFilePath(mode);
    const driver = new ElectronSqliteDriver(dbPath);
    runMigrations(driver);
    if (mode === 'demo') {
      seedDemoWorkspace(driver);
    } else {
      seedPersonalWorkspace(driver);
    }
    this.drivers[mode] = driver;
    return driver;
  }

  getSchemaVersion(mode: WorkspaceMode = this.mode): number {
    return getCurrentSchemaVersion(this.getDriver(mode));
  }

  getSqliteVersion(mode: WorkspaceMode = this.mode): string {
    return this.getDriver(mode).getSqliteVersion();
  }

  closeAll(): void {
    for (const key of Object.keys(this.drivers) as WorkspaceMode[]) {
      this.drivers[key]?.close();
      delete this.drivers[key];
    }
  }
}
