import type {
  AppSettings,
  CalendarSnapshot,
  CalendarViewMode,
  EventCategory,
  HealthCheckResult,
  InsightsSnapshot,
  MutationResult,
  TaskCategory,
  TaskFilterId,
  TasksViewSnapshot,
  TodaySnapshot,
  WorkspaceMode,
} from '../types';

export type SqlParam = string | number | null;

export interface SqlDriver {
  exec(sql: string): Promise<void>;
  run(sql: string, params?: SqlParam[]): Promise<{ changes: number }>;
  get<T = Record<string, unknown>>(sql: string, params?: SqlParam[]): Promise<T | undefined>;
  all<T = Record<string, unknown>>(sql: string, params?: SqlParam[]): Promise<T[]>;
  transaction<T>(fn: () => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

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
  getInsightsSnapshot(input: { weekAnchorDate: string; referenceToday: string }): Promise<InsightsSnapshot>;
  getTasksView(input: {
    today: string;
    filter?: TaskFilterId;
    category?: 'all' | TaskCategory;
    goalId?: string;
    search?: string;
  }): Promise<TasksViewSnapshot>;
  getCalendarSnapshot(input: {
    anchorDate: string;
    view: CalendarViewMode;
    search?: string;
  }): Promise<CalendarSnapshot>;

  createTask(input: {
    date: string;
    title: string;
    notes?: string;
    scheduledDate?: string | null;
    dueDate?: string | null;
    scheduledTime?: string | null;
    durationMin?: number | null;
    priority?: 0 | 1;
    category?: TaskCategory;
    isTopThree?: boolean;
    goalId?: string | null;
  }): Promise<MutationResult>;
  updateTask(input: {
    date: string;
    id: string;
    title?: string;
    notes?: string;
    scheduledDate?: string | null;
    dueDate?: string | null;
    scheduledTime?: string | null;
    durationMin?: number | null;
    priority?: 0 | 1;
    category?: TaskCategory;
    isTopThree?: boolean;
    goalId?: string | null;
  }): Promise<MutationResult>;
  toggleTask(input: { date: string; id: string }): Promise<MutationResult>;
  deleteTask(input: { date: string; id: string }): Promise<MutationResult>;
  rescheduleTask(input: { date: string; id: string; targetDate: string }): Promise<MutationResult>;
  scheduleTask(input: {
    date: string;
    taskId: string;
    eventDate: string;
    startTime: string;
    durationMin: number;
    category?: EventCategory;
  }): Promise<MutationResult>;

  createHabit(input: {
    date: string;
    title: string;
    linkedMetric?: 'water' | 'move' | 'sleep' | 'journal' | null;
    targetThreshold?: number | null;
  }): Promise<MutationResult>;
  deleteHabit(input: { date: string; id: string }): Promise<MutationResult>;
  toggleHabit(input: { date: string; habitId: string; logDate: string }): Promise<MutationResult>;

  adjustWater(input: { date: string; delta: number }): Promise<MutationResult>;
  logMove(input: { date: string; deltaMinutes: number }): Promise<MutationResult>;
  setSleep(input: { date: string; logDate: string; hours: number }): Promise<MutationResult>;

  createGoal(input: {
    date: string;
    title: string;
    category?: string;
    targetValue?: number | null;
    currentValue?: number;
    unit?: string;
    manualPercent?: number | null;
  }): Promise<MutationResult>;
  updateGoalProgress(input: { date: string; id: string; manualPercent: number }): Promise<MutationResult>;

  createEvent(input: {
    date: string;
    title: string;
    eventDate: string;
    startTime: string;
    durationMin: number;
    category?: EventCategory;
    notes?: string;
  }): Promise<MutationResult>;
  updateEvent(input: {
    date: string;
    id: string;
    title?: string;
    eventDate?: string;
    startTime?: string;
    durationMin?: number;
    category?: EventCategory;
    notes?: string;
  }): Promise<MutationResult>;
  deleteEvent(input: { date: string; id: string }): Promise<MutationResult>;

  addJournalEntry(input: {
    date: string;
    title?: string;
    body: string;
    mood?: string;
  }): Promise<MutationResult>;

  addTransaction(input: {
    date: string;
    type: 'income' | 'expense';
    amountCents: number;
    category?: string;
    note?: string;
  }): Promise<MutationResult>;

  applyUndo(input: { date: string; token: string }): Promise<TodaySnapshot>;
}

export interface PlatformAdapter {
  readonly kind: 'windows' | 'android' | 'web';
  readonly api: MuraikoApi;
  readonly notifications: NotificationDriver;
  readonly backup: BackupDriver;
}
