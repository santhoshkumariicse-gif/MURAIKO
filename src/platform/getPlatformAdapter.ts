import type {
  BackupDriver,
  NotificationDriver,
  PlatformAdapter,
} from '@shared/platform/adapter';
import { AsyncDatabaseManager } from '@shared/db/asyncDatabaseManager';
import { createAsyncMuraikoApi } from '@shared/services/createAsyncMuraikoApi';
import { CapacitorSqliteDriver } from './capacitorSqliteDriver';
import { detectPlatform } from './detectPlatform';

const webNotifications: NotificationDriver = {
  async requestPermission() {
    if (typeof Notification === 'undefined') return 'unsupported';
    const res = await Notification.requestPermission();
    return res === 'granted' ? 'granted' : 'denied';
  },
  async schedule(payload) {
    // Persistent reminder scheduling is outside Phase 5B scope.
    void payload;
  },
  async cancel(id) {
    void id;
  },
  async showNow(payload) {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification(payload.title, { body: payload.body });
    }
  },
};

const webBackup: BackupDriver = {
  async exportJson() {
    return { saved: false };
  },
  async importJson() {
    return { loaded: false };
  },
};

let androidAdapterSingleton: PlatformAdapter | null = null;
let androidDbManagerSingleton: AsyncDatabaseManager | null = null;

function getOrCreateAndroidAdapter(): PlatformAdapter {
  if (androidAdapterSingleton) return androidAdapterSingleton;

  androidDbManagerSingleton = new AsyncDatabaseManager(
    (mode) => CapacitorSqliteDriver.openForWorkspace(mode),
    'personal',
  );

  androidAdapterSingleton = {
    kind: 'android',
    api: createAsyncMuraikoApi(androidDbManagerSingleton, 'android'),
    notifications: webNotifications,
    backup: webBackup,
  };
  return androidAdapterSingleton;
}

/**
 * Returns the active PlatformAdapter based strictly on `detectPlatform()`.
 * - Electron (Windows): typed contextBridge `window.muraiko` backed by better-sqlite3.
 * - Capacitor (Android): native `@capacitor-community/sqlite` via shared async core.
 *   Never accesses `window.muraiko` or Electron IPC inside Android WebView.
 * - Standalone browser: returns `null`.
 */
export function getPlatformAdapter(): PlatformAdapter | null {
  const platform = detectPlatform();
  if (platform === 'electron' && typeof window !== 'undefined' && window.muraiko) {
    return {
      kind: 'windows',
      api: window.muraiko,
      notifications: webNotifications,
      backup: webBackup,
    };
  }
  if (platform === 'capacitor-android') {
    return getOrCreateAndroidAdapter();
  }
  return null;
}

export async function closeAndroidDatabase(): Promise<void> {
  if (androidDbManagerSingleton) {
    await androidDbManagerSingleton.closeAll();
  }
}
