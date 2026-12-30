import { Moon, Plus, Sun } from 'lucide-react';
import type { LanguageMode, RouteId, ThemeMode, WorkspaceMode } from '@shared/types';
import { translate } from '@/i18n/translations';
import { BrandMark } from './BrandMark';
import { NAV_ITEMS } from './TopNav';

interface MobileHeaderProps {
  theme: ThemeMode;
  language: LanguageMode;
  workspace: WorkspaceMode;
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
  onToggleWorkspace: () => void;
  onQuickAdd: () => void;
}

export function MobileHeader({
  theme,
  language,
  workspace,
  onToggleTheme,
  onToggleLanguage,
  onToggleWorkspace,
  onQuickAdd,
}: MobileHeaderProps) {
  return (
    <header
      className="flex md:hidden h-12 shrink-0 items-center justify-between px-3 border-b gap-2"
      style={{
        backgroundColor: 'var(--bg-topbar)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <BrandMark />
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleWorkspace}
          className="rounded-full px-2 py-0.5 text-[10px] font-medium cursor-pointer"
          style={{
            backgroundColor: 'var(--bg-card-elevated)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-accent)',
          }}
        >
          {translate(language, workspace === 'demo' ? 'nav.demo' : 'nav.personal')}
        </button>
        <button
          type="button"
          onClick={onToggleLanguage}
          aria-label={translate(language, 'nav.toggleLanguage')}
          className="rounded-md px-1.5 py-1 text-[10px] font-semibold cursor-pointer"
          style={{
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          {language === 'en' ? 'த' : 'EN'}
        </button>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={translate(
            language,
            theme === 'dark' ? 'nav.toggleThemeLight' : 'nav.toggleThemeDark',
          )}
          className="flex h-7 w-7 items-center justify-center rounded-lg cursor-pointer"
          style={{ color: 'var(--text-secondary)' }}
        >
          {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>
        <button
          type="button"
          onClick={onQuickAdd}
          aria-label={translate(language, 'nav.quickAdd')}
          className="muraiko-btn-primary flex h-7 w-7 items-center justify-center cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
        </button>
      </div>
    </header>
  );
}

export function MobileBottomNav({
  route,
  language,
  onNavigate,
}: {
  route: RouteId;
  language: LanguageMode;
  onNavigate: (route: RouteId) => void;
}) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="flex md:hidden shrink-0 items-center justify-around border-t px-1 py-1.5"
      style={{
        backgroundColor: 'var(--bg-topbar)',
        borderColor: 'var(--border-subtle)',
        paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))',
      }}
    >
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = route === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-current={active ? 'page' : undefined}
            className="flex flex-col items-center gap-0.5 rounded-lg px-1.5 py-1 text-[9.5px] font-medium cursor-pointer min-w-0 flex-1"
            style={{ color: active ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate max-w-full">{translate(language, item.labelKey)}</span>
          </button>
        );
      })}
    </nav>
  );
}
