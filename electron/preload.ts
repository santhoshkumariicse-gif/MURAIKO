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
  getInsightsSnapshot: (input) => ipcRenderer.invoke('insights:getSnapshot', input),
  getTasksView: (input) => ipcRenderer.invoke('tasks:getView', input),
  getCalendarSnapshot: (input) => ipcRenderer.invoke('calendar:getSnapshot', input),

  createTask: (input) => ipcRenderer.invoke('task:create', input),
  updateTask: (input) => ipcRenderer.invoke('task:update', input),
  toggleTask: (input) => ipcRenderer.invoke('task:toggle', input),
  deleteTask: (input) => ipcRenderer.invoke('task:delete', input),
  rescheduleTask: (input) => ipcRenderer.invoke('task:reschedule', input),
  scheduleTask: (input) => ipcRenderer.invoke('task:schedule', input),

  createHabit: (input) => ipcRenderer.invoke('habit:create', input),
  deleteHabit: (input) => ipcRenderer.invoke('habit:delete', input),
  toggleHabit: (input) => ipcRenderer.invoke('habit:toggle', input),

  adjustWater: (input) => ipcRenderer.invoke('metric:adjustWater', input),
  logMove: (input) => ipcRenderer.invoke('metric:logMove', input),
  setSleep: (input) => ipcRenderer.invoke('metric:setSleep', input),

  createGoal: (input) => ipcRenderer.invoke('goal:create', input),
  updateGoalProgress: (input) => ipcRenderer.invoke('goal:updateProgress', input),

  createEvent: (input) => ipcRenderer.invoke('event:create', input),
  updateEvent: (input) => ipcRenderer.invoke('event:update', input),
  deleteEvent: (input) => ipcRenderer.invoke('event:delete', input),

  addJournalEntry: (input) => ipcRenderer.invoke('journal:add', input),
  addTransaction: (input) => ipcRenderer.invoke('finance:addTransaction', input),

  applyUndo: (input) => ipcRenderer.invoke('undo:apply', input),
};

contextBridge.exposeInMainWorld('muraiko', muraikoApi);
