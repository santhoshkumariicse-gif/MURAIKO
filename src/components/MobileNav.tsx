import { Moon, Plus, Sun } from 'lucide-react';
import type { RouteId, ThemeMode } from '@shared/types';
import { BrandMark } from './BrandMark';
import { NAV_ITEMS } from './TopNav';

interface MobileNavProps {
  route: RouteId;
  theme: ThemeMode;
  onNavigate: (route: RouteId) => void;
  onToggleTheme: () => void;
}

export function MobileHeader({ theme, onToggleTheme }: Pick<MobileNavProps, 'theme' | 'onToggleTheme'>) {
  return (
    <header
      className="flex md:hidden h-12 shrink-0 items-center justify-between px-4 border-b"
      style={{
        backgroundColor: 'var(--bg-topbar)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <BrandMark />
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer"
          style={{ color: 'var(--text-secondary)' }}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
        <button
          type="button"
          disabled
          aria-label="Quick add (Phase 5)"
          className="muraiko-btn-primary flex h-8 w-8 items-center justify-center opacity-85"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
    </header>
  );
}

export function MobileBottomNav({
  route,
  onNavigate,
}: Pick<MobileNavProps, 'route' | 'onNavigate'>) {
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
            className="flex flex-col items-center gap-0.5 rounded-lg px-2.5 py-1 text-[10px] font-medium cursor-pointer"
            style={{ color: active ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
          >
            <Icon className="h-4 w-4" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
