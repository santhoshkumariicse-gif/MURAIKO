import { contextBridge, ipcRenderer } from 'electron';
import type { MuraikoApi } from '../shared/platform/adapter';

/**
 * Sandboxed preload script MUST be completely self-contained (zero local runtime imports)
 * because Electron `sandbox: true` restricts `require()` to built-in Electron modules only.
 * Channel names are verified against `shared/schemas.ts` IPC_CHANNELS by unit tests.
 */
const muraikoApi: MuraikoApi = {
  health: () => ipcRenderer.invoke('app:health'),
  getWorkspace: () => ipcRenderer.invoke('workspace:get'),
  setWorkspace: (mode) => ipcRenderer.invoke('workspace:set', { mode }),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  updateSettings: (patch) => ipcRenderer.invoke('settings:update', patch),
  getTodaySnapshot: (date) => ipcRenderer.invoke('today:getSnapshot', { date }),
};

contextBridge.exposeInMainWorld('muraiko', muraikoApi);
