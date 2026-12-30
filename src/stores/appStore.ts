import { create } from 'zustand';
import type {
  HealthCheckResult,
  RouteId,
  ThemeMode,
  TodaySnapshot,
  WorkspaceMode,
} from '@shared/types';
import { formatLocalDate } from '@shared/dates';
import { DEMO_ANCHOR_DATE } from '@shared/db/seedDemo';
import { getPlatformAdapter } from '@/platform/getPlatformAdapter';

interface AppState {
  route: RouteId;
  workspace: WorkspaceMode;
  selectedDate: string;
  theme: ThemeMode;
  health: HealthCheckResult | null;
  snapshot: TodaySnapshot | null;
  loading: boolean;
  error: string | null;
  setRoute: (route: RouteId) => void;
  bootstrap: () => Promise<void>;
  switchWorkspace: (mode: WorkspaceMode) => Promise<void>;
  toggleTheme: () => Promise<void>;
}

function applyThemeClass(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('light', theme === 'light');
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

export const useAppStore = create<AppState>((set, get) => ({
  route: 'today',
  workspace: 'personal',
  selectedDate: formatLocalDate(new Date()),
  theme: 'dark',
  health: null,
  snapshot: null,
  loading: false,
  error: null,

  setRoute: (route) => set({ route }),

  bootstrap: async () => {
    const adapter = getPlatformAdapter();
    if (!adapter) {
      set({
        loading: false,
        error: 'Native offline database bridge not available in standalone browser preview. Launch via Electron (`npm start`).',
      });
      return;
    }

    set({ loading: true, error: null });
    try {
      const health = await adapter.api.health();
      const targetDate = health.workspace === 'demo' ? DEMO_ANCHOR_DATE : formatLocalDate(new Date());
      const snapshot = await adapter.api.getTodaySnapshot(targetDate);
      applyThemeClass(snapshot.settings.theme);
      set({
        workspace: health.workspace,
        selectedDate: targetDate,
        theme: snapshot.settings.theme,
        health,
        snapshot,
        loading: false,
      });
    } catch (err) {
      set({
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to initialize local database.',
      });
    }
  },

  switchWorkspace: async (mode) => {
    const adapter = getPlatformAdapter();
    if (!adapter) return;

    set({ loading: true, error: null });
    try {
      const nextMode = await adapter.api.setWorkspace(mode);
      const nextDate = nextMode === 'demo' ? DEMO_ANCHOR_DATE : formatLocalDate(new Date());
      const [health, snapshot] = await Promise.all([
        adapter.api.health(),
        adapter.api.getTodaySnapshot(nextDate),
      ]);
      applyThemeClass(snapshot.settings.theme);
      set({
        workspace: nextMode,
        selectedDate: nextDate,
        theme: snapshot.settings.theme,
        health,
        snapshot,
        loading: false,
      });
    } catch (err) {
      set({
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to switch workspace.',
      });
    }
  },

  toggleTheme: async () => {
    const nextTheme: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    applyThemeClass(nextTheme);
    set({ theme: nextTheme });

    const adapter = getPlatformAdapter();
    if (!adapter) return;
    try {
      await adapter.api.updateSettings({ theme: nextTheme });
    } catch {
      // Revert if persistence fails
      const prev: ThemeMode = nextTheme === 'dark' ? 'light' : 'dark';
      applyThemeClass(prev);
      set({ theme: prev });
    }
  },
}));
