import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import type { InsightsSnapshot, LanguageMode, WeeklyBriefSummary } from '@shared/types';
import { formatLocalizedShortRange, translate } from '@/i18n/translations';
import { PlanCompletionCard } from './PlanCompletionCard';
import { LifeAreasRadarCard } from './LifeAreasRadarCard';
import { CompletionTrendCard } from './CompletionTrendCard';
import { WeekInReviewCard } from './WeekInReviewCard';
import { WeeklyBriefModal } from './WeeklyBriefModal';

interface InsightsDashboardProps {
  snapshot: InsightsSnapshot;
  language: LanguageMode;
  onShiftWeek: (deltaWeeks: number) => void;
  onResetCurrentWeek: () => void;
}

export function InsightsDashboard({
  snapshot,
  language,
  onShiftWeek,
  onResetCurrentWeek,
}: InsightsDashboardProps) {
  const [briefTarget, setBriefTarget] = useState<WeeklyBriefSummary | null>(null);

  const weekRange = formatLocalizedShortRange(snapshot.weekStart, snapshot.weekEnd, language);
  const lastFullRange = formatLocalizedShortRange(
    snapshot.lastFullWeek.weekStart,
    snapshot.lastFullWeek.weekEnd,
    language,
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="mx-auto max-w-[1360px] w-full p-3.5 md:p-5 space-y-3.5"
    >
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[22px] font-bold tracking-tight">
            {translate(language, 'insights.title')}
          </h1>
          <p className="text-[12px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {translate(language, 'insights.subtitleWeek', { range: weekRange })}
            {snapshot.futureDaysExcluded
              ? ` · ${translate(language, 'insights.futureExcluded')}`
              : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className="flex items-center rounded-lg"
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <button
              type="button"
              onClick={() => onShiftWeek(-1)}
              aria-label={translate(language, 'insights.prevWeek')}
              className="flex h-8 w-8 items-center justify-center rounded-l-lg hover:bg-white/5 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onShiftWeek(1)}
              aria-label={translate(language, 'insights.nextWeek')}
              className="flex h-8 w-8 items-center justify-center rounded-r-lg hover:bg-white/5 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onResetCurrentWeek}
            className="rounded-lg px-3 py-1.5 text-[12px] font-medium cursor-pointer transition-colors"
            style={{
              backgroundColor: snapshot.isCurrentWeek
                ? 'var(--bg-card-elevated)'
                : 'transparent',
              border: '1px solid var(--border-subtle)',
              color: snapshot.isCurrentWeek ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            {translate(language, 'insights.thisWeek')}
          </button>

          <button
            type="button"
            onClick={() => setBriefTarget(snapshot.weeklyBrief)}
            className="muraiko-btn-primary flex items-center gap-1.5 px-3 py-1.5 text-[12px] cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{translate(language, 'insights.weeklyBrief')}</span>
          </button>
        </div>
      </div>

      {/* Last full week summary callout banner */}
      <button
        type="button"
        onClick={() => setBriefTarget(snapshot.lastFullWeekBrief)}
        className="muraiko-card w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          />
          <div className="text-[12px] truncate">
            <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              {translate(language, 'insights.lastFullWeek', { range: lastFullRange })}
            </span>
            <span className="ml-2" style={{ color: 'var(--text-secondary)' }}>
              {snapshot.lastFullWeek.percent !== null
                ? translate(language, 'insights.lastFullWeekPct', {
                    percent: snapshot.lastFullWeek.percent,
                  })
                : translate(language, 'insights.lastFullWeekEmpty')}
            </span>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0" style={{ color: 'var(--text-tertiary)' }} />
      </button>

      {/* Honest empty state banner for blank personal workspace */}
      {!snapshot.hasAnyData && (
        <div
          className="rounded-xl px-4 py-3 text-[12.5px]"
          style={{
            backgroundColor: 'var(--accent-primary-soft)',
            border: '1px solid var(--border-accent)',
            color: 'var(--text-primary)',
          }}
        >
          <span className="font-semibold">{translate(language, 'insights.emptyStateTitle')}: </span>
          <span style={{ color: 'var(--text-secondary)' }}>
            {translate(language, 'insights.emptyStateBody')}
          </span>
        </div>
      )}

      {/* Row 1: Plan completion (wider) + Life areas radar */}
      <div className="grid grid-cols-1 xl:grid-cols-[1.55fr_1fr] gap-3.5">
        <PlanCompletionCard planCompletion={snapshot.planCompletion} language={language} />
        <LifeAreasRadarCard lifeAreas={snapshot.lifeAreas} language={language} />
      </div>

      {/* Row 2: Completion trend + Week in review */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_1.45fr] gap-3.5 pb-4">
        <CompletionTrendCard trend={snapshot.trend} language={language} />
        <WeekInReviewCard highlights={snapshot.highlights} language={language} />
      </div>

      {briefTarget && (
        <WeeklyBriefModal
          brief={briefTarget}
          language={language}
          onClose={() => setBriefTarget(null)}
        />
      )}
    </motion.div>
  );
}
