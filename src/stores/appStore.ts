import { create } from 'zustand';
import type {
  CalendarSnapshot,
  CalendarViewMode,
  EventCategory,
  HealthCheckResult,
  InsightsSnapshot,
  LanguageMode,
  MutationResult,
  RouteId,
  TaskCategory,
  TaskFilterId,
  TasksViewSnapshot,
  ThemeMode,
  TodaySnapshot,
  UndoDescriptor,
  WorkspaceMode,
} from '@shared/types';
import { addDays, addMonths, formatLocalDate, nowLocalTimestamp } from '@shared/dates';
import { DEMO_ANCHOR_DATE } from '@shared/db/seedDemo';
import { PRIVACY_POLICY_VERSION } from '@shared/privacy';
import { detectPlatform } from '@/platform/detectPlatform';
import { syncAndroidStatusBar } from '@/platform/androidShell';
import { getPlatformAdapter } from '@/platform/getPlatformAdapter';

export interface ActiveToast {
  id: string;
  messageKey: string;
  messageParams?: Record<string, string | number>;
  undoToken?: string;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

function clearToastTimer(): void {
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
}

function applyThemeClass(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('light', theme === 'light');
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

function applyLanguageAttr(language: LanguageMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = language;
}

interface AppState {
  route: RouteId;
  workspace: WorkspaceMode;
  selectedDate: string;
  insightsAnchorDate: string;
  theme: ThemeMode;
  language: LanguageMode;
  health: HealthCheckResult | null;
  snapshot: TodaySnapshot | null;
  insightsSnapshot: InsightsSnapshot | null;
  insightsLoading: boolean;
  tasksView: TasksViewSnapshot | null;
  tasksFilter: TaskFilterId;
  tasksCategoryFilter: 'all' | TaskCategory;
  tasksGoalFilter: string;
  tasksSearch: string;
  calendarSnapshot: CalendarSnapshot | null;
  calendarView: CalendarViewMode;
  calendarAnchorDate: string;
  calendarSearch: string;
  loading: boolean;
  error: string | null;
  toast: ActiveToast | null;
  activeModal:
    | null
    | 'quickCapture'
    | 'planMyDay'
    | 'dailyReview'
    | 'overdue'
    | 'journal'
    | 'transaction'
    | 'addGoal'
    | 'addEvent'
    | 'addHabit'
    | 'sleep'
    | 'freeTime';

  setRoute: (route: RouteId) => void;
  openModal: (modal: AppState['activeModal']) => void;
  closeModal: () => void;
  dismissToast: () => void;
  showToast: (desc: UndoDescriptor | { messageKey: string; messageParams?: Record<string, string | number> }) => void;

  bootstrap: () => Promise<void>;
  selectDate: (date: string) => Promise<void>;
  loadInsights: (weekAnchorDate?: string) => Promise<void>;
  shiftInsightsWeek: (deltaWeeks: number) => Promise<void>;
  resetInsightsToCurrentWeek: () => Promise<void>;
  loadTasksView: (overrides?: {
    filter?: TaskFilterId;
    category?: 'all' | TaskCategory;
    goalId?: string;
    search?: string;
  }) => Promise<void>;
  loadCalendar: (overrides?: {
    anchorDate?: string;
    view?: CalendarViewMode;
    search?: string;
  }) => Promise<void>;
  shiftCalendar: (delta: number) => Promise<void>;
  openCalendarDay: (date: string) => void;
  switchWorkspace: (mode: WorkspaceMode) => Promise<void>;
  toggleTheme: () => Promise<void>;
  toggleLanguage: () => Promise<void>;
  completeOnboarding: (payload: { name: string; acknowledgedPolicy: boolean }) => Promise<void>;
  skipOnboarding: () => Promise<void>;
  updateUserName: (name: string) => Promise<void>;
  acknowledgePrivacyPolicy: () => Promise<void>;

  createTask: (input: {
    title: string;
    notes?: string;
    scheduledDate?: string | null;
    dueDate?: string | null;
    scheduledTime?: string | null;
    durationMin?: number | null;
    priority?: 0 | 1;
    category?: TaskCategory;
    isTopThree?: boolean;
    goalId?: string | null;
  }) => Promise<void>;
  updateTask: (input: {
    id: string;
    title?: string;
    notes?: string;
    scheduledDate?: string | null;
    dueDate?: string | null;
    scheduledTime?: string | null;
    durationMin?: number | null;
    priority?: 0 | 1;
    category?: TaskCategory;
    isTopThree?: boolean;
    goalId?: string | null;
  }) => Promise<void>;
  toggleTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  rescheduleTaskToToday: (id: string) => Promise<void>;
  scheduleTask: (input: {
    taskId: string;
    eventDate: string;
    startTime: string;
    durationMin: number;
    category?: EventCategory;
  }) => Promise<void>;

  createHabit: (input: {
    title: string;
    linkedMetric?: 'water' | 'move' | 'sleep' | 'journal' | null;
    targetThreshold?: number | null;
  }) => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
  toggleHabit: (habitId: string, logDate: string) => Promise<void>;

  adjustWater: (delta: number) => Promise<void>;
  logMove: (deltaMinutes: number) => Promise<void>;
  setSleep: (logDate: string, hours: number) => Promise<void>;

  createGoal: (input: { title: string; category?: string; manualPercent?: number | null }) => Promise<void>;
  updateGoalProgress: (id: string, manualPercent: number) => Promise<void>;

  createEvent: (input: {
    title: string;
    eventDate: string;
    startTime: string;
    durationMin: number;
    category: EventCategory;
    notes?: string;
  }) => Promise<void>;
  updateEvent: (input: {
    id: string;
    title?: string;
    eventDate?: string;
    startTime?: string;
    durationMin?: number;
    category?: EventCategory;
    notes?: string;
  }) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;

  addJournalEntry: (input: { title?: string; body: string; mood?: string }) => Promise<void>;
  addTransaction: (input: {
    type: 'income' | 'expense';
    amountCents: number;
    category?: string;
    note?: string;
  }) => Promise<void>;

  applyUndo: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => {
  const refreshSecondaryViews = async () => {
    const { route } = get();
    if (route === 'tasks') {
      await get().loadTasksView();
    } else if (route === 'calendar') {
      await get().loadCalendar();
    } else if (route === 'insights') {
      await get().loadInsights(get().insightsAnchorDate);
    }
  };

  const applyMutation = (result: MutationResult) => {
    set({ snapshot: result.snapshot, error: null });
    if (result.undo) {
      get().showToast(result.undo);
    }
    void refreshSecondaryViews();
  };

  const runMutation = async (fn: () => Promise<MutationResult>) => {
    try {
      const result = await fn();
      applyMutation(result);
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Operation failed.' });
      get().showToast({ messageKey: 'toast.error' });
    }
  };

  return {
    route: 'today',
    workspace: 'personal',
    selectedDate: formatLocalDate(new Date()),
    insightsAnchorDate: formatLocalDate(new Date()),
    theme: 'dark',
    language: 'en',
    health: null,
    snapshot: null,
    insightsSnapshot: null,
    insightsLoading: false,
    tasksView: null,
    tasksFilter: 'all',
    tasksCategoryFilter: 'all',
    tasksGoalFilter: 'all',
    tasksSearch: '',
    calendarSnapshot: null,
    calendarView: 'week',
    calendarAnchorDate: formatLocalDate(new Date()),
    calendarSearch: '',
    loading: false,
    error: null,
    toast: null,
    activeModal: null,

    setRoute: (route) => {
      set({ route });
      if (route === 'insights') {
        void get().loadInsights(get().insightsAnchorDate);
      } else if (route === 'tasks') {
        void get().loadTasksView();
      } else if (route === 'calendar') {
        void get().loadCalendar();
      }
    },
    openModal: (activeModal) => set({ activeModal }),
    closeModal: () => set({ activeModal: null }),

    dismissToast: () => {
      clearToastTimer();
      set({ toast: null });
    },

    showToast: (desc) => {
      clearToastTimer();
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const undoToken = 'token' in desc ? desc.token : undefined;
      set({
        toast: {
          id,
          messageKey: desc.messageKey,
          messageParams: desc.messageParams,
          undoToken,
        },
      });
      toastTimer = setTimeout(() => {
        if (get().toast?.id === id) {
          set({ toast: null });
        }
      }, 6000);
    },

    bootstrap: async () => {
      const adapter = getPlatformAdapter();
      if (!adapter) {
        const platform = detectPlatform();
        set({
          loading: false,
          error:
            platform === 'capacitor-android'
              ? 'MURAIKAL local database bridge failed to initialize.'
              : 'Native offline database bridge not available in standalone browser preview. Launch via Electron (`npm start`).',
        });
        return;
      }

      set({ loading: true, error: null });
      try {
        const health = await adapter.api.health();
        const targetDate = health.workspace === 'demo' ? DEMO_ANCHOR_DATE : formatLocalDate(new Date());
        const snapshot = await adapter.api.getTodaySnapshot(targetDate);
        applyThemeClass(snapshot.settings.theme);
        applyLanguageAttr(snapshot.settings.language);
        void syncAndroidStatusBar(snapshot.settings.theme);
        set({
          workspace: health.workspace,
          selectedDate: targetDate,
          insightsAnchorDate: targetDate,
          calendarAnchorDate: targetDate,
          theme: snapshot.settings.theme,
          language: snapshot.settings.language,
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

    loadInsights: async (weekAnchorDate) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      const referenceToday =
        get().workspace === 'demo' ? DEMO_ANCHOR_DATE : formatLocalDate(new Date());
      const anchor = weekAnchorDate ?? get().insightsAnchorDate ?? referenceToday;
      set({ insightsLoading: true, insightsAnchorDate: anchor });
      try {
        const insightsSnapshot = await adapter.api.getInsightsSnapshot({
          weekAnchorDate: anchor,
          referenceToday,
        });
        set({ insightsSnapshot, insightsLoading: false, error: null });
      } catch (err) {
        set({
          insightsLoading: false,
          error: err instanceof Error ? err.message : 'Failed to compute insights.',
        });
      }
    },

    shiftInsightsWeek: async (deltaWeeks) => {
      const next = addDays(get().insightsAnchorDate, deltaWeeks * 7);
      await get().loadInsights(next);
    },

    resetInsightsToCurrentWeek: async () => {
      const referenceToday =
        get().workspace === 'demo' ? DEMO_ANCHOR_DATE : formatLocalDate(new Date());
      await get().loadInsights(referenceToday);
    },

    loadTasksView: async (overrides) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      const filter = overrides?.filter ?? get().tasksFilter;
      const category = overrides?.category ?? get().tasksCategoryFilter;
      const goalId = overrides?.goalId ?? get().tasksGoalFilter;
      const search = overrides?.search ?? get().tasksSearch;
      const today = get().workspace === 'demo' ? DEMO_ANCHOR_DATE : formatLocalDate(new Date());
      set({
        tasksFilter: filter,
        tasksCategoryFilter: category,
        tasksGoalFilter: goalId,
        tasksSearch: search,
      });
      try {
        const tasksView = await adapter.api.getTasksView({
          today,
          filter,
          category,
          goalId,
          search,
        });
        set({ tasksView, error: null });
      } catch (err) {
        set({ error: err instanceof Error ? err.message : 'Failed to load tasks.' });
      }
    },

    loadCalendar: async (overrides) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      const anchorDate = overrides?.anchorDate ?? get().calendarAnchorDate;
      const view = overrides?.view ?? get().calendarView;
      const search = overrides?.search ?? get().calendarSearch;
      set({ calendarAnchorDate: anchorDate, calendarView: view, calendarSearch: search });
      try {
        const calendarSnapshot = await adapter.api.getCalendarSnapshot({
          anchorDate,
          view,
          search,
        });
        set({ calendarSnapshot, error: null });
      } catch (err) {
        set({ error: err instanceof Error ? err.message : 'Failed to load calendar.' });
      }
    },

    shiftCalendar: async (delta) => {
      const { calendarView, calendarAnchorDate } = get();
      let nextDate = calendarAnchorDate;
      if (calendarView === 'day') nextDate = addDays(calendarAnchorDate, delta);
      else if (calendarView === 'week') nextDate = addDays(calendarAnchorDate, delta * 7);
      else nextDate = addMonths(calendarAnchorDate, delta);
      await get().loadCalendar({ anchorDate: nextDate });
    },

    openCalendarDay: (date) => {
      set({ route: 'calendar', calendarView: 'day', calendarAnchorDate: date });
      void get().loadCalendar({ anchorDate: date, view: 'day' });
    },

    selectDate: async (date) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      try {
        const snapshot = await adapter.api.getTodaySnapshot(date);
        set({ selectedDate: date, snapshot, error: null });
      } catch (err) {
        set({ error: err instanceof Error ? err.message : 'Failed to load date.' });
      }
    },

    switchWorkspace: async (mode) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;

      clearToastTimer();
      set({ loading: true, error: null, toast: null, activeModal: null });
      try {
        const nextMode = await adapter.api.setWorkspace(mode);
        const nextDate = nextMode === 'demo' ? DEMO_ANCHOR_DATE : formatLocalDate(new Date());
        const [health, snapshot] = await Promise.all([
          adapter.api.health(),
          adapter.api.getTodaySnapshot(nextDate),
        ]);
        applyThemeClass(snapshot.settings.theme);
        applyLanguageAttr(snapshot.settings.language);
        void syncAndroidStatusBar(snapshot.settings.theme);
        set({
          workspace: nextMode,
          selectedDate: nextDate,
          insightsAnchorDate: nextDate,
          calendarAnchorDate: nextDate,
          theme: snapshot.settings.theme,
          language: snapshot.settings.language,
          health,
          snapshot,
          insightsSnapshot: null,
          tasksView: null,
          calendarSnapshot: null,
          loading: false,
        });
        if (get().route === 'insights') {
          void get().loadInsights(nextDate);
        } else if (get().route === 'tasks') {
          void get().loadTasksView();
        } else if (get().route === 'calendar') {
          void get().loadCalendar({ anchorDate: nextDate });
        }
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
      void syncAndroidStatusBar(nextTheme);
      set({ theme: nextTheme });

      const adapter = getPlatformAdapter();
      if (!adapter) return;
      try {
        const settings = await adapter.api.updateSettings({ theme: nextTheme });
        const snap = get().snapshot;
        if (snap) set({ snapshot: { ...snap, settings } });
      } catch {
        const prev: ThemeMode = nextTheme === 'dark' ? 'light' : 'dark';
        applyThemeClass(prev);
        void syncAndroidStatusBar(prev);
        set({ theme: prev });
      }
    },

    toggleLanguage: async () => {
      const nextLang: LanguageMode = get().language === 'en' ? 'ta' : 'en';
      applyLanguageAttr(nextLang);
      set({ language: nextLang });

      const adapter = getPlatformAdapter();
      if (!adapter) return;
      try {
        const settings = await adapter.api.updateSettings({ language: nextLang });
        const snap = get().snapshot;
        if (snap) set({ snapshot: { ...snap, settings } });
      } catch {
        const prev: LanguageMode = nextLang === 'en' ? 'ta' : 'en';
        applyLanguageAttr(prev);
        set({ language: prev });
      }
    },

    completeOnboarding: async ({ name, acknowledgedPolicy }) => {
      const adapter = getPlatformAdapter();
      if (!adapter || get().workspace !== 'personal') return;
      const trimmed = name.trim().slice(0, 60);
      const patch = {
        userName: trimmed,
        onboardingCompleted: true,
        ...(acknowledgedPolicy
          ? {
              privacyPolicyAcceptedVersion: PRIVACY_POLICY_VERSION,
              privacyPolicyAcceptedAt: nowLocalTimestamp(),
            }
          : {}),
      };
      try {
        const settings = await adapter.api.updateSettings(patch);
        const snap = get().snapshot;
        if (snap) set({ snapshot: { ...snap, settings }, error: null });
      } catch (err) {
        set({ error: err instanceof Error ? err.message : 'Failed to save onboarding settings.' });
      }
    },

    skipOnboarding: async () => {
      const adapter = getPlatformAdapter();
      if (!adapter || get().workspace !== 'personal') return;
      try {
        const settings = await adapter.api.updateSettings({ onboardingCompleted: true });
        const snap = get().snapshot;
        if (snap) set({ snapshot: { ...snap, settings }, error: null });
      } catch (err) {
        set({ error: err instanceof Error ? err.message : 'Failed to save onboarding state.' });
      }
    },

    updateUserName: async (name) => {
      const adapter = getPlatformAdapter();
      if (!adapter || get().workspace !== 'personal') return;
      const trimmed = name.trim().slice(0, 60);
      try {
        const settings = await adapter.api.updateSettings({ userName: trimmed });
        const snap = get().snapshot;
        if (snap) set({ snapshot: { ...snap, settings }, error: null });
      } catch (err) {
        set({ error: err instanceof Error ? err.message : 'Failed to update display name.' });
      }
    },

    acknowledgePrivacyPolicy: async () => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      try {
        const settings = await adapter.api.updateSettings({
          privacyPolicyAcceptedVersion: PRIVACY_POLICY_VERSION,
          privacyPolicyAcceptedAt: nowLocalTimestamp(),
        });
        const snap = get().snapshot;
        if (snap) set({ snapshot: { ...snap, settings }, error: null });
      } catch (err) {
        set({ error: err instanceof Error ? err.message : 'Failed to save policy acknowledgement.' });
      }
    },

    createTask: async (input) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() =>
        adapter.api.createTask({ date: get().selectedDate, ...input }),
      );
    },

    updateTask: async (input) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() =>
        adapter.api.updateTask({ date: get().selectedDate, ...input }),
      );
    },

    toggleTask: async (id) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() => adapter.api.toggleTask({ date: get().selectedDate, id }));
    },

    deleteTask: async (id) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() => adapter.api.deleteTask({ date: get().selectedDate, id }));
    },

    rescheduleTaskToToday: async (id) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      const date = get().selectedDate;
      await runMutation(() => adapter.api.rescheduleTask({ date, id, targetDate: date }));
    },

    scheduleTask: async (input) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() => adapter.api.scheduleTask({ date: get().selectedDate, ...input }));
    },

    createHabit: async (input) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() => adapter.api.createHabit({ date: get().selectedDate, ...input }));
    },

    deleteHabit: async (id) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() => adapter.api.deleteHabit({ date: get().selectedDate, id }));
    },

    toggleHabit: async (habitId, logDate) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() =>
        adapter.api.toggleHabit({ date: get().selectedDate, habitId, logDate }),
      );
    },

    adjustWater: async (delta) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() => adapter.api.adjustWater({ date: get().selectedDate, delta }));
    },

    logMove: async (deltaMinutes) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() => adapter.api.logMove({ date: get().selectedDate, deltaMinutes }));
    },

    setSleep: async (logDate, hours) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() =>
        adapter.api.setSleep({ date: get().selectedDate, logDate, hours }),
      );
    },

    createGoal: async (input) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() => adapter.api.createGoal({ date: get().selectedDate, ...input }));
    },

    updateGoalProgress: async (id, manualPercent) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() =>
        adapter.api.updateGoalProgress({ date: get().selectedDate, id, manualPercent }),
      );
    },

    createEvent: async (input) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() => adapter.api.createEvent({ date: get().selectedDate, ...input }));
    },

    updateEvent: async (input) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() => adapter.api.updateEvent({ date: get().selectedDate, ...input }));
    },

    deleteEvent: async (id) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() => adapter.api.deleteEvent({ date: get().selectedDate, id }));
    },

    addJournalEntry: async (input) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() =>
        adapter.api.addJournalEntry({ date: get().selectedDate, ...input }),
      );
    },

    addTransaction: async (input) => {
      const adapter = getPlatformAdapter();
      if (!adapter) return;
      await runMutation(() => adapter.api.addTransaction({ date: get().selectedDate, ...input }));
    },

    applyUndo: async () => {
      const adapter = getPlatformAdapter();
      const token = get().toast?.undoToken;
      if (!adapter || !token) return;
      clearToastTimer();
      try {
        const snapshot = await adapter.api.applyUndo({ date: get().selectedDate, token });
        set({ snapshot, toast: null });
        void refreshSecondaryViews();
        get().showToast({ messageKey: 'toast.undone' });
      } catch {
        get().showToast({ messageKey: 'toast.error' });
      }
    },
  };
});
