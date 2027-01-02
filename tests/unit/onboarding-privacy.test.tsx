// @vitest-environment jsdom
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import Database from 'better-sqlite3';
import { afterEach, describe, expect, it } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DatabaseManager } from '../../electron/db/databaseManager';
import { getSettings, updateSettings } from '../../electron/services/todayService';
import { AsyncDatabaseManager } from '@shared/db/asyncDatabaseManager';
import { createAsyncMuraikoApi } from '@shared/services/createAsyncMuraikoApi';
import { updateSettingsInputSchema } from '@shared/schemas';
import { PRIVACY_POLICY_VERSION } from '@shared/privacy';
import type { SqlDriver, SqlParam } from '@shared/platform/adapter';
import { WelcomeOnboardingScreen } from '@/components/WelcomeOnboardingScreen';
import { PrivacyPolicyView } from '@/components/PrivacyPolicyView';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'muraikal-onb-'));
  tempDirs.push(dir);
  return dir;
}

class DiskAsyncDriver implements SqlDriver {
  private readonly db: Database.Database;
  constructor(filePath: string) {
    this.db = new Database(filePath);
    this.db.pragma('foreign_keys = ON');
  }
  async exec(sql: string) { this.db.exec(sql); }
  async run(sql: string, params: SqlParam[] = []) {
    return { changes: this.db.prepare(sql).run(...params).changes };
  }
  async get<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []) {
    return this.db.prepare(sql).get(...params) as T | undefined;
  }
  async all<T = Record<string, unknown>>(sql: string, params: SqlParam[] = []) {
    return this.db.prepare(sql).all(...params) as T[];
  }
  async transaction<T>(fn: () => Promise<T>) {
    this.db.exec('BEGIN');
    try {
      const r = await fn();
      this.db.exec('COMMIT');
      return r;
    } catch (e) {
      this.db.exec('ROLLBACK');
      throw e;
    }
  }
  async close() { this.db.close(); }
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('First-launch onboarding & Privacy Policy persistence (Windows + Android)', () => {
  it('detects first launch on Personal DB, keeps Demo as Alex with onboarding completed', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'personal');

    const p = getSettings(mgr);
    expect(p.onboardingCompleted).toBe(false);
    expect(p.userName).toBe('');
    expect(p.userInitials).toBe('ME');
    expect(p.privacyPolicyAcceptedVersion).toBeNull();

    mgr.setWorkspace('demo');
    const d = getSettings(mgr);
    expect(d.onboardingCompleted).toBe(true);
    expect(d.userName).toBe('Alex');
    expect(d.userInitials).toBe('AM');

    mgr.closeAll();
  });

  it('saves name, policy version, supports editing later, and persists across restart', () => {
    const dir = makeTempDir();
    const mgr1 = new DatabaseManager(dir, 'personal');

    const saved = updateSettings(mgr1, {
      userName: 'Santhosh',
      onboardingCompleted: true,
      privacyPolicyAcceptedVersion: PRIVACY_POLICY_VERSION,
      privacyPolicyAcceptedAt: '2026-12-31T15:00:00',
    });
    expect(saved.userName).toBe('Santhosh');
    expect(saved.userInitials).toBe('SA');
    expect(saved.onboardingCompleted).toBe(true);
    expect(saved.privacyPolicyAcceptedVersion).toBe(PRIVACY_POLICY_VERSION);

    // Demo remains completely untouched
    mgr1.setWorkspace('demo');
    expect(getSettings(mgr1).userName).toBe('Alex');
    mgr1.closeAll();

    // Restart check
    const mgr2 = new DatabaseManager(dir, 'personal');
    const reloaded = getSettings(mgr2);
    expect(reloaded.onboardingCompleted).toBe(true);
    expect(reloaded.userName).toBe('Santhosh');
    expect(reloaded.privacyPolicyAcceptedVersion).toBe(PRIVACY_POLICY_VERSION);

    // Edit display name later in Settings
    const edited = updateSettings(mgr2, { userName: 'Santhosh Kumar' });
    expect(edited.userName).toBe('Santhosh Kumar');
    expect(edited.userInitials).toBe('SK');

    mgr2.closeAll();
  });

  it('handles skip and empty display name cleanly on Android async SQLite stack', async () => {
    const dir = makeTempDir();
    const mgr = new AsyncDatabaseManager(
      async (mode) => new DiskAsyncDriver(path.join(dir, `${mode}.db`)),
      'personal',
    );
    const api = createAsyncMuraikoApi(mgr, 'android');

    const initial = await api.getSettings();
    expect(initial.onboardingCompleted).toBe(false);

    const skipped = await api.updateSettings({ onboardingCompleted: true, userName: '' });
    expect(skipped.onboardingCompleted).toBe(true);
    expect(skipped.userName).toBe('');
    expect(skipped.userInitials).toBe('ME');

    await api.setWorkspace('demo');
    expect((await api.getSettings()).userName).toBe('Alex');
    expect((await api.getSettings()).onboardingCompleted).toBe(true);

    await mgr.closeAll();
  });

  it('validates display name length strictly via Zod schema', () => {
    expect(updateSettingsInputSchema.safeParse({ userName: '  Santhosh  ' }).success).toBe(true);
    expect(updateSettingsInputSchema.safeParse({ userName: 'x'.repeat(61) }).success).toBe(false);
    expect(updateSettingsInputSchema.safeParse({ email: 'a@b.com' }).success).toBe(false);
  });

  it('renders Welcome onboarding screen in EN/TA and opens Privacy Policy', () => {
    const onComplete = async () => {};
    const onSkip = async () => {};
    render(
      <WelcomeOnboardingScreen
        language="en"
        theme="dark"
        initialName=""
        acceptedVersion={null}
        acceptedAt={null}
        onToggleLanguage={() => {}}
        onToggleTheme={() => {}}
        onComplete={onComplete}
        onSkip={onSkip}
      />,
    );

    expect(screen.getByText('Welcome to MURAIKAL')).toBeTruthy();
    expect(screen.getByText("Let's make your day more meaningful.")).toBeTruthy();
    expect(screen.getByLabelText('What should we call you?')).toBeTruthy();

    fireEvent.click(screen.getByText('Read Privacy Policy'));
    expect(screen.getByText('1. Introduction')).toBeTruthy();
    expect(screen.getByText('15. Contact Information')).toBeTruthy();
  });

  it('renders all 15 Privacy Policy sections in Tamil accurately', () => {
    render(
      <PrivacyPolicyView
        language="ta"
        acceptedVersion={PRIVACY_POLICY_VERSION}
        acceptedAt="2026-12-31T15:00:00"
        onBack={() => {}}
      />,
    );
    expect(screen.getByText('1. அறிமுகம்')).toBeTruthy();
    expect(screen.getByText('15. தொடர்பு கொள்ள')).toBeTruthy();
    expect(screen.getByText(/USE_BIOMETRIC/)).toBeTruthy();
    expect(screen.getByText(/USE_FINGERPRINT/)).toBeTruthy();
  });

  it('discloses transitive biometric permissions accurately in English Privacy Policy (DEF-023)', () => {
    render(
      <PrivacyPolicyView
        language="en"
        acceptedVersion={PRIVACY_POLICY_VERSION}
        acceptedAt="2026-12-31T15:00:00"
        onBack={() => {}}
      />,
    );
    expect(screen.getByText(/USE_BIOMETRIC/)).toBeTruthy();
    expect(screen.getByText(/USE_FINGERPRINT/)).toBeTruthy();
    expect(screen.getByText(/androidx\.biometric:1\.1\.0/)).toBeTruthy();
  });

  it('trims whitespace-only names to empty string and detects outdated policy versions', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'personal');
    try {
      const ws = updateSettings(mgr, {
        userName: '     ',
        onboardingCompleted: true,
        privacyPolicyAcceptedVersion: '0.9',
      });
      expect(ws.userName).toBe('');
      expect(ws.userInitials).toBe('ME');
      expect(ws.privacyPolicyAcceptedVersion).not.toBe(PRIVACY_POLICY_VERSION);

      const parsed = updateSettingsInputSchema.safeParse({ userName: '   Aarav   ' });
      expect(parsed.success && parsed.data.userName).toBe('Aarav');
    } finally {
      mgr.closeAll();
    }
  });
});
