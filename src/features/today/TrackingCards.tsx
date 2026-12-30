import { motion } from 'framer-motion';
import { Activity, Droplet, Minus, Moon, Plus, Target } from 'lucide-react';
import type { AppSettings, DailyMetrics, GoalRecord, LanguageMode } from '@shared/types';
import { getLocalizedWeekdaySingle, translate } from '@/i18n/translations';

interface TrackingCardsProps {
  metrics: DailyMetrics;
  sleepHistory: Array<{ date: string; hours: number | null }>;
  goals: GoalRecord[];
  settings: AppSettings;
  language: LanguageMode;
  onAdjustWater: (delta: number) => void;
  onLogMove: (deltaMinutes: number) => void;
  onOpenSleep: (logDate: string) => void;
  onAddGoal: () => void;
  onBumpGoalProgress: (id: string, nextPercent: number) => void;
}

export function TrackingCards({
  metrics,
  sleepHistory,
  goals,
  settings,
  language,
  onAdjustWater,
  onLogMove,
  onOpenSleep,
  onAddGoal,
  onBumpGoalProgress,
}: TrackingCardsProps) {
  const waterRatio = Math.max(0, Math.min(1, metrics.waterGlasses / Math.max(1, settings.waterGoalGlasses)));
  const glassFillY = 58 - waterRatio * 44;

  const moveRatio = Math.max(0, Math.min(1, metrics.moveMinutes / Math.max(1, settings.moveGoalMinutes)));
  const moveRadius = 26;
  const moveCirc = 2 * Math.PI * moveRadius;
  const moveDashOffset = moveCirc * (1 - moveRatio);

  const maxSleepBar = Math.max(settings.sleepGoalHours, ...sleepHistory.map((d) => d.hours ?? 0), 8);

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
      {/* Water Card */}
      <div className="muraiko-card flex flex-col justify-between p-3.5 min-h-[146px]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Droplet className="h-3.5 w-3.5" style={{ color: 'var(--accent-water)' }} />
            <h3 className="text-[13px] font-semibold">{translate(language, 'water.title')}</h3>
          </div>
          <span className="text-[10.5px] tabular-nums" style={{ color: 'var(--text-tertiary)' }}>
            {Math.round(waterRatio * 100)}%
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          {/* Animated Water Glass SVG */}
          <svg
            width="46"
            height="66"
            viewBox="0 0 46 66"
            aria-hidden="true"
            className="shrink-0"
          >
            <defs>
              <clipPath id="muraiko-water-glass-clip">
                <path d="M6 6h34l-3.5 52a4 4 0 0 1-4 3.7H13.5a4 4 0 0 1-4-3.7L6 6Z" />
              </clipPath>
              <linearGradient id="muraiko-water-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#60B5FA" />
                <stop offset="100%" stopColor="#2575D8" />
              </linearGradient>
            </defs>
            <path
              d="M6 6h34l-3.5 52a4 4 0 0 1-4 3.7H13.5a4 4 0 0 1-4-3.7L6 6Z"
              fill="rgba(255,240,224,0.04)"
              stroke="rgba(255,240,224,0.22)"
              strokeWidth="1.5"
            />
            <g clipPath="url(#muraiko-water-glass-clip)">
              <motion.rect
                x="0"
                width="46"
                height="66"
                fill="url(#muraiko-water-grad)"
                initial={false}
                animate={{ y: glassFillY }}
                transition={{ type: 'spring', stiffness: 190, damping: 24 }}
              />
            </g>
          </svg>

          <div className="flex flex-col items-end gap-2.5">
            <div className="text-right leading-none tabular-nums">
              <span className="text-[28px] font-bold" style={{ color: 'var(--text-primary)' }}>
                {metrics.waterGlasses}
              </span>
              <span className="ml-1 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                {translate(language, 'water.glassesUnit', { goal: settings.waterGoalGlasses })}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={translate(language, 'water.decrease')}
                disabled={metrics.waterGlasses <= 0}
                onClick={() => onAdjustWater(-1)}
                className="muraiko-btn-secondary flex h-7 w-7 items-center justify-center cursor-pointer disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label={translate(language, 'water.increase')}
                onClick={() => onAdjustWater(1)}
                className="muraiko-btn-primary flex h-7 w-7 items-center justify-center cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sleep Card */}
      <div className="muraiko-card flex flex-col justify-between p-3.5 min-h-[146px]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Moon className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
            <h3 className="text-[13px] font-semibold">{translate(language, 'sleep.title')}</h3>
          </div>
          <button
            type="button"
            onClick={() => onOpenSleep(metrics.logDate)}
            aria-label={translate(language, 'sleep.logSleep')}
            className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-white/5 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-2 flex items-baseline justify-between">
          <div className="tabular-nums">
            <span className="text-[26px] font-bold" style={{ color: 'var(--text-primary)' }}>
              {metrics.sleepHours !== null ? metrics.sleepHours : '—'}
            </span>
            {metrics.sleepHours !== null && (
              <span className="ml-0.5 text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
                h
              </span>
            )}
          </div>
          <span className="text-[10.5px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            {translate(language, 'sleep.goal', { goal: settings.sleepGoalHours })}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-1.5 items-end h-[54px]">
          {sleepHistory.map((day, idx) => {
            const isToday = idx === 6;
            const pct = day.hours !== null ? Math.max(8, Math.round((day.hours / maxSleepBar) * 100)) : 4;
            return (
              <button
                key={day.date}
                type="button"
                onClick={() => onOpenSleep(day.date)}
                title={`${day.date}: ${day.hours ?? 0}h`}
                className="flex flex-col items-center gap-1 h-full justify-end cursor-pointer group"
              >
                <div className="w-full h-[38px] flex items-end justify-center">
                  <div
                    className="w-[10px] rounded-t-[3px] transition-all"
                    style={{
                      height: `${pct}%`,
                      backgroundColor:
                        day.hours === null
                          ? 'rgba(255,240,224,0.08)'
                          : isToday
                            ? 'var(--accent-primary)'
                            : 'rgba(168, 158, 149, 0.45)',
                    }}
                  />
                </div>
                <span
                  className="text-[9.5px] font-semibold leading-none"
                  style={{ color: isToday ? 'var(--accent-primary)' : 'var(--text-tertiary)' }}
                >
                  {getLocalizedWeekdaySingle(day.date, language)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Move Card */}
      <div className="muraiko-card flex flex-col justify-between p-3.5 min-h-[146px]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Activity className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
            <h3 className="text-[13px] font-semibold">{translate(language, 'move.title')}</h3>
          </div>
          <button
            type="button"
            onClick={() => onLogMove(5)}
            aria-label="+5 min"
            className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-white/5 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="relative flex h-[68px] w-[68px] shrink-0 items-center justify-center">
            <svg width="68" height="68" viewBox="0 0 68 68" className="-rotate-90">
              <circle
                cx="34"
                cy="34"
                r={moveRadius}
                fill="none"
                stroke="rgba(255, 240, 224, 0.1)"
                strokeWidth="5"
              />
              <motion.circle
                cx="34"
                cy="34"
                r={moveRadius}
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={moveCirc}
                initial={false}
                animate={{ strokeDashoffset: moveDashOffset }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </svg>
            <div className="absolute flex flex-col items-center leading-none tabular-nums">
              <span className="text-[17px] font-bold" style={{ color: 'var(--text-primary)' }}>
                {metrics.moveMinutes}
              </span>
              <span className="text-[9px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {translate(language, 'move.minUnit')}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <button
              type="button"
              onClick={() => onLogMove(10)}
              className="muraiko-btn-primary px-3 py-1.5 text-[11.5px] cursor-pointer whitespace-nowrap"
            >
              {translate(language, 'move.addTen')}
            </button>
            <span className="text-[10.5px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
              {translate(language, 'move.goal', { goal: settings.moveGoalMinutes })}
            </span>
          </div>
        </div>
      </div>

      {/* Goals Card */}
      <div className="muraiko-card flex flex-col justify-between p-3.5 min-h-[146px]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
            <h3 className="text-[13px] font-semibold">{translate(language, 'goals.title')}</h3>
          </div>
          <button
            type="button"
            onClick={onAddGoal}
            aria-label={translate(language, 'goals.addGoal')}
            className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-white/5 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-2.5 flex-1 flex flex-col justify-center gap-2.5">
          {goals.length === 0 ? (
            <p className="text-[11.5px] text-center py-4" style={{ color: 'var(--text-tertiary)' }}>
              {translate(language, 'goals.empty')}
            </p>
          ) : (
            goals.slice(0, 3).map((goal) => (
              <div key={goal.id} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-[11.5px]">
                  <span className="font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                    {goal.title}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onBumpGoalProgress(goal.id, Math.min(100, goal.progressPercent + 5))
                    }
                    className="shrink-0 text-[10px] font-semibold tabular-nums cursor-pointer hover:underline"
                    style={{ color: 'var(--text-accent)' }}
                    title="+5%"
                  >
                    {goal.progressPercent}%
                  </button>
                </div>
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'rgba(255,240,224,0.08)' }}
                >
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                    initial={false}
                    animate={{ width: `${Math.max(0, Math.min(100, goal.progressPercent))}%` }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                  />
                </div>
                <div className="flex items-center justify-between text-[9.5px]" style={{ color: 'var(--text-tertiary)' }}>
                  <span>
                    {goal.linkedTotal > 0
                      ? translate(language, 'goals.linkedTasks', {
                          done: goal.linkedDone,
                          total: goal.linkedTotal,
                        })
                      : goal.category}
                  </span>
                  <span className="tabular-nums">
                    {translate(language, 'goals.percentOfGoal', { percent: goal.progressPercent })}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
