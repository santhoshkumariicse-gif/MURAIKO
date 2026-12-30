import {
  BarChart3,
  Calendar,
  CheckSquare,
  LayoutGrid,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
} from 'lucide-react';
import type { RouteId, ThemeMode, WorkspaceMode } from '@shared/types';
import { BrandMark } from './BrandMark';

export const NAV_ITEMS: Array<{ id: RouteId; label: string; icon: typeof Sun }> = [
  { id: 'today', label: 'Today', icon: Sun },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'insights', label: 'Insights', icon: BarChart3 },
  { id: 'more', label: 'More', icon: LayoutGrid },
];

interface TopNavProps {
  route: RouteId;
  workspace: WorkspaceMode;
  theme: ThemeMode;
  initials: string;
  onNavigate: (route: RouteId) => void;
  onToggleWorkspace: () => void;
  onToggleTheme: () => void;
}

export function TopNav({
  route,
  workspace,
  theme,
  initials,
  onNavigate,
  onToggleWorkspace,
  onToggleTheme,
}: TopNavProps) {
  return (
    <header
      className="hidden md:flex h-13 shrink-0 items-center justify-between px-4 border-b"
      style={{
        backgroundColor: 'var(--bg-topbar)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center gap-6 min-w-0">
        <BrandMark />

        <nav aria-label="Primary navigation" className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--bg-card-elevated)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  border: active ? '1px solid var(--border-subtle)' : '1px solid transparent',
                }}
              >
                <Icon
                  className="h-3.5 w-3.5"
                  style={{ color: active ? 'var(--accent-primary)' : 'var(--text-tertiary)' }}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleWorkspace}
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-card-elevated)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
          title="Switch between isolated personal and demo SQLite databases"
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor:
                workspace === 'demo' ? 'var(--accent-success)' : 'var(--accent-primary)',
            }}
          />
          <span>{workspace === 'demo' ? 'Demo' : 'Personal'} ·</span>
          <span style={{ color: 'var(--accent-primary)' }}>
            {workspace === 'demo' ? 'Open my plan' : 'Open demo'}
          </span>
        </button>

        <button
          type="button"
          aria-label="Search (Phase 5)"
          disabled
          className="flex h-7 w-7 items-center justify-center rounded-lg opacity-50"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Search className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-white/5 cursor-pointer"
          style={{ color: 'var(--text-secondary)' }}
        >
          {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          aria-label="Settings (Phase 5)"
          disabled
          className="flex h-7 w-7 items-center justify-center rounded-lg opacity-50"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Settings className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          disabled
          title="Quick add arrives in Phase 5"
          className="muraiko-btn-primary flex items-center gap-1 px-3 py-1.5 text-[12px] opacity-85"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
          <span>Quick add</span>
        </button>

        <div
          aria-label="Local profile badge"
          className="flex h-7 w-7 items-center justify-center rounded-md text-[11px] font-semibold"
          style={{
            backgroundColor: 'var(--bg-card-elevated)',
            border: '1px solid var(--border-strong)',
            color: 'var(--text-primary)',
          }}
        >
          {initials}
        </div>
      </div>
    </header>
  );
}
