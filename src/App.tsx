import { useEffect } from 'react';
import { TopNav } from './components/TopNav';
import { MobileBottomNav, MobileHeader } from './components/MobileNav';
import { RoutePlaceholder } from './components/RoutePlaceholder';
import { AboutBrandingView } from './components/AboutBrandingView';
import { BrandMark } from './components/BrandMark';
import { UndoToast } from './components/UndoToast';
import { WelcomeOnboardingScreen } from './components/WelcomeOnboardingScreen';
import { TodayDashboard } from './features/today/TodayDashboard';
import { InsightsDashboard } from './features/insights/InsightsDashboard';
import { TasksPage } from './features/tasks/TasksPage';
import { CalendarPage } from './features/calendar/CalendarPage';
import { initAndroidShell } from './platform/androidShell';
import { isAndroidCapacitorRuntime } from './platform/detectPlatform';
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
    completeOnboarding,
    skipOnboarding,
    updateUserName,
    acknowledgePrivacyPolicy,
    applyUndo,
    dismissToast,
  } = useAppStore();

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    return initAndroidShell(theme, {
      onBack: () => {
        const state = useAppStore.getState();
        if (state.activeModal) {
          state.closeModal();
          return true;
        }
        if (state.route !== 'today') {
          state.setRoute('today');
          return true;
        }
        return false;
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const initials = snapshot?.settings.userInitials ?? (workspace === 'demo' ? 'AM' : 'ME');
  const needsOnboarding =
    workspace === 'personal' &&
    snapshot !== null &&
    !snapshot.settings.onboardingCompleted;

  if (needsOnboarding && snapshot) {
    return (
      <WelcomeOnboardingScreen
        language={language}
        theme={theme}
        initialName={snapshot.settings.userName}
        acceptedVersion={snapshot.settings.privacyPolicyAcceptedVersion}
        acceptedAt={snapshot.settings.privacyPolicyAcceptedAt}
        onToggleLanguage={() => void toggleLanguage()}
        onToggleTheme={() => void toggleTheme()}
        onComplete={(payload) => completeOnboarding(payload)}
        onSkip={() => skipOnboarding()}
      />
    );
  }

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
          isAndroidCapacitorRuntime() ? (
            <div className="mx-auto flex h-full max-w-md flex-col items-center justify-center px-5 py-10">
              <div className="muraiko-card w-full p-6 text-center space-y-4">
                <div className="inline-flex rounded-xl px-4 py-3" style={{ backgroundColor: '#0D0B0A' }}>
                  <BrandMark variant="wordmark" size={34} />
                </div>
                <div className="space-y-1.5">
                  <h1 className="text-[15px] font-semibold">
                    {language === 'ta' ? 'உள்ளூர் தரவுத்தள பிழை' : 'Local Database Error'}
                  </h1>
                  <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--text-danger)' }}>
                    {error}
                  </p>
                  <p className="text-[11.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {language === 'ta'
                      ? 'உங்கள் தரவு பாதுகாக்கப்பட்டுள்ளது. மாதிரி தரவு மாற்றப்படவில்லை.'
                      : 'Your existing data has been preserved. Demo data was not substituted.'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-xl px-4 py-12">
              <div
                className="muraiko-card p-5 text-[13px]"
                style={{ borderColor: 'rgba(239, 68, 68, 0.4)', color: 'var(--text-danger)' }}
              >
                {error}
              </div>
            </div>
          )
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
          <AboutBrandingView
            language={language}
            workspace={workspace}
            settings={snapshot?.settings}
            onUpdateName={(name) => updateUserName(name)}
            onAcknowledgePolicy={() => acknowledgePrivacyPolicy()}
            onBackToToday={() => setRoute('today')}
          />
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
