import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import type { AppSettings, DailyMetrics, LanguageMode } from '@shared/types';
import { translate } from '@/i18n/translations';

interface LifeScoreStripProps {
  lifeScore: number;
  dayPlanPercent: number;
  metrics: DailyMetrics;
  settings: AppSettings;
  language: LanguageMode;
}

export function LifeScoreStrip({
  lifeScore,
  dayPlanPercent,
  metrics,
  settings,
  language,
}: LifeScoreStripProps) {
  const radius = 17;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(100, lifeScore)) / 100);

  return (
    <section
      className="muraiko-card flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap sm:items-center justify-between gap-3 px-4 py-2.5"
      aria-label={translate(language, 'lifeScore.title')}
    >
      <div className="flex items-center gap-3 shrink-0 min-w-0">
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
          <svg width="40" height="40" viewBox="0 0 40 40" className="-rotate-90">
            <circle
              cx="20"
              cy="20"
              r={radius}
              fill="none"
              stroke="rgba(255, 240, 224, 0.1)"
              strokeWidth="3.5"
            />
            <motion.circle
              cx="20"
              cy="20"
              r={radius}
              fill="none"
              stroke="var(--accent-primary)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={false}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </svg>
          <span
            className="absolute text-[12px] font-bold tabular-nums"
            style={{ color: 'var(--text-primary)' }}
          >
            {lifeScore}
          </span>
        </div>

        <div className="leading-tight min-w-0">
          <div className="flex items-center gap-0.5 text-[13px] font-semibold">
            <span className="truncate">{translate(language, 'lifeScore.title')}</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--text-tertiary)' }} />
          </div>
          <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
            {translate(language, 'lifeScore.subtitle')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:gap-8 w-full sm:flex-1 lg:max-w-xl min-w-0">
        <KpiItem
          label={translate(language, 'lifeScore.planDone')}
          value={`${dayPlanPercent}%`}
        />
        <KpiItem
          label={translate(language, 'lifeScore.water')}
          value={translate(language, 'lifeScore.waterValue', { count: metrics.waterGlasses })}
        />
        <KpiItem
          label={translate(language, 'lifeScore.movement')}
          value={translate(language, 'lifeScore.moveValue', { min: metrics.moveMinutes })}
        />
        <KpiItem
          label={translate(language, 'lifeScore.sleep')}
          value={
            metrics.sleepHours !== null
              ? translate(language, 'lifeScore.sleepValue', { hours: metrics.sleepHours })
              : translate(language, 'lifeScore.sleepEmpty')
          }
          title={translate(language, 'sleep.goal', { goal: settings.sleepGoalHours })}
        />
      </div>
    </section>
  );
}

function KpiItem({ label, value, title }: { label: string; value: string; title?: string }) {
  return (
    <div className="leading-tight" title={title}>
      <div className="text-[10.5px] font-medium" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </div>
      <div
        className="mt-0.5 text-[13.5px] font-semibold tabular-nums"
        style={{ color: 'var(--text-primary)' }}
      >
        {value}
      </div>
    </div>
  );
}
