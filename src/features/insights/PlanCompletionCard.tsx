import { motion } from 'framer-motion';
import type { InsightsSnapshot, LanguageMode } from '@shared/types';
import { getLocalizedWeekdayShort, translate } from '@/i18n/translations';

interface PlanCompletionCardProps {
  planCompletion: InsightsSnapshot['planCompletion'];
  language: LanguageMode;
}

export function PlanCompletionCard({ planCompletion, language }: PlanCompletionCardProps) {
  const { done, total, percent, deltaVsLastWeekPts, days } = planCompletion;

  let deltaLabel: string;
  let deltaColor = 'var(--text-secondary)';
  if (deltaVsLastWeekPts === null) {
    deltaLabel = translate(language, 'insights.noComparison');
  } else if (deltaVsLastWeekPts > 0) {
    deltaLabel = translate(language, 'insights.deltaPos', { delta: deltaVsLastWeekPts });
    deltaColor = 'var(--accent-success)';
  } else if (deltaVsLastWeekPts < 0) {
    deltaLabel = translate(language, 'insights.deltaNeg', { delta: deltaVsLastWeekPts });
    deltaColor = 'var(--accent-warning)';
  } else {
    deltaLabel = translate(language, 'insights.deltaFlat');
  }

  return (
    <section className="muraiko-card p-5 flex flex-col justify-between min-h-[300px]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[13.5px] font-semibold" style={{ color: 'var(--text-primary)' }}>
            {translate(language, 'insights.planCompletion')}
          </h2>
          <div className="mt-2 text-[32px] font-bold leading-none tabular-nums">
            {percent !== null ? `${percent}%` : '—'}
          </div>
          <p className="mt-1.5 text-[11.5px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            {total > 0
              ? translate(language, 'insights.tasksAndHabitsRatio', { done, total })
              : translate(language, 'insights.noDataShort')}
          </p>
        </div>

        <span
          className="text-[11.5px] font-medium tabular-nums pt-1"
          style={{ color: deltaColor }}
        >
          {deltaLabel}
        </span>
      </div>

      {/* 7-day capsule bar chart */}
      <div className="mt-6 grid grid-cols-7 gap-2 sm:gap-3 items-end">
        {days.map((day) => {
          const weekday = getLocalizedWeekdayShort(day.date, language);
          const pct = day.percent;
          const fillHeight = pct !== null ? Math.max(8, pct) : 0;

          return (
            <div key={day.date} className="flex flex-col items-center gap-2 min-w-0">
              <span
                className="text-[10.5px] font-medium tabular-nums h-4 leading-none"
                style={{
                  color: day.isFuture
                    ? 'transparent'
                    : day.isToday
                      ? 'var(--accent-primary)'
                      : 'var(--text-secondary)',
                }}
              >
                {day.isFuture ? '—' : pct !== null ? `${pct}%` : '—'}
              </span>

              <div
                className="relative w-full max-w-[26px] h-[132px] rounded-full overflow-hidden flex items-end"
                title={
                  day.isFuture
                    ? day.date
                    : `${day.date}: ${day.done}/${day.total}${pct !== null ? ` (${pct}%)` : ''}`
                }
                style={{
                  background: day.isFuture
                    ? 'repeating-linear-gradient(-45deg, rgba(255,240,224,0.03), rgba(255,240,224,0.03) 4px, rgba(255,240,224,0.09) 4px, rgba(255,240,224,0.09) 6px)'
                    : 'rgba(255,240,224,0.06)',
                  border: day.isFuture
                    ? '1px dashed rgba(255,240,224,0.12)'
                    : '1px solid rgba(255,240,224,0.06)',
                }}
              >
                {!day.isFuture && pct !== null && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${fillHeight}%` }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full rounded-full"
                    style={{
                      background:
                        'linear-gradient(180deg, #F5925B 0%, #F07638 55%, #B84A1B 100%)',
                    }}
                  />
                )}
              </div>

              <span
                className="text-[11px] font-medium truncate max-w-full"
                style={{
                  color: day.isToday
                    ? 'var(--accent-primary)'
                    : day.isFuture
                      ? 'var(--text-tertiary)'
                      : 'var(--text-secondary)',
                }}
              >
                {weekday}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
