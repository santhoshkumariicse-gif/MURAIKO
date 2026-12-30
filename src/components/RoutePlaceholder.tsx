import type { LanguageMode, RouteId } from '@shared/types';
import { translate } from '@/i18n/translations';

interface RoutePlaceholderProps {
  route: Exclude<RouteId, 'today'>;
  language: LanguageMode;
  onBackToToday: () => void;
}

const KEY_MAP: Record<Exclude<RouteId, 'today'>, { title: string; body: string; phase: string }> = {
  calendar: {
    title: 'phasePlaceholder.calendarTitle',
    body: 'phasePlaceholder.calendarBody',
    phase: 'Phase 4',
  },
  tasks: {
    title: 'phasePlaceholder.tasksTitle',
    body: 'phasePlaceholder.tasksBody',
    phase: 'Phase 4',
  },
  insights: {
    title: 'phasePlaceholder.insightsTitle',
    body: 'phasePlaceholder.insightsBody',
    phase: 'Phase 3',
  },
  more: {
    title: 'phasePlaceholder.moreTitle',
    body: 'phasePlaceholder.moreBody',
    phase: 'Phase 5–6',
  },
};

export function RoutePlaceholder({ route, language, onBackToToday }: RoutePlaceholderProps) {
  const info = KEY_MAP[route];
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="muraiko-card p-6 space-y-3">
        <span
          className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
          style={{
            backgroundColor: 'var(--accent-primary-soft)',
            color: 'var(--accent-primary)',
          }}
        >
          {info.phase}
        </span>
        <h1 className="text-[22px] font-bold">{translate(language, info.title)}</h1>
        <p className="text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {translate(language, info.body)}
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onBackToToday}
            className="muraiko-btn-primary px-4 py-1.5 text-[12px] cursor-pointer"
          >
            {translate(language, 'phasePlaceholder.backToToday')}
          </button>
        </div>
      </div>
    </div>
  );
}
