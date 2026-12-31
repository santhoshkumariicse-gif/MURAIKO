import { X } from 'lucide-react';
import type { LanguageMode, WeeklyBriefSummary } from '@shared/types';
import { formatLocalizedShortRange, translate } from '@/i18n/translations';

interface WeeklyBriefModalProps {
  brief: WeeklyBriefSummary;
  language: LanguageMode;
  onClose: () => void;
}

export function WeeklyBriefModal({ brief, language, onClose }: WeeklyBriefModalProps) {
  const hasAny =
    brief.totalCount > 0 ||
    brief.sleepNights > 0 ||
    brief.moveTargetDays > 0 ||
    brief.focusSessions > 0 ||
    brief.journalDays > 0;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={translate(language, 'insights.briefTitle')}
    >
      <div
        className="muraiko-card w-full max-w-lg p-5 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-bold">
              {translate(language, 'insights.briefTitle')}
            </h3>
            <p className="text-[11.5px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {translate(language, 'insights.briefSubtitle', {
                range: formatLocalizedShortRange(brief.weekStart, brief.weekEnd, language),
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={translate(language, 'modal.close')}
            className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-white/10 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!hasAny ? (
          <p className="text-[13px] py-6 text-center" style={{ color: 'var(--text-secondary)' }}>
            {translate(language, 'insights.briefNoData')}
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 tabular-nums">
            <BriefStat
              label={translate(language, 'insights.planCompletion')}
              value={brief.completionPercent !== null ? `${brief.completionPercent}%` : '—'}
              sub={
                brief.totalCount > 0
                  ? `${brief.doneCount} / ${brief.totalCount}`
                  : undefined
              }
            />
            <BriefStat
              label={translate(language, 'insights.briefTasks')}
              value={brief.tasksTotal > 0 ? `${brief.tasksDone} / ${brief.tasksTotal}` : '—'}
            />
            <BriefStat
              label={translate(language, 'insights.briefHabits')}
              value={
                brief.habitLogsTotal > 0
                  ? `${brief.habitLogsDone} / ${brief.habitLogsTotal}`
                  : '—'
              }
            />
            <BriefStat
              label={translate(language, 'insights.briefFocus')}
              value={
                brief.focusSessions > 0
                  ? translate(language, 'insights.briefFocusValue', {
                      minutes: brief.focusMinutes,
                      sessions: brief.focusSessions,
                    })
                  : translate(language, 'insights.briefFocusNone')
              }
            />
            <BriefStat
              label={translate(language, 'insights.briefSleep')}
              value={
                brief.avgSleepHours !== null
                  ? translate(language, 'insights.briefSleepValue', {
                      hours: brief.avgSleepHours.toFixed(2),
                      nights: brief.sleepNights,
                    })
                  : '—'
              }
            />
            <BriefStat
              label={translate(language, 'insights.briefMove')}
              value={
                brief.elapsedDays > 0
                  ? translate(language, 'insights.briefMoveValue', {
                      days: brief.moveTargetDays,
                      total: brief.elapsedDays,
                    })
                  : '—'
              }
            />
            <BriefStat
              label={translate(language, 'insights.briefJournal')}
              value={
                brief.elapsedDays > 0
                  ? translate(language, 'insights.briefJournalValue', {
                      days: brief.journalDays,
                      total: brief.elapsedDays,
                    })
                  : '—'
              }
            />
            {brief.topHabitTitle && (
              <BriefStat
                label={translate(language, 'insights.briefTopHabit')}
                value={brief.topHabitTitle}
                sub={`${brief.topHabitCount} / ${brief.elapsedDays}`}
              />
            )}
            {brief.topGoalTitle && brief.topGoalPercent !== null && (
              <BriefStat
                label={translate(language, 'insights.briefTopGoal')}
                value={`${brief.topGoalTitle} · ${brief.topGoalPercent}%`}
              />
            )}
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="muraiko-btn-secondary px-3.5 py-1.5 text-[12px] cursor-pointer"
          >
            {translate(language, 'modal.close')}
          </button>
        </div>
      </div>
    </div>
  );
}

function BriefStat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="muraiko-surface-elevated rounded-lg px-3 py-2.5">
      <div className="text-[10.5px]" style={{ color: 'var(--text-secondary)' }}>
        {label}
      </div>
      <div className="mt-0.5 text-[13.5px] font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
        {value}
      </div>
      {sub && (
        <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
          {sub}
        </div>
      )}
    </div>
  );
}
