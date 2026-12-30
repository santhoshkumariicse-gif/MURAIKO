import { useEffect } from 'react';
import { TopNav } from './components/TopNav';
import { MobileBottomNav, MobileHeader } from './components/MobileNav';
import { PhaseOneStatusView } from './components/PhaseOneStatusView';
import { useAppStore } from './stores/appStore';

export default function App() {
  const {
    route,
    workspace,
    theme,
    health,
    snapshot,
    loading,
    error,
    setRoute,
    bootstrap,
    switchWorkspace,
    toggleTheme,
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
        initials={initials}
        onNavigate={setRoute}
        onToggleWorkspace={() => void switchWorkspace(workspace === 'demo' ? 'personal' : 'demo')}
        onToggleTheme={() => void toggleTheme()}
      />

      <MobileHeader theme={theme} onToggleTheme={() => void toggleTheme()} />

      <main className="flex-1 overflow-y-auto">
        <PhaseOneStatusView
          route={route}
          health={health}
          snapshot={snapshot}
          loading={loading}
          error={error}
          onSwitchToDemo={() => void switchWorkspace('demo')}
          onSwitchToPersonal={() => void switchWorkspace('personal')}
        />
      </main>

      <MobileBottomNav route={route} onNavigate={setRoute} />
    </div>
  );
}
