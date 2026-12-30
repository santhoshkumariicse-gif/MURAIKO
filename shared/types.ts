export type RouteId = 'today' | 'calendar' | 'tasks' | 'insights' | 'more';

export type WorkspaceMode = 'personal' | 'demo';

export type ThemeMode = 'dark' | 'light';

export interface AppSettings {
  userName: string;
  userInitials: string;
  theme: ThemeMode;
  waterGoalGlasses: number;
  sleepGoalHours: number;
  moveGoalMinutes: number;
  currency: string;
  weekStartsOn: 0 | 1;
}

export interface GoalRecord {
  id: string;
  title: string;
  description: string;
  category: string;
  targetValue: number | null;
  currentValue: number;
  unit: string;
  manualPercent: number | null;
  targetDate: string | null;
  status: 'active' | 'completed' | 'archived';
  sortOrder: number;
  linkedTotal: number;
  linkedDone: number;
  progressPercent: number;
}

export interface TaskRecord {
  id: string;
  title: string;
  notes: string;
  scheduledDate: string | null;
  dueDate: string | null;
  scheduledTime: string | null;
  durationMin: number | null;
  priority: 0 | 1;
  isTopThree: boolean;
  goalId: string | null;
  completed: boolean;
  completedAt: string | null;
  sortOrder: number;
}

export interface HabitDayLog {
  date: string;
  completed: boolean;
  source: 'manual' | 'auto';
}

export interface HabitRecord {
  id: string;
  title: string;
  linkedMetric: 'water' | 'move' | 'sleep' | 'journal' | null;
  targetThreshold: number | null;
  active: boolean;
  sortOrder: number;
  days: HabitDayLog[];
  completedToday: boolean;
}

export interface DailyMetrics {
  logDate: string;
  waterGlasses: number;
  sleepHours: number | null;
  moveMinutes: number;
}

export interface ScheduleEvent {
  id: string;
  title: string;
  eventDate: string;
  startTime: string;
  durationMin: number;
  category: 'Health' | 'Work' | 'Social' | 'Learning' | 'Personal';
  notes: string;
  taskId: string | null;
}

export interface TodaySummaryPeek {
  weekDone: number;
  weekTotal: number;
  journalEntriesToday: number;
  latestJournalTitle: string;
  monthlyBalanceCents: number;
}

export interface TodaySnapshot {
  workspace: WorkspaceMode;
  date: string;
  settings: AppSettings;
  dayPlan: {
    done: number;
    total: number;
    percent: number;
  };
  lifeScore: number;
  tasks: {
    open: TaskRecord[];
    done: TaskRecord[];
    overdueCount: number;
  };
  habits: HabitRecord[];
  habitsDoneToday: number;
  metrics: DailyMetrics;
  sleepHistory: Array<{ date: string; hours: number | null }>;
  goals: GoalRecord[];
  events: ScheduleEvent[];
  weekDates: string[];
  eventDatesInWeek: string[];
  peek: TodaySummaryPeek;
}

export interface HealthCheckResult {
  ok: boolean;
  platform: 'windows' | 'android' | 'web';
  workspace: WorkspaceMode;
  dbPathLabel: string;
  schemaVersion: number;
  offlineOnly: true;
  sqliteVersion: string;
  blockedExternalRequests: number;
}
