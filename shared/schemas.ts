import { z } from 'zod';

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD date string');

export const workspaceModeSchema = z.enum(['personal', 'demo']);

export const themeModeSchema = z.enum(['dark', 'light']);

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
    waterGoalGlasses: z.number().int().min(1).max(30).optional(),
    sleepGoalHours: z.number().min(1).max(16).optional(),
    moveGoalMinutes: z.number().int().min(5).max(300).optional(),
    currency: z.string().trim().min(3).max(3).optional(),
    weekStartsOn: z.union([z.literal(0), z.literal(1)]).optional(),
  })
  .strict();

export const IPC_CHANNELS = {
  APP_HEALTH: 'app:health',
  WORKSPACE_GET: 'workspace:get',
  WORKSPACE_SET: 'workspace:set',
  SETTINGS_GET: 'settings:get',
  SETTINGS_UPDATE: 'settings:update',
  TODAY_GET_SNAPSHOT: 'today:getSnapshot',
} as const;
