import type { LanguageMode, ReviewHighlight } from '@shared/types';
import { translate } from '@/i18n/translations';

interface WeekInReviewCardProps {
  highlights: ReviewHighlight[];
  language: LanguageMode;
}

function formatHighlightParams(
  params: Record<string, string | number>,
  language: LanguageMode,
): Record<string, string | number> {
  if (typeof params.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(params.date)) {
    const [y, m, d] = params.date.split('-').map(Number);
    const formatted = new Intl.DateTimeFormat(language === 'ta' ? 'ta-IN' : 'en-US', {
      month: 'short',
      day: 'numeric',
    }).format(new Date(y, m - 1, d, 12));
    return { ...params, date: formatted };
  }
  return params;
}

export function WeekInReviewCard({ highlights, language }: WeekInReviewCardProps) {
  return (
    <section className="muraiko-card p-5 flex flex-col min-h-[240px]">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[13.5px] font-semibold" style={{ color: 'var(--text-primary)' }}>
          {translate(language, 'insights.weekInReview')}
        </h2>
        <span
          className="rounded-full px-2.5 py-0.5 text-[10.5px] font-medium"
          style={{
            backgroundColor: 'var(--bg-card-elevated)',
            border: '1px solid var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          {translate(language, 'insights.localData')}
        </span>
      </div>

      {highlights.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-8 text-center">
          <p className="text-[12px] max-w-[280px]" style={{ color: 'var(--text-tertiary)' }}>
            {translate(language, 'insights.reviewEmpty')}
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-2.5 flex-1">
          {highlights.map((item) => (
            <div
              key={item.id}
              className="muraiko-surface-elevated flex items-start gap-3 rounded-lg px-3.5 py-3"
            >
              <span
                className="text-[11px] font-bold tabular-nums pt-0.5 shrink-0"
                style={{ color: 'var(--accent-primary)' }}
              >
                {item.number}
              </span>
              <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                {translate(language, item.messageKey, formatHighlightParams(item.messageParams, language))}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
