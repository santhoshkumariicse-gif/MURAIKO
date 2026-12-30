import { Check, Flame, Plus, Trash2 } from 'lucide-react';
import type { HabitRecord, LanguageMode } from '@shared/types';
import { getRollingSevenDays } from '@shared/dates';
import { getLocalizedWeekdaySingle, translate } from '@/i18n/translations';

interface HabitsCardProps {
  date: string;
  habits: HabitRecord[];
  doneToday: number;
  language: LanguageMode;
  onToggleHabit: (habitId: string, logDate: string) => void;
  onAddHabit: () => void;
  onDeleteHabit: (id: string) => void;
}

export function HabitsCard({
  date,
  habits,
  doneToday,
  language,
  onToggleHabit,
  onAddHabit,
  onDeleteHabit,
}: HabitsCardProps) {
  const rollingDays = getRollingSevenDays(date);

  return (
    <section className="muraiko-card flex flex-col p-3.5 min-h-[214px]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Flame className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
          <h2 className="text-[13.5px] font-semibold truncate">
            {translate(language, 'habits.title')}
          </h2>
        </div>

        <button
          type="button"
          onClick={onAddHabit}
          aria-label={translate(language, 'habits.addHabit')}
          className="flex h-6 w-6 items-center justify-center rounded-md transition-colors hover:bg-white/5 cursor-pointer"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-[11.5px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
          {translate(language, 'habits.todayCount', { done: doneToday, total: habits.length })}
        </span>

        <div className="grid grid-cols-7 gap-1.5 w-[168px] text-center">
          {rollingDays.map((d, idx) => {
            const isToday = idx === 6;
            return (
              <span
                key={d}
                className="text-[10.5px] font-semibold"
                style={{
                  color: isToday ? 'var(--accent-primary)' : 'var(--text-tertiary)',
                }}
              >
                {getLocalizedWeekdaySingle(d, language)}
              </span>
            );
          })}
        </div>
      </div>

      <div className="mt-3 flex-1 flex flex-col gap-2">
        {habits.length === 0 ? (
          <div className="flex flex-1 items-center justify-center py-6 text-center">
            <p className="text-[12px] max-w-[230px]" style={{ color: 'var(--text-tertiary)' }}>
              {translate(language, 'habits.empty')}
            </p>
          </div>
        ) : (
          habits.map((habit) => (
            <div
              key={habit.id}
              className="group flex items-center justify-between gap-2 rounded-lg py-0.5"
            >
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <span className="text-[12.5px] truncate" style={{ color: 'var(--text-primary)' }}>
                  {habit.title}
                </span>
                {habit.linkedMetric && (
                  <span
                    className="hidden sm:inline shrink-0 rounded px-1 py-0.5 text-[9px] font-semibold"
                    style={{
                      backgroundColor: 'var(--accent-primary-soft)',
                      color: 'var(--accent-primary)',
                    }}
                    title={translate(language, 'habits.autoLinked')}
                  >
                    {language === 'ta' ? 'தானி' : 'Auto'}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onDeleteHabit(habit.id)}
                  aria-label={translate(language, 'habits.deleteHabit')}
                  className="hidden group-hover:flex h-5 w-5 shrink-0 items-center justify-center rounded hover:bg-white/5 cursor-pointer"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1.5 w-[168px] shrink-0">
                {habit.days.map((day, idx) => {
                  const isToday = idx === 6;
                  return (
                    <button
                      key={day.date}
                      type="button"
                      role="checkbox"
                      aria-checked={day.completed}
                      aria-label={`${habit.title} ${day.date}`}
                      onClick={() => onToggleHabit(habit.id, day.date)}
                      className="flex h-[19px] w-[19px] items-center justify-center rounded-[5px] transition-all cursor-pointer"
                      style={{
                        backgroundColor: day.completed
                          ? 'var(--accent-primary)'
                          : 'var(--bg-card-elevated)',
                        border: day.completed
                          ? '1px solid var(--accent-primary)'
                          : isToday
                            ? '1px solid rgba(240, 118, 56, 0.55)'
                            : '1px solid var(--border-subtle)',
                      }}
                    >
                      {day.completed && (
                        <Check className="h-3 w-3 text-[#110C09]" strokeWidth={3} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
