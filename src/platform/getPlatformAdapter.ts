import type {
  BackupDriver,
  NotificationDriver,
  PlatformAdapter,
} from '@shared/platform/adapter';

const webNotifications: NotificationDriver = {
  async requestPermission() {
    if (typeof Notification === 'undefined') return 'unsupported';
    const res = await Notification.requestPermission();
    return res === 'granted' ? 'granted' : 'denied';
  },
  async schedule(payload) {
    // Phase 5 wires persistent offline reminder scheduling (Electron main / Android AlarmManager)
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

/**
 * Returns the active PlatformAdapter.
 * - Windows (Electron): uses typed contextBridge `window.muraiko` backed by better-sqlite3.
 * - Android (Capacitor): will plug in `@capacitor-community/sqlite` adapter in Phase 8.
 */
export function getPlatformAdapter(): PlatformAdapter | null {
  if (typeof window !== 'undefined' && window.muraiko) {
    return {
      kind: 'windows',
      api: window.muraiko,
      notifications: webNotifications,
      backup: webBackup,
    };
  }
  return null;
}
