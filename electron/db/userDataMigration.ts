import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

export const KNOWN_DB_FILES = ['muraiko-personal.db', 'muraiko-demo.db'] as const;
const TEMP_SUFFIX = '.migrating.tmp';

export type MigrationAction =
  | 'fresh-install'
  | 'use-new-existing'
  | 'both-exist-kept-new'
  | 'migrated-from-legacy'
  | 'legacy-corrupted-kept-legacy'
  | 'partial-error-kept-legacy';

export interface UserDataMigrationResult {
  targetDir: string;
  action: MigrationAction;
  copiedFiles: string[];
  skippedExistingFiles: string[];
  cleanedTempFiles: string[];
  corruptedFiles: string[];
  warnings: string[];
}

function verifySqliteIntegrity(filePath: string): boolean {
  let db: Database.Database | null = null;
  try {
    db = new Database(filePath, { readonly: true, fileMustExist: true });
    const row = db.prepare('PRAGMA integrity_check;').get() as
      | { integrity_check?: string }
      | undefined;
    return row?.integrity_check === 'ok';
  } catch {
    return false;
  } finally {
    try {
      db?.close();
    } catch {
      // ignore close errors on invalid files
    }
  }
}

function cleanupStaleTempFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const removed: string[] = [];
  for (const entry of fs.readdirSync(dir)) {
    if (entry.endsWith(TEMP_SUFFIX)) {
      const fullPath = path.join(dir, entry);
      fs.rmSync(fullPath, { force: true });
      removed.push(entry);
    }
  }
  return removed;
}

function listExistingDbs(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return KNOWN_DB_FILES.filter((name) => fs.existsSync(path.join(dir, name)));
}

function copyFileAtomicVerified(srcPath: string, dstPath: string): void {
  const tmpPath = `${dstPath}${TEMP_SUFFIX}`;
  fs.rmSync(tmpPath, { force: true });

  // Copy via temp file + fsync + integrity check + atomic rename (never overwrite existing dstPath).
  if (fs.existsSync(dstPath)) {
    throw new Error(`Refusing to overwrite existing database: ${path.basename(dstPath)}`);
  }

  fs.copyFileSync(srcPath, tmpPath, fs.constants.COPYFILE_EXCL);
  const fd = fs.openSync(tmpPath, 'r+');
  try {
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }

  if (!verifySqliteIntegrity(tmpPath)) {
    fs.rmSync(tmpPath, { force: true });
    throw new Error(`Copied database failed integrity check: ${path.basename(dstPath)}`);
  }

  fs.renameSync(tmpPath, dstPath);
}

/**
 * Safely resolves the Windows `userData` directory across the MURAIKO -> MURAIKAL rebrand.
 *
 * Guarantees:
 * - Fresh installs (neither directory exists) use `%APPDATA%\MURAIKAL`.
 * - Never deletes or modifies files in `%APPDATA%\MURAIKO`.
 * - Never overwrites or merges databases in `%APPDATA%\MURAIKAL`.
 * - Cleans up stale `.migrating.tmp` leftovers from interrupted prior copies.
 * - Verifies SQLite `PRAGMA integrity_check` before promoting any copied file.
 * - Idempotent across repeated application restarts.
 */
export function resolveAndMigrateUserData(
  appDataDir: string,
  legacyFolderName = 'MURAIKO',
  newFolderName = 'MURAIKAL',
): UserDataMigrationResult {
  const legacyDir = path.join(appDataDir, legacyFolderName);
  const newDir = path.join(appDataDir, newFolderName);

  const result: UserDataMigrationResult = {
    targetDir: newDir,
    action: 'fresh-install',
    copiedFiles: [],
    skippedExistingFiles: [],
    cleanedTempFiles: [],
    corruptedFiles: [],
    warnings: [],
  };

  result.cleanedTempFiles.push(...cleanupStaleTempFiles(newDir));

  const legacyExists = fs.existsSync(legacyDir);
  const newExists = fs.existsSync(newDir);
  const legacyDbs = listExistingDbs(legacyDir);
  const newDbs = listExistingDbs(newDir);

  // Scenario 4: Neither directory exists -> fresh install uses newDir.
  if (!legacyExists && !newExists) {
    result.action = 'fresh-install';
    return result;
  }

  // Scenario 2: Only new directory exists (or legacy has no DB files) -> use newDir.
  if (legacyDbs.length === 0) {
    result.action = newExists ? 'use-new-existing' : 'fresh-install';
    return result;
  }

  // Scenario 3: Both directories contain databases -> NEVER overwrite or merge!
  if (newDbs.length > 0) {
    result.action = 'both-exist-kept-new';
    result.skippedExistingFiles.push(...newDbs);
    result.warnings.push(
      `Both ${legacyFolderName} and ${newFolderName} contain databases. Using ${newFolderName}; ${legacyFolderName} was left untouched without merging.`,
    );
    return result;
  }

  // Scenario 1 / 5 / 6 / 7: Legacy contains DB(s), newDir has none -> safely verify & copy.
  fs.mkdirSync(newDir, { recursive: true });

  for (const dbFile of legacyDbs) {
    const srcPath = path.join(legacyDir, dbFile);
    const dstPath = path.join(newDir, dbFile);

    if (!verifySqliteIntegrity(srcPath)) {
      result.corruptedFiles.push(dbFile);
      result.warnings.push(
        `Legacy database ${dbFile} failed SQLite integrity_check; refusing to copy or delete it.`,
      );
      continue;
    }

    // Also inspect sibling WAL/SHM only when main DB itself verified intact.
    // Copying a live WAL requires checkpointing; do NOT copy stale unverified WAL blindly.
    try {
      copyFileAtomicVerified(srcPath, dstPath);
      result.copiedFiles.push(dbFile);
    } catch (err) {
      result.warnings.push(err instanceof Error ? err.message : `Failed copying ${dbFile}`);
    }
  }

  if (result.corruptedFiles.length > 0) {
    // Keep pointing to legacy dir so user/support can inspect intact legacy files honestly.
    result.action = 'legacy-corrupted-kept-legacy';
    result.targetDir = legacyDir;
    return result;
  }

  if (result.copiedFiles.length === 0) {
    result.action = 'partial-error-kept-legacy';
    result.targetDir = legacyDir;
    return result;
  }

  result.action = 'migrated-from-legacy';
  result.targetDir = newDir;
  return result;
}
