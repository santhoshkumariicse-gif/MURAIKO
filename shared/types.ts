export type RouteId = 'today' | 'calendar' | 'tasks' | 'insights' | 'more';

export type WorkspaceMode = 'personal' | 'demo';

export type ThemeMode = 'dark' | 'light';

export type LanguageMode = 'en' | 'ta';

export type EventCategory = 'Health' | 'Work' | 'Social' | 'Learning' | 'Personal';

export type TaskCategory = 'Personal' | 'Work' | 'Health' | 'Learning' | 'Travel' | 'General';

export type TaskFilterId =
  | 'all'
  | 'today'
  | 'upcoming'
  | 'overdue'
  | 'topThree'
  | 'inbox'
  | 'completed';

export type CalendarViewMode = 'day' | 'week' | 'month';

export interface AppSettings {
  userName: string;
  userInitials: string;
  theme: ThemeMode;
  language: LanguageMode;
  waterGoalGlasses: number;
  sleepGoalHours: number;
  moveGoalMinutes: number;
  currency: string;
  weekStartsOn: 0 | 1;
  onboardingCompleted: boolean;
  privacyPolicyAcceptedVersion: string | null;
  privacyPolicyAcceptedAt: string | null;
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
  category: TaskCategory;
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
  category: EventCategory;
  notes: string;
  taskId: string | null;
}

export interface FreeTimeSlot {
  startTime: string;
  endTime: string;
  durationMin: number;
}

export interface PeekDayBar {
  date: string;
  done: number;
  total: number;
  percent: number;
}

export interface TodaySummaryPeek {
  weekStart: string;
  weekEnd: string;
  weekDone: number;
  weekTotal: number;
  days: PeekDayBar[];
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
    overdue: TaskRecord[];
    overdueCount: number;
  };
  habits: HabitRecord[];
  habitsDoneToday: number;
  metrics: DailyMetrics;
  sleepHistory: Array<{ date: string; hours: number | null }>;
  goals: GoalRecord[];
  events: ScheduleEvent[];
  freeTimeSlots: FreeTimeSlot[];
  weekDates: string[];
  eventDatesInWeek: string[];
  peek: TodaySummaryPeek;
}

export interface UndoDescriptor {
  token: string;
  messageKey: string;
  messageParams?: Record<string, string | number>;
}

export interface MutationResult {
  snapshot: TodaySnapshot;
  undo?: UndoDescriptor;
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

export interface InsightsDayBar {
  date: string;
  done: number;
  total: number;
  percent: number | null;
  isFuture: boolean;
  isToday: boolean;
}

export type LifeAreaKey = 'tasks' | 'habits' | 'move' | 'sleep' | 'goals' | 'journal';

export interface LifeAreaPoint {
  key: LifeAreaKey;
  percent: number | null;
  numerator: number;
  denominator: number;
}

export interface TrendWeekPoint {
  weekStart: string;
  weekEnd: string;
  done: number;
  total: number;
  percent: number | null;
  isCurrent: boolean;
}

export interface ReviewHighlight {
  id: string;
  number: '01' | '02' | '03';
  messageKey: string;
  messageParams: Record<string, string | number>;
}

export interface WeeklyBriefSummary {
  weekStart: string;
  weekEnd: string;
  completionPercent: number | null;
  doneCount: number;
  totalCount: number;
  deltaPts: number | null;
  tasksDone: number;
  tasksTotal: number;
  habitLogsDone: number;
  habitLogsTotal: number;
  focusSessions: number;
  focusMinutes: number;
  avgSleepHours: number | null;
  sleepNights: number;
  moveTargetDays: number;
  elapsedDays: number;
  journalDays: number;
  topHabitTitle: string | null;
  topHabitCount: number;
  topGoalTitle: string | null;
  topGoalPercent: number | null;
}

export interface InsightsSnapshot {
  workspace: WorkspaceMode;
  referenceToday: string;
  weekStart: string;
  weekEnd: string;
  isCurrentWeek: boolean;
  hasAnyData: boolean;
  futureDaysExcluded: boolean;
  planCompletion: {
    done: number;
    total: number;
    percent: number | null;
    deltaVsLastWeekPts: number | null;
    days: InsightsDayBar[];
  };
  lastFullWeek: {
    weekStart: string;
    weekEnd: string;
    done: number;
    total: number;
    percent: number | null;
  };
  lifeAreas: LifeAreaPoint[];
  trend: TrendWeekPoint[];
  highlights: ReviewHighlight[];
  weeklyBrief: WeeklyBriefSummary;
  lastFullWeekBrief: WeeklyBriefSummary;
}

export interface TasksViewSnapshot {
  workspace: WorkspaceMode;
  today: string;
  counts: Record<TaskFilterId, number>;
  tasks: TaskRecord[];
  goals: Array<{ id: string; title: string }>;
}

export interface CalendarSnapshot {
  workspace: WorkspaceMode;
  view: CalendarViewMode;
  anchorDate: string;
  rangeStart: string;
  rangeEnd: string;
  weekStartsOn: 0 | 1;
  events: ScheduleEvent[];
  tasks: TaskRecord[];
  unscheduledTasks: TaskRecord[];
  conflictEventIds: string[];
  freeTimeSlots: FreeTimeSlot[];
  gridDates: string[];
}
