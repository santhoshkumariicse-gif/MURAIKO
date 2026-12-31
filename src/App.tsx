import { useEffect } from 'react';
import { TopNav } from './components/TopNav';
import { MobileBottomNav, MobileHeader } from './components/MobileNav';
import { RoutePlaceholder } from './components/RoutePlaceholder';
import { AboutBrandingView } from './components/AboutBrandingView';
import { BrandMark } from './components/BrandMark';
import { UndoToast } from './components/UndoToast';
import { TodayDashboard } from './features/today/TodayDashboard';
import { InsightsDashboard } from './features/insights/InsightsDashboard';
import { TasksPage } from './features/tasks/TasksPage';
import { CalendarPage } from './features/calendar/CalendarPage';
import { useAppStore } from './stores/appStore';

export default function App() {
  const {
    route,
    workspace,
    theme,
    language,
    snapshot,
    insightsSnapshot,
    insightsLoading,
    tasksView,
    calendarSnapshot,
    loading,
    error,
    toast,
    setRoute,
    openModal,
    bootstrap,
    switchWorkspace,
    shiftInsightsWeek,
    resetInsightsToCurrentWeek,
    toggleTheme,
    toggleLanguage,
    applyUndo,
    dismissToast,
  } = useAppStore();

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  const initials = snapshot?.settings.userInitials ?? (workspace === 'demo' ? 'AM' : 'ME');

  return (
    <div
      className="flex h-full flex-col"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
      <TopNav
        route={route}
        workspace={workspace}
        theme={theme}
        language={language}
        initials={initials}
        onNavigate={setRoute}
        onToggleWorkspace={() => void switchWorkspace(workspace === 'demo' ? 'personal' : 'demo')}
        onToggleTheme={() => void toggleTheme()}
        onToggleLanguage={() => void toggleLanguage()}
        onQuickAdd={() => {
          setRoute('today');
          openModal('quickCapture');
        }}
      />

      <MobileHeader
        theme={theme}
        language={language}
        workspace={workspace}
        onToggleTheme={() => void toggleTheme()}
        onToggleLanguage={() => void toggleLanguage()}
        onToggleWorkspace={() => void switchWorkspace(workspace === 'demo' ? 'personal' : 'demo')}
        onQuickAdd={() => {
          setRoute('today');
          openModal('quickCapture');
        }}
      />

      <main className="flex-1 overflow-y-auto muraiko-scroll">
        {error && !snapshot ? (
          <div className="mx-auto max-w-xl px-4 py-12">
            <div
              className="muraiko-card p-5 text-[13px]"
              style={{ borderColor: 'rgba(239, 68, 68, 0.4)', color: '#fca5a5' }}
            >
              {error}
            </div>
          </div>
        ) : loading && !snapshot ? (
          <div
            className="flex h-full flex-col items-center justify-center gap-3"
            style={{ backgroundColor: '#0D0B0A' }}
          >
            <BrandMark variant="wordmark" size={44} />
          </div>
        ) : route === 'today' && snapshot ? (
          <TodayDashboard snapshot={snapshot} language={language} />
        ) : route === 'tasks' && tasksView ? (
          <TasksPage
            view={tasksView}
            dayEvents={snapshot?.events ?? []}
            language={language}
          />
        ) : route === 'calendar' && calendarSnapshot ? (
          <CalendarPage snapshot={calendarSnapshot} language={language} />
        ) : route === 'insights' && insightsSnapshot ? (
          <InsightsDashboard
            snapshot={insightsSnapshot}
            language={language}
            onShiftWeek={(d) => void shiftInsightsWeek(d)}
            onResetCurrentWeek={() => void resetInsightsToCurrentWeek()}
          />
        ) : (route === 'insights' && insightsLoading) ||
          (route === 'tasks' && !tasksView) ||
          (route === 'calendar' && !calendarSnapshot) ? (
          <div className="flex h-64 items-center justify-center">
            <BrandMark variant="symbol" size={32} />
          </div>
        ) : route === 'more' ? (
          <AboutBrandingView language={language} onBackToToday={() => setRoute('today')} />
        ) : route !== 'today' ? (
          <RoutePlaceholder route={route} language={language} onBackToToday={() => setRoute('today')} />
        ) : null}
      </main>

      <MobileBottomNav route={route} language={language} onNavigate={setRoute} />

      <UndoToast
        toast={toast}
        language={language}
        onUndo={() => void applyUndo()}
        onDismiss={dismissToast}
      />
    </div>
  );
}
