import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import Database from 'better-sqlite3';
import { afterEach, describe, expect, it } from 'vitest';
import { resolveAndMigrateUserData } from '../../electron/db/userDataMigration';

const tempDirs: string[] = [];

function makeAppData(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'muraikal-udm-'));
  tempDirs.push(dir);
  return dir;
}

function createValidDb(filePath: string, note: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const db = new Database(filePath);
  db.exec('CREATE TABLE markers (id INTEGER PRIMARY KEY, note TEXT NOT NULL);');
  db.prepare('INSERT INTO markers (id, note) VALUES (1, ?)').run(note);
  db.close();
}

function readMarker(filePath: string): string {
  const db = new Database(filePath, { readonly: true });
  const row = db.prepare('SELECT note FROM markers WHERE id = 1').get() as { note: string };
  db.close();
  return row.note;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('Phase 5D Windows userData preservation (MURAIKO -> MURAIKAL)', () => {
  it('Scenario 4: uses MURAIKAL when neither directory exists (fresh install)', () => {
    const appData = makeAppData();
    const res = resolveAndMigrateUserData(appData);
    expect(res.action).toBe('fresh-install');
    expect(res.targetDir).toBe(path.join(appData, 'MURAIKAL'));
    expect(res.copiedFiles).toEqual([]);
  });

  it('Scenario 2: uses MURAIKAL directly when only new directory exists', () => {
    const appData = makeAppData();
    const newDb = path.join(appData, 'MURAIKAL', 'muraiko-personal.db');
    createValidDb(newDb, 'new-only');

    const res = resolveAndMigrateUserData(appData);
    expect(res.action).toBe('use-new-existing');
    expect(res.targetDir).toBe(path.join(appData, 'MURAIKAL'));
    expect(readMarker(newDb)).toBe('new-only');
  });

  it('Scenarios 1 & 5: atomically copies valid legacy DB and leaves legacy untouched', () => {
    const appData = makeAppData();
    const legacyDb = path.join(appData, 'MURAIKO', 'muraiko-personal.db');
    const newDb = path.join(appData, 'MURAIKAL', 'muraiko-personal.db');
    createValidDb(legacyDb, 'legacy-data');

    const res = resolveAndMigrateUserData(appData);
    expect(res.action).toBe('migrated-from-legacy');
    expect(res.targetDir).toBe(path.join(appData, 'MURAIKAL'));
    expect(res.copiedFiles).toEqual(['muraiko-personal.db']);
    expect(fs.existsSync(legacyDb)).toBe(true);
    expect(readMarker(legacyDb)).toBe('legacy-data');
    expect(readMarker(newDb)).toBe('legacy-data');
  });

  it('Scenario 3: never overwrites or merges when both directories contain databases', () => {
    const appData = makeAppData();
    const legacyDb = path.join(appData, 'MURAIKO', 'muraiko-personal.db');
    const newDb = path.join(appData, 'MURAIKAL', 'muraiko-personal.db');
    createValidDb(legacyDb, 'legacy-data');
    createValidDb(newDb, 'new-data');

    const res = resolveAndMigrateUserData(appData);
    expect(res.action).toBe('both-exist-kept-new');
    expect(res.targetDir).toBe(path.join(appData, 'MURAIKAL'));
    expect(res.warnings.length).toBeGreaterThan(0);
    expect(readMarker(legacyDb)).toBe('legacy-data');
    expect(readMarker(newDb)).toBe('new-data');
  });

  it('Scenario 6: detects corrupted legacy DB, refuses to copy/delete, keeps legacy path', () => {
    const appData = makeAppData();
    const legacyDb = path.join(appData, 'MURAIKO', 'muraiko-personal.db');
    fs.mkdirSync(path.dirname(legacyDb), { recursive: true });
    fs.writeFileSync(legacyDb, 'NOT A VALID SQLITE FILE');

    const res = resolveAndMigrateUserData(appData);
    expect(res.action).toBe('legacy-corrupted-kept-legacy');
    expect(res.corruptedFiles).toEqual(['muraiko-personal.db']);
    expect(res.targetDir).toBe(path.join(appData, 'MURAIKO'));
    expect(fs.existsSync(legacyDb)).toBe(true);
    expect(fs.existsSync(path.join(appData, 'MURAIKAL', 'muraiko-personal.db'))).toBe(false);
  });

  it('Scenario 7: cleans up stale .migrating.tmp left by interrupted migration and retries safely', () => {
    const appData = makeAppData();
    const legacyDb = path.join(appData, 'MURAIKO', 'muraiko-personal.db');
    const newDir = path.join(appData, 'MURAIKAL');
    const staleTmp = path.join(newDir, 'muraiko-personal.db.migrating.tmp');
    createValidDb(legacyDb, 'recovered-after-interrupt');
    fs.mkdirSync(newDir, { recursive: true });
    fs.writeFileSync(staleTmp, 'partial garbage bytes');

    const res = resolveAndMigrateUserData(appData);
    expect(res.cleanedTempFiles).toEqual(['muraiko-personal.db.migrating.tmp']);
    expect(fs.existsSync(staleTmp)).toBe(false);
    expect(res.action).toBe('migrated-from-legacy');
    expect(readMarker(path.join(newDir, 'muraiko-personal.db'))).toBe('recovered-after-interrupt');
  });

  it('Scenario 8: subsequent restart after migration is an idempotent no-op', () => {
    const appData = makeAppData();
    createValidDb(path.join(appData, 'MURAIKO', 'muraiko-personal.db'), 'v1-data');

    const first = resolveAndMigrateUserData(appData);
    expect(first.action).toBe('migrated-from-legacy');

    // Simulate new writes inside MURAIKAL after migration
    const newDb = path.join(appData, 'MURAIKAL', 'muraiko-personal.db');
    const db = new Database(newDb);
    db.prepare('UPDATE markers SET note = ? WHERE id = 1').run('post-migration-edit');
    db.close();

    const second = resolveAndMigrateUserData(appData);
    expect(second.action).toBe('both-exist-kept-new');
    expect(second.copiedFiles).toEqual([]);
    expect(readMarker(newDb)).toBe('post-migration-edit');
  });
});
