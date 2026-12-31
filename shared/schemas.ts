import { z } from 'zod';

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD date string');

export const hhmmTimeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Expected HH:MM 24h time string');

export const idSchema = z.string().trim().min(1).max(120);

export const workspaceModeSchema = z.enum(['personal', 'demo']);

export const themeModeSchema = z.enum(['dark', 'light']);

export const languageModeSchema = z.enum(['en', 'ta']);

export const eventCategorySchema = z.enum(['Health', 'Work', 'Social', 'Learning', 'Personal']);

export const taskCategorySchema = z.enum([
  'Personal',
  'Work',
  'Health',
  'Learning',
  'Travel',
  'General',
]);

export const taskFilterSchema = z.enum([
  'all',
  'today',
  'upcoming',
  'overdue',
  'topThree',
  'inbox',
  'completed',
]);

export const calendarViewSchema = z.enum(['day', 'week', 'month']);

export const getTodaySnapshotInputSchema = z.object({
  date: isoDateSchema,
});

export const setWorkspaceInputSchema = z.object({
  mode: workspaceModeSchema,
});

export const updateSettingsInputSchema = z
  .object({
    userName: z.string().trim().max(60).optional(),
    userInitials: z.string().trim().max(3).optional(),
    theme: themeModeSchema.optional(),
    language: languageModeSchema.optional(),
    waterGoalGlasses: z.number().int().min(1).max(30).optional(),
    sleepGoalHours: z.number().min(1).max(16).optional(),
    moveGoalMinutes: z.number().int().min(5).max(300).optional(),
    currency: z.string().trim().min(3).max(3).optional(),
    weekStartsOn: z.union([z.literal(0), z.literal(1)]).optional(),
    onboardingCompleted: z.boolean().optional(),
    privacyPolicyAcceptedVersion: z.string().trim().min(1).max(20).nullable().optional(),
    privacyPolicyAcceptedAt: z.string().trim().min(1).max(60).nullable().optional(),
  })
  .strict();

export const createTaskInputSchema = z.object({
  date: isoDateSchema,
  title: z.string().trim().min(1).max(200),
  notes: z.string().trim().max(2000).optional(),
  scheduledDate: isoDateSchema.nullable().optional(),
  dueDate: isoDateSchema.nullable().optional(),
  scheduledTime: hhmmTimeSchema.nullable().optional(),
  durationMin: z.number().int().min(5).max(720).nullable().optional(),
  priority: z.union([z.literal(0), z.literal(1)]).optional(),
  category: taskCategorySchema.optional(),
  isTopThree: z.boolean().optional(),
  goalId: idSchema.nullable().optional(),
});

export const updateTaskInputSchema = z.object({
  date: isoDateSchema,
  id: idSchema,
  title: z.string().trim().min(1).max(200).optional(),
  notes: z.string().trim().max(2000).optional(),
  scheduledDate: isoDateSchema.nullable().optional(),
  dueDate: isoDateSchema.nullable().optional(),
  scheduledTime: hhmmTimeSchema.nullable().optional(),
  durationMin: z.number().int().min(5).max(720).nullable().optional(),
  priority: z.union([z.literal(0), z.literal(1)]).optional(),
  category: taskCategorySchema.optional(),
  isTopThree: z.boolean().optional(),
  goalId: idSchema.nullable().optional(),
});

export const toggleTaskInputSchema = z.object({
  date: isoDateSchema,
  id: idSchema,
});

export const deleteTaskInputSchema = z.object({
  date: isoDateSchema,
  id: idSchema,
});

export const rescheduleTaskInputSchema = z.object({
  date: isoDateSchema,
  id: idSchema,
  targetDate: isoDateSchema,
});

export const createHabitInputSchema = z.object({
  date: isoDateSchema,
  title: z.string().trim().min(1).max(120),
  linkedMetric: z.enum(['water', 'move', 'sleep', 'journal']).nullable().optional(),
  targetThreshold: z.number().positive().max(1000).nullable().optional(),
});

export const deleteHabitInputSchema = z.object({
  date: isoDateSchema,
  id: idSchema,
});

export const toggleHabitInputSchema = z.object({
  date: isoDateSchema,
  habitId: idSchema,
  logDate: isoDateSchema,
});

export const adjustWaterInputSchema = z.object({
  date: isoDateSchema,
  delta: z.number().int().min(-10).max(10),
});

export const logMoveInputSchema = z.object({
  date: isoDateSchema,
  deltaMinutes: z.number().int().min(-240).max(240),
});

export const setSleepInputSchema = z.object({
  date: isoDateSchema,
  logDate: isoDateSchema,
  hours: z.number().min(0).max(24),
});

