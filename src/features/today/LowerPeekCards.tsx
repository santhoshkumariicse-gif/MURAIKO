import { BarChart3, BookOpen, Plus, Wallet } from 'lucide-react';
import type { LanguageMode, TodaySummaryPeek } from '@shared/types';
import {
  formatLocalizedShortRange,
  getLocalizedWeekdaySingle,
  translate,
} from '@/i18n/translations';

interface LowerPeekCardsProps {
  peek: TodaySummaryPeek;
  currency: string;
  language: LanguageMode;
  onOpenJournal: () => void;
  onOpenTransaction: () => void;
  onOpenInsights: () => void;
}

function formatMoney(cents: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(cents / 100);
  } catch {
    return `${currency} ${(cents / 100).toFixed(2)}`;
  }
}

export function LowerPeekCards({
  peek,
  currency,
  language,
  onOpenJournal,
  onOpenTransaction,
  onOpenInsights,
}: LowerPeekCardsProps) {
  const balancePositive = peek.monthlyBalanceCents >= 0;

  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-3 pb-4">
      {/* Plan completion · 7 days */}
      <div
        role="button"
        tabIndex={0}
        onClick={onOpenInsights}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onOpenInsights();
        }}
        className="muraiko-card p-4 cursor-pointer transition-colors hover:border-[var(--border-strong)]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <BarChart3 className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
            <h3 className="text-[12.5px] font-semibold">
              {translate(language, 'peek.plan7Title')}
            </h3>
          </div>
        </div>
        <p className="mt-1 text-[11px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
          {translate(language, 'peek.plan7Sub', {
            range: formatLocalizedShortRange(peek.weekStart, peek.weekEnd, language),
            done: peek.weekDone,
            total: peek.weekTotal,
          })}
        </p>

        <div className="mt-3 grid grid-cols-7 gap-1.5 items-end h-12">
          {peek.days.map((d, i) => {
            const isToday = i === 6;
            const heightPct = d.total > 0 ? Math.max(10, d.percent) : 6;
            return (
              <div key={d.date} className="flex flex-col items-center gap-1 h-full justify-end">
                <div className="w-full h-8 flex items-end justify-center">
                  <div
                    className="w-3 rounded-t-[3px]"
                    style={{
                      height: `${heightPct}%`,
                      backgroundColor:
                        d.total === 0
                          ? 'rgba(255,240,224,0.08)'
                          : isToday
                            ? 'var(--accent-primary)'
                            : 'rgba(240, 118, 56, 0.45)',
                    }}
                  />
                </div>
                <span
                  className="text-[9.5px] font-medium"
                  style={{ color: isToday ? 'var(--accent-primary)' : 'var(--text-tertiary)' }}
                >
                  {getLocalizedWeekdaySingle(d.date, language)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Journal */}
      <div className="muraiko-card p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
              <h3 className="text-[12.5px] font-semibold">
                {translate(language, 'peek.journalTitle')}
              </h3>
            </div>
            <button
              type="button"
              onClick={onOpenJournal}
              aria-label={translate(language, 'peek.journalAdd')}
              className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-white/5 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="mt-2 text-[11.5px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            {peek.journalEntriesToday === 0
              ? translate(language, 'peek.journalEmpty')
              : translate(
                  language,
                  peek.journalEntriesToday === 1 ? 'peek.journalCount' : 'peek.journalCountPlural',
                  { count: peek.journalEntriesToday },
                )}
          </p>

          {peek.latestJournalTitle && (
            <p
              className="mt-1.5 truncate text-[12px] font-medium"
              style={{ color: 'var(--text-primary)' }}
            >
              “{peek.latestJournalTitle}”
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenJournal}
          className="mt-3 self-start text-[11.5px] font-semibold cursor-pointer hover:underline"
          style={{ color: 'var(--accent-primary)' }}
        >
          + {translate(language, 'peek.journalAdd')}
        </button>
      </div>

      {/* Monthly balance */}
      <div className="muraiko-card p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Wallet className="h-3.5 w-3.5" style={{ color: 'var(--accent-primary)' }} />
              <h3 className="text-[12.5px] font-semibold">
                {translate(language, 'peek.balanceTitle')}
              </h3>
            </div>
            <button
              type="button"
              onClick={onOpenTransaction}
              aria-label={translate(language, 'peek.addTransaction')}
              className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-white/5 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div
            className="mt-2 text-[22px] font-bold tabular-nums"
            style={{
              color:
                peek.monthlyBalanceCents === 0
                  ? 'var(--text-primary)'
                  : balancePositive
                    ? 'var(--accent-success)'
                    : 'var(--accent-danger)',
            }}
          >
            {formatMoney(peek.monthlyBalanceCents, currency)}
          </div>
          <p className="mt-0.5 text-[10.5px]" style={{ color: 'var(--text-secondary)' }}>
            {translate(language, 'peek.balanceSub')}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenTransaction}
          className="mt-3 self-start text-[11.5px] font-semibold cursor-pointer hover:underline"
          style={{ color: 'var(--accent-primary)' }}
        >
          + {translate(language, 'peek.addTransaction')}
        </button>
      </div>
    </section>
  );
}
