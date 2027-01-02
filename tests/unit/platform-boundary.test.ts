import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Capacitor } from '@capacitor/core';
import { detectPlatform } from '@/platform/detectPlatform';
import { getPlatformAdapter } from '@/platform/getPlatformAdapter';

const ROOT = path.resolve(__dirname, '../..');

describe('Phase 5A platform boundary and offline Android config', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = originalWindow;
    }
  });

  it('classifies plain browser / non-native runtime as web without user-agent sniffing', () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(false);
    (globalThis as { window?: unknown }).window = { navigator: { userAgent: 'Android Electron' } };
    expect(detectPlatform()).toBe('web');
    expect(getPlatformAdapter()).toBeNull();
  });

  it('classifies Electron preload bridge as electron and exposes windows adapter', () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(false);
    const fakeBridge = { health: vi.fn() };
    (globalThis as { window?: unknown }).window = { muraiko: fakeBridge };
    expect(detectPlatform()).toBe('electron');
    const adapter = getPlatformAdapter();
    expect(adapter).not.toBeNull();
    expect(adapter?.kind).toBe('windows');
    expect(adapter?.api).toBe(fakeBridge);
  });

  it('classifies Capacitor Android without ever reading window.muraiko and returns android adapter', () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('android');
    const muraikoGetter = vi.fn(() => {
      throw new Error('Electron bridge must never be accessed on Android');
    });
    const fakeWindow: Record<string, unknown> = {};
    Object.defineProperty(fakeWindow, 'muraiko', { get: muraikoGetter });
    (globalThis as { window?: unknown }).window = fakeWindow;

    expect(detectPlatform()).toBe('capacitor-android');
    const adapter = getPlatformAdapter();
    expect(adapter).not.toBeNull();
    expect(adapter?.kind).toBe('android');
    expect(muraikoGetter).not.toHaveBeenCalled();
  });

  it('removes INTERNET permission and disables cloud auto-backup & cleartext in AndroidManifest.xml', () => {
    const manifest = fs.readFileSync(
      path.join(ROOT, 'android/app/src/main/AndroidManifest.xml'),
      'utf8',
    );
    expect(manifest).toContain('android:allowBackup="false"');
    expect(manifest).toContain('android:usesCleartextTraffic="false"');
    expect(manifest).toContain('android:networkSecurityConfig="@xml/network_security_config"');
    expect(manifest).toContain('android:windowSoftInputMode="adjustResize"');
    expect(manifest).toContain(
      '<uses-permission android:name="android.permission.INTERNET" tools:node="remove" />',
    );
    const permissionLines = manifest.match(/<uses-permission[^>]*>/g) ?? [];
    expect(permissionLines).toHaveLength(1);
  });

  it('keeps Capacitor config strictly offline with local dist assets only', () => {
    const raw = fs.readFileSync(
      path.join(ROOT, 'android/app/src/main/assets/capacitor.config.json'),
      'utf8',
    );
    const cfg = JSON.parse(raw) as {
      appId: string;
      appName: string;
      webDir: string;
      server?: { url?: string; cleartext?: boolean; androidScheme?: string };
      android?: { allowMixedContent?: boolean };
    };
    expect(cfg.appId).toBe('com.muraikal.app');
    expect(cfg.appName).toBe('MURAIKAL');
    expect(cfg.webDir).toBe('dist');
    expect(cfg.server?.url).toBeUndefined();
    expect(cfg.server?.cleartext).toBe(false);
    expect(cfg.server?.androidScheme).toBe('https');
    expect(cfg.android?.allowMixedContent).toBe(false);
  });

  it('hardens generated Android config.xml against wildcard origin access (DEF-018)', () => {
    const configXml = fs.readFileSync(
      path.join(ROOT, 'android/app/src/main/res/xml/config.xml'),
      'utf8',
    );
    expect(configXml).not.toMatch(/<access\s+origin="\*"/i);
    expect(configXml).toContain('<access origin="https://localhost" />');
  });
});
