import { ipcMain } from 'electron';
import path from 'node:path';
import {
  IPC_CHANNELS,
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
} from '../../shared/schemas';
import type { HealthCheckResult } from '../../shared/types';
import type { DatabaseManager } from '../db/databaseManager';
import { getSettings, getTodaySnapshot, updateSettings } from '../services/todayService';
import { getInsightsSnapshot } from '../services/insightsService';
import { getCalendarSnapshot, getTasksViewSnapshot } from '../services/tasksCalendarService';
import {
  addJournalEntry,
  addTransaction,
  adjustWater,
  applyUndo,
  createEvent,
  createGoal,
  createHabit,
  createTask,
  deleteEvent,
  deleteHabit,
  deleteTask,
  logMove,
  rescheduleTask,
  scheduleTaskOnCalendar,
  setSleep,
  toggleHabit,
  toggleTask,
  updateEvent,
  updateGoalProgress,
  updateTask,
} from '../services/mutationsService';
import { UndoManager } from '../services/undoManager';

export function registerIpcHandlers(
  dbManager: DatabaseManager,
  getBlockedExternalRequests: () => number,
): void {
  const undoManager = new UndoManager();

  ipcMain.handle(IPC_CHANNELS.APP_HEALTH, (): HealthCheckResult => {
    const workspace = dbManager.getWorkspace();
    return {
      ok: true,
      platform: 'windows',
      workspace,
      dbPathLabel: path.basename(dbManager.getFilePath(workspace)),
      schemaVersion: dbManager.getSchemaVersion(workspace),
      offlineOnly: true,
      sqliteVersion: dbManager.getSqliteVersion(workspace),
      blockedExternalRequests: getBlockedExternalRequests(),
    };
  });

  ipcMain.handle(IPC_CHANNELS.WORKSPACE_GET, () => dbManager.getWorkspace());

  ipcMain.handle(IPC_CHANNELS.WORKSPACE_SET, (_event, rawInput: unknown) => {
    const parsed = setWorkspaceInputSchema.parse(rawInput);
    undoManager.clearWorkspace(dbManager.getWorkspace());
    return dbManager.setWorkspace(parsed.mode);
  });

  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET, () => getSettings(dbManager));

  ipcMain.handle(IPC_CHANNELS.SETTINGS_UPDATE, (_event, rawInput: unknown) => {
    const parsed = updateSettingsInputSchema.parse(rawInput);
    return updateSettings(dbManager, parsed);
  });

  ipcMain.handle(IPC_CHANNELS.TODAY_GET_SNAPSHOT, (_event, rawInput: unknown) => {
    const parsed = getTodaySnapshotInputSchema.parse(rawInput);
    return getTodaySnapshot(dbManager, parsed.date);
  });

  ipcMain.handle(IPC_CHANNELS.INSIGHTS_GET_SNAPSHOT, (_event, rawInput: unknown) => {
    const parsed = getInsightsSnapshotInputSchema.parse(rawInput);
    return getInsightsSnapshot(dbManager, parsed.weekAnchorDate, parsed.referenceToday);
  });

  ipcMain.handle(IPC_CHANNELS.TASKS_GET_VIEW, (_event, rawInput: unknown) => {
    return getTasksViewSnapshot(dbManager, getTasksViewInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.CALENDAR_GET_SNAPSHOT, (_event, rawInput: unknown) => {
    return getCalendarSnapshot(dbManager, getCalendarSnapshotInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.TASK_CREATE, (_event, rawInput: unknown) => {
    return createTask(dbManager, undoManager, createTaskInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.TASK_UPDATE, (_event, rawInput: unknown) => {
    return updateTask(dbManager, undoManager, updateTaskInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.TASK_TOGGLE, (_event, rawInput: unknown) => {
    return toggleTask(dbManager, undoManager, toggleTaskInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.TASK_DELETE, (_event, rawInput: unknown) => {
    return deleteTask(dbManager, undoManager, deleteTaskInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.TASK_RESCHEDULE, (_event, rawInput: unknown) => {
    return rescheduleTask(dbManager, undoManager, rescheduleTaskInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.TASK_SCHEDULE, (_event, rawInput: unknown) => {
    return scheduleTaskOnCalendar(
      dbManager,
      undoManager,
      scheduleTaskInputSchema.parse(rawInput),
    );
  });

  ipcMain.handle(IPC_CHANNELS.HABIT_CREATE, (_event, rawInput: unknown) => {
    return createHabit(dbManager, undoManager, createHabitInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.HABIT_DELETE, (_event, rawInput: unknown) => {
    return deleteHabit(dbManager, undoManager, deleteHabitInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.HABIT_TOGGLE, (_event, rawInput: unknown) => {
    return toggleHabit(dbManager, undoManager, toggleHabitInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.METRIC_ADJUST_WATER, (_event, rawInput: unknown) => {
    return adjustWater(dbManager, undoManager, adjustWaterInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.METRIC_LOG_MOVE, (_event, rawInput: unknown) => {
    return logMove(dbManager, undoManager, logMoveInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.METRIC_SET_SLEEP, (_event, rawInput: unknown) => {
    return setSleep(dbManager, undoManager, setSleepInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.GOAL_CREATE, (_event, rawInput: unknown) => {
    return createGoal(dbManager, undoManager, createGoalInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.GOAL_UPDATE_PROGRESS, (_event, rawInput: unknown) => {
    return updateGoalProgress(
      dbManager,
      undoManager,
      updateGoalProgressInputSchema.parse(rawInput),
    );
  });

  ipcMain.handle(IPC_CHANNELS.EVENT_CREATE, (_event, rawInput: unknown) => {
    return createEvent(dbManager, undoManager, createEventInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.EVENT_UPDATE, (_event, rawInput: unknown) => {
    return updateEvent(dbManager, undoManager, updateEventInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.EVENT_DELETE, (_event, rawInput: unknown) => {
    return deleteEvent(dbManager, undoManager, deleteEventInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.JOURNAL_ADD, (_event, rawInput: unknown) => {
    return addJournalEntry(dbManager, undoManager, addJournalEntryInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.FINANCE_ADD_TRANSACTION, (_event, rawInput: unknown) => {
    return addTransaction(dbManager, undoManager, addTransactionInputSchema.parse(rawInput));
  });

  ipcMain.handle(IPC_CHANNELS.UNDO_APPLY, (_event, rawInput: unknown) => {
    return applyUndo(dbManager, undoManager, undoInputSchema.parse(rawInput));
  });
}