export const createGoalInputSchema = z.object({
  date: isoDateSchema,
  title: z.string().trim().min(1).max(120),
  category: z.string().trim().min(1).max(40).optional(),
  targetValue: z.number().positive().nullable().optional(),
  currentValue: z.number().min(0).optional(),
  unit: z.string().trim().max(24).optional(),
  manualPercent: z.number().min(0).max(100).nullable().optional(),
});

export const updateGoalProgressInputSchema = z.object({
  date: isoDateSchema,
  id: idSchema,
  manualPercent: z.number().min(0).max(100),
});

export const createEventInputSchema = z.object({
  date: isoDateSchema,
  title: z.string().trim().min(1).max(160),
  eventDate: isoDateSchema,
  startTime: hhmmTimeSchema,
  durationMin: z.number().int().min(5).max(720),
  category: eventCategorySchema.optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const deleteEventInputSchema = z.object({
  date: isoDateSchema,
  id: idSchema,
});

export const addJournalEntryInputSchema = z.object({
  date: isoDateSchema,
  title: z.string().trim().max(160).optional(),
  body: z.string().trim().min(1).max(5000),
  mood: z.string().trim().max(40).optional(),
});

export const addTransactionInputSchema = z.object({
  date: isoDateSchema,
  type: z.enum(['income', 'expense']),
  amountCents: z.number().int().positive().max(100_000_000_00),
  category: z.string().trim().min(1).max(60).optional(),
  note: z.string().trim().max(200).optional(),
});

export const undoInputSchema = z.object({
  date: isoDateSchema,
  token: idSchema,
});

export const getInsightsSnapshotInputSchema = z.object({
  weekAnchorDate: isoDateSchema,
  referenceToday: isoDateSchema,
});

export const getTasksViewInputSchema = z.object({
  today: isoDateSchema,
  filter: taskFilterSchema.optional(),
  category: z.union([z.literal('all'), taskCategorySchema]).optional(),
  goalId: z.string().trim().max(120).optional(),
  search: z.string().trim().max(120).optional(),
});

export const getCalendarSnapshotInputSchema = z.object({
  anchorDate: isoDateSchema,
  view: calendarViewSchema,
  search: z.string().trim().max(120).optional(),
});

export const updateEventInputSchema = z.object({
  date: isoDateSchema,
  id: idSchema,
  title: z.string().trim().min(1).max(160).optional(),
  eventDate: isoDateSchema.optional(),
  startTime: hhmmTimeSchema.optional(),
  durationMin: z.number().int().min(5).max(720).optional(),
  category: eventCategorySchema.optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const scheduleTaskInputSchema = z.object({
  date: isoDateSchema,
  taskId: idSchema,
  eventDate: isoDateSchema,
  startTime: hhmmTimeSchema,
  durationMin: z.number().int().min(5).max(720),
  category: eventCategorySchema.optional(),
});

export const IPC_CHANNELS = {
  APP_HEALTH: 'app:health',
  WORKSPACE_GET: 'workspace:get',
  WORKSPACE_SET: 'workspace:set',
  SETTINGS_GET: 'settings:get',
  SETTINGS_UPDATE: 'settings:update',
  TODAY_GET_SNAPSHOT: 'today:getSnapshot',
  INSIGHTS_GET_SNAPSHOT: 'insights:getSnapshot',
  TASKS_GET_VIEW: 'tasks:getView',
  CALENDAR_GET_SNAPSHOT: 'calendar:getSnapshot',
  TASK_CREATE: 'task:create',
  TASK_UPDATE: 'task:update',
  TASK_TOGGLE: 'task:toggle',
  TASK_DELETE: 'task:delete',
  TASK_RESCHEDULE: 'task:reschedule',
  TASK_SCHEDULE: 'task:schedule',
  HABIT_CREATE: 'habit:create',
  HABIT_DELETE: 'habit:delete',
  HABIT_TOGGLE: 'habit:toggle',
  METRIC_ADJUST_WATER: 'metric:adjustWater',
  METRIC_LOG_MOVE: 'metric:logMove',
  METRIC_SET_SLEEP: 'metric:setSleep',
  GOAL_CREATE: 'goal:create',
  GOAL_UPDATE_PROGRESS: 'goal:updateProgress',
  EVENT_CREATE: 'event:create',
  EVENT_UPDATE: 'event:update',
  EVENT_DELETE: 'event:delete',
  JOURNAL_ADD: 'journal:add',
  FINANCE_ADD_TRANSACTION: 'finance:addTransaction',
  UNDO_APPLY: 'undo:apply',
} as const;
