import type {
  AppSettings,
  HealthCheckResult,
  TodaySnapshot,
  WorkspaceMode,
} from '../types';

export type SqlParam = string | number | null;

/**
 * Cross-platform SQLite driver abstraction.
 * Implemented by Electron better-sqlite3 (Windows) and Capacitor SQLite (Android).
 */
export interface SqlDriver {
  exec(sql: string): Promise<void>;
  run(sql: string, params?: SqlParam[]): Promise<{ changes: number }>;
  get<T = Record<string, unknown>>(sql: string, params?: SqlParam[]): Promise<T | undefined>;
  all<T = Record<string, unknown>>(sql: string, params?: SqlParam[]): Promise<T[]>;
  transaction<T>(fn: () => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

/**
 * Synchronous variant used by Node/Electron better-sqlite3 and Vitest.
 */
export interface SyncSqlDriver {
  exec(sql: string): void;
  run(sql: string, params?: SqlParam[]): { changes: number };
  get<T = Record<string, unknown>>(sql: string, params?: SqlParam[]): T | undefined;
  all<T = Record<string, unknown>>(sql: string, params?: SqlParam[]): T[];
  transaction<T>(fn: () => T): T;
  close(): void;
}

export interface LocalNotificationPayload {
  id: number;
  title: string;
  body: string;
  triggerAtIso?: string;
}

export interface NotificationDriver {
  requestPermission(): Promise<'granted' | 'denied' | 'unsupported'>;
  schedule(payload: LocalNotificationPayload): Promise<void>;
  cancel(id: number): Promise<void>;
  showNow(payload: Omit<LocalNotificationPayload, 'triggerAtIso'>): Promise<void>;
}

export interface BackupDriver {
  exportJson(suggestedFileName: string, jsonContent: string): Promise<{ saved: boolean; path?: string }>;
  importJson(): Promise<{ loaded: boolean; content?: string; path?: string }>;
}

export interface MuraikoApi {
  health(): Promise<HealthCheckResult>;
  getWorkspace(): Promise<WorkspaceMode>;
  setWorkspace(mode: WorkspaceMode): Promise<WorkspaceMode>;
  getSettings(): Promise<AppSettings>;
  updateSettings(patch: Partial<AppSettings>): Promise<AppSettings>;
  getTodaySnapshot(date: string): Promise<TodaySnapshot>;
}

export interface PlatformAdapter {
  readonly kind: 'windows' | 'android' | 'web';
  readonly api: MuraikoApi;
  readonly notifications: NotificationDriver;
  readonly backup: BackupDriver;
}
