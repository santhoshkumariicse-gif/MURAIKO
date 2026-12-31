import type { MuraikoApi } from '../platform/adapter';
import {
  addJournalEntryInputSchema,
  addTransactionInputSchema,
  adjustWaterInputSchema,
  createEventInputSchema,
  createGoalInputSchema,
  createHabitInputSchema,
  createTaskInputSchema,
  deleteEventInputSchema,
  deleteHabitInputSchema,
  deleteTaskInputSchema,
  getCalendarSnapshotInputSchema,
  getInsightsSnapshotInputSchema,
  getTasksViewInputSchema,
  getTodaySnapshotInputSchema,
  logMoveInputSchema,
  rescheduleTaskInputSchema,
  scheduleTaskInputSchema,
  setSleepInputSchema,
  setWorkspaceInputSchema,
  toggleHabitInputSchema,
  toggleTaskInputSchema,
  undoInputSchema,
  updateEventInputSchema,
  updateGoalProgressInputSchema,
  updateSettingsInputSchema,
  updateTaskInputSchema,
} from '../schemas';
import type { AsyncDatabaseManager } from '../db/asyncDatabaseManager';
import { AsyncUndoManager } from './asyncUndoManager';
import { getInsightsSnapshotAsync } from './asyncInsightsService';
import {
  addJournalEntryAsync,
  addTransactionAsync,
  adjustWaterAsync,
  applyUndoAsync,
  createEventAsync,
  createGoalAsync,
  createHabitAsync,
  createTaskAsync,
  deleteEventAsync,
  deleteHabitAsync,
  deleteTaskAsync,
  logMoveAsync,
  rescheduleTaskAsync,
  scheduleTaskOnCalendarAsync,
  setSleepAsync,
  toggleHabitAsync,
  toggleTaskAsync,
  updateEventAsync,
  updateGoalProgressAsync,
  updateTaskAsync,
} from './asyncMutationsService';
import { getCalendarSnapshotAsync, getTasksViewSnapshotAsync } from './asyncTasksCalendarService';
import { getSettingsAsync, getTodaySnapshotAsync, updateSettingsAsync } from './asyncTodayService';

/**
 * Platform-neutral factory implementing the full `MuraikoApi` contract over an
 * `AsyncDatabaseManager` with Zod input validation on every operation.
 * Used by Android Capacitor SQLite (Phase 5B) and testable in Vitest against real SQLite.
 */
export function createAsyncMuraikoApi(
  dbManager: AsyncDatabaseManager,
  platform: 'android' | 'windows' = 'android',
): MuraikoApi {
  const undoManager = new AsyncUndoManager();

  return {
    async health() {
      const workspace = dbManager.getWorkspace();
      return {
        ok: true,
        platform,
        workspace,
        dbPathLabel: dbManager.getDbLabel(workspace),
        schemaVersion: await dbManager.getSchemaVersion(workspace),
        offlineOnly: true,
        sqliteVersion: await dbManager.getSqliteVersion(workspace),
        blockedExternalRequests: 0,
      };
    },

    async getWorkspace() {
      return dbManager.getWorkspace();
    },

    async setWorkspace(mode) {
      const parsed = setWorkspaceInputSchema.parse({ mode });
      const prev = dbManager.getWorkspace();
      const next = await dbManager.setWorkspace(parsed.mode);
      if (prev !== next) {
        undoManager.clearWorkspace(prev);
      }
      return next;
    },

    getSettings: () => getSettingsAsync(dbManager),

    updateSettings: (patch) => updateSettingsAsync(dbManager, updateSettingsInputSchema.parse(patch)),

    getTodaySnapshot: (date) => {
      const parsed = getTodaySnapshotInputSchema.parse({ date });
      return getTodaySnapshotAsync(dbManager, parsed.date);
    },

    getInsightsSnapshot: (input) => {
      const parsed = getInsightsSnapshotInputSchema.parse(input);
      return getInsightsSnapshotAsync(dbManager, parsed.weekAnchorDate, parsed.referenceToday);
    },

    getTasksView: (input) =>
      getTasksViewSnapshotAsync(dbManager, getTasksViewInputSchema.parse(input)),

    getCalendarSnapshot: (input) =>
      getCalendarSnapshotAsync(dbManager, getCalendarSnapshotInputSchema.parse(input)),

    createTask: (input) =>
      createTaskAsync(dbManager, undoManager, createTaskInputSchema.parse(input)),

    updateTask: (input) =>
      updateTaskAsync(dbManager, undoManager, updateTaskInputSchema.parse(input)),

    toggleTask: (input) =>
      toggleTaskAsync(dbManager, undoManager, toggleTaskInputSchema.parse(input)),

    deleteTask: (input) =>
      deleteTaskAsync(dbManager, undoManager, deleteTaskInputSchema.parse(input)),

    rescheduleTask: (input) =>
      rescheduleTaskAsync(dbManager, undoManager, rescheduleTaskInputSchema.parse(input)),

    scheduleTask: (input) =>
      scheduleTaskOnCalendarAsync(dbManager, undoManager, scheduleTaskInputSchema.parse(input)),

    createHabit: (input) =>
      createHabitAsync(dbManager, undoManager, createHabitInputSchema.parse(input)),

    deleteHabit: (input) =>
      deleteHabitAsync(dbManager, undoManager, deleteHabitInputSchema.parse(input)),

    toggleHabit: (input) =>
      toggleHabitAsync(dbManager, undoManager, toggleHabitInputSchema.parse(input)),

    adjustWater: (input) =>
      adjustWaterAsync(dbManager, undoManager, adjustWaterInputSchema.parse(input)),

    logMove: (input) =>
      logMoveAsync(dbManager, undoManager, logMoveInputSchema.parse(input)),

    setSleep: (input) =>
      setSleepAsync(dbManager, undoManager, setSleepInputSchema.parse(input)),

    createGoal: (input) =>
      createGoalAsync(dbManager, undoManager, createGoalInputSchema.parse(input)),

    updateGoalProgress: (input) =>
      updateGoalProgressAsync(dbManager, undoManager, updateGoalProgressInputSchema.parse(input)),

    createEvent: (input) =>
      createEventAsync(dbManager, undoManager, createEventInputSchema.parse(input)),

    updateEvent: (input) =>
      updateEventAsync(dbManager, undoManager, updateEventInputSchema.parse(input)),

    deleteEvent: (input) =>
      deleteEventAsync(dbManager, undoManager, deleteEventInputSchema.parse(input)),

    addJournalEntry: (input) =>
      addJournalEntryAsync(dbManager, undoManager, addJournalEntryInputSchema.parse(input)),

    addTransaction: (input) =>
      addTransactionAsync(dbManager, undoManager, addTransactionInputSchema.parse(input)),

    applyUndo: (input) =>
      applyUndoAsync(dbManager, undoManager, undoInputSchema.parse(input)),
  };
}
