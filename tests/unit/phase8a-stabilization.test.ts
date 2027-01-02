import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ElectronSqliteDriver } from '../../electron/db/electronSqliteDriver';
import {
  buildStartupErrorHtml,
  focusExistingWindow,
  sanitizeDiagnosticMessage,
  tryInitializeDatabase,
} from '../../electron/startup/startupGuard';

const ROOT = path.resolve(__dirname, '..', '..');
const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'muraikal-p8a-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('Phase 8A stabilization & database reliability', () => {
  it('closes handle safely and preserves error when opening a corrupt database (DEF-010)', () => {
    const dir = makeTempDir();
    const corruptPath = path.join(dir, 'corrupt.db');
    fs.writeFileSync(corruptPath, 'NOT_A_VALID_SQLITE_FILE_HEADER_'.repeat(32));

    expect(() => new ElectronSqliteDriver(corruptPath)).toThrow(/not a database/i);

    // If the handle leaked on Windows, unlinkSync would throw EBUSY.
    expect(() => fs.unlinkSync(corruptPath)).not.toThrow();
    expect(fs.existsSync(corruptPath)).toBe(false);
  });

  it('allows idempotent double-close on ElectronSqliteDriver without throwing (DEF-010)', () => {
    const dir = makeTempDir();
    const dbPath = path.join(dir, 'valid.db');
    const driver = new ElectronSqliteDriver(dbPath);
    expect(driver.getSqliteVersion()).toMatch(/^\d+\.\d+/);
    expect(() => driver.close()).not.toThrow();
    expect(() => driver.close()).not.toThrow();
  });

  it('captures startup DB errors non-destructively and sanitizes local paths (DEF-008)', () => {
    const err = Object.assign(
      new Error('Failed at C:\\Users\\Example\\AppData\\Roaming\\MURAIKAL\\muraiko-personal.db'),
      { code: 'SQLITE_NOTADB' },
    );
    const result = tryInitializeDatabase(() => {
      throw err;
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errorCode).toBe('SQLITE_NOTADB');
      expect(result.summary).not.toContain('C:\\Users\\Example');
      expect(result.summary).toContain('[local-path]');

      const html = buildStartupErrorHtml(result);
      expect(html).toContain("default-src 'none'");
      expect(html).toContain('SQLITE_NOTADB');
      expect(html).toContain('not</strong> been deleted');
    }

    expect(sanitizeDiagnosticMessage('Error /var/data/user/secret.db failed')).toContain(
      '[local-path]',
    );
  });

  it('escapes HTML injection payloads inside startup error page (DEF-008)', () => {
    const html = buildStartupErrorHtml({
      ok: false,
      errorCode: '<script>alert(1)</script>',
      summary: 'bad <img src=x onerror=alert(2)>',
    });
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<img ');
    expect(html).toContain('&lt;script&gt;');
  });

  it('restores, shows, and focuses existing window on second-instance launch (DEF-016)', () => {
    const win = {
      isMinimized: vi.fn(() => true),
      restore: vi.fn(),
      show: vi.fn(),
      focus: vi.fn(),
    };
    expect(focusExistingWindow(win)).toBe(true);
    expect(win.restore).toHaveBeenCalledTimes(1);
    expect(win.show).toHaveBeenCalledTimes(1);
    expect(win.focus).toHaveBeenCalledTimes(1);
    expect(focusExistingWindow(null)).toBe(false);
  });

  it('keeps package.json version aligned with Android versionName (DEF-012)', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as {
      version: string;
      productName: string;
      build: { appId: string; productName: string };
    };
    const gradle = fs.readFileSync(path.join(ROOT, 'android/app/build.gradle'), 'utf8');
    const match = gradle.match(/versionName\s+"([^"]+)"/);
    expect(match?.[1]).toBe(pkg.version);
    expect(pkg.productName).toBe('MURAIKAL');
    expect(pkg.build.productName).toBe('MURAIKAL');
    expect(pkg.build.appId).toBe('com.muraikal.app');
  });
});
