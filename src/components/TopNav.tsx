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
import type { LanguageMode, RouteId, ThemeMode, WorkspaceMode } from '@shared/types';
import { translate } from '@/i18n/translations';
import { BrandMark } from './BrandMark';

export const NAV_ITEMS: Array<{ id: RouteId; labelKey: string; icon: typeof Sun }> = [
  { id: 'today', labelKey: 'nav.today', icon: Sun },
  { id: 'calendar', labelKey: 'nav.calendar', icon: Calendar },
  { id: 'tasks', labelKey: 'nav.tasks', icon: CheckSquare },
  { id: 'insights', labelKey: 'nav.insights', icon: BarChart3 },
  { id: 'more', labelKey: 'nav.more', icon: LayoutGrid },
];

interface TopNavProps {
  route: RouteId;
  workspace: WorkspaceMode;
  theme: ThemeMode;
  language: LanguageMode;
  initials: string;
  onNavigate: (route: RouteId) => void;
  onToggleWorkspace: () => void;
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
  onQuickAdd: () => void;
}

export function TopNav({
  route,
  workspace,
  theme,
  language,
  initials,
  onNavigate,
  onToggleWorkspace,
  onToggleTheme,
  onToggleLanguage,
  onQuickAdd,
}: TopNavProps) {
  return (
    <header
      className="hidden md:flex h-13 shrink-0 items-center justify-between px-4 border-b"
      style={{
        backgroundColor: 'var(--bg-topbar)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center gap-5 min-w-0">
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
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: active ? 'var(--bg-card-elevated)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  border: active ? '1px solid var(--border-subtle)' : '1px solid transparent',
                }}
              >
                <Icon
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: active ? 'var(--accent-primary)' : 'var(--text-tertiary)' }}
                />
                <span>{translate(language, item.labelKey)}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleWorkspace}
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap"
          style={{
            backgroundColor: 'var(--bg-card-elevated)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          <span
            className="h-1.5 w-1.5 rounded-full shrink-0"
            style={{
              backgroundColor:
                workspace === 'demo' ? 'var(--accent-success)' : 'var(--accent-primary)',
            }}
          />
          <span>
            {translate(language, workspace === 'demo' ? 'nav.demo' : 'nav.personal')} ·
          </span>
          <span style={{ color: 'var(--accent-primary)' }}>
            {translate(language, workspace === 'demo' ? 'nav.openMyPlan' : 'nav.openDemo')}
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleLanguage}
          aria-label={translate(language, 'nav.toggleLanguage')}
          className="flex h-7 items-center justify-center rounded-lg px-2 text-[11px] font-semibold transition-colors hover:bg-white/5 cursor-pointer"
          style={{
            color: 'var(--text-primary)',
            border: '1px solid var(--border-subtle)',
          }}
          title="English / தமிழ்"
        >
          {language === 'en' ? 'தமிழ்' : 'EN'}
        </button>

        <button
          type="button"
          aria-label={translate(language, 'nav.search')}
          disabled
          className="flex h-7 w-7 items-center justify-center rounded-lg opacity-45"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Search className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={translate(
            language,
            theme === 'dark' ? 'nav.toggleThemeLight' : 'nav.toggleThemeDark',
          )}
          className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors hover:bg-white/5 cursor-pointer"
          style={{ color: 'var(--text-secondary)' }}
        >
          {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          aria-label={translate(language, 'nav.settings')}
          disabled
          className="flex h-7 w-7 items-center justify-center rounded-lg opacity-45"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Settings className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onQuickAdd}
          className="muraiko-btn-primary flex items-center gap-1 px-3 py-1.5 text-[12px] cursor-pointer whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
          <span>{translate(language, 'nav.quickAdd')}</span>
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
