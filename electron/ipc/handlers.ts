import { ipcMain } from 'electron';
import path from 'node:path';
import {
  IPC_CHANNELS,
  getTodaySnapshotInputSchema,
  setWorkspaceInputSchema,
  updateSettingsInputSchema,
} from '../../shared/schemas';
import type { HealthCheckResult } from '../../shared/types';
import type { DatabaseManager } from '../db/databaseManager';
import { getSettings, getTodaySnapshot, updateSettings } from '../services/todayService';

export function registerIpcHandlers(
  dbManager: DatabaseManager,
  getBlockedExternalRequests: () => number,
): void {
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
}
