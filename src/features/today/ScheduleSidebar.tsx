import { ChevronLeft, ChevronRight, Clock, Plus, Trash2 } from 'lucide-react';
import type { EventCategory, FreeTimeSlot, LanguageMode, ScheduleEvent } from '@shared/types';
import { addDays } from '@shared/dates';
import { formatDuration, formatTime12h } from '@shared/domain/freeTime';
import {
  formatLocalizedMonthDay,
  getCategoryLabel,
  getLocalizedWeekdayShort,
  translate,
} from '@/i18n/translations';

const CATEGORY_COLOR: Record<EventCategory, string> = {
  Health: '#F07638',
  Work: '#F5B041',
  Social: '#A89E95',
  Learning: '#60A5FA',
  Personal: '#4ADE80',
};

interface ScheduleSidebarProps {
  selectedDate: string;
  weekDates: string[];
  eventDatesInWeek: string[];
  events: ScheduleEvent[];
  freeTimeSlots: FreeTimeSlot[];
  nextEventId?: string;
  language: LanguageMode;
  onSelectDate: (date: string) => void;
  onAddEvent: () => void;
  onDeleteEvent: (id: string) => void;
  onFindFreeTime: () => void;
  onOpenDay: () => void;
}

export function ScheduleSidebar({
  selectedDate,
  weekDates,
  eventDatesInWeek,
  events,
  freeTimeSlots,
  nextEventId,
  language,
  onSelectDate,
  onAddEvent,
  onDeleteEvent,
  onFindFreeTime,
  onOpenDay,
}: ScheduleSidebarProps) {
  const eventDateSet = new Set(eventDatesInWeek);
  const firstGap = freeTimeSlots[0];

  return (
    <aside
      className="muraiko-card flex flex-col w-full lg:w-[296px] xl:w-[314px] shrink-0 overflow-hidden lg:sticky lg:top-3 lg:h-[calc(100vh-80px)]"
      aria-label={translate(language, 'schedule.title')}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <h2 className="text-[14px] font-semibold">{translate(language, 'schedule.title')}</h2>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onSelectDate(addDays(selectedDate, -7))}
            aria-label={translate(language, 'schedule.prevWeek')}
            className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-white/5 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(addDays(selectedDate, 7))}
            aria-label={translate(language, 'schedule.nextWeek')}
            className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-white/5 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onAddEvent}
            aria-label={translate(language, 'schedule.addEvent')}
            className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-white/5 cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Date label */}
      <div className="px-4 pb-2">
        <p className="text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
          {formatLocalizedMonthDay(selectedDate, language)}
        </p>
      </div>

      {/* 7-day strip */}
      <div
        className="grid grid-cols-7 gap-1 px-3 pb-3 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {weekDates.map((d) => {
          const isSelected = d === selectedDate;
          const dayNum = Number(d.slice(8, 10));
          const hasEvent = eventDateSet.has(d);
          return (
            <button
              key={d}
              type="button"
              onClick={() => onSelectDate(d)}
              className="flex flex-col items-center gap-0.5 rounded-lg py-1.5 transition-colors cursor-pointer"
              style={{
                backgroundColor: isSelected ? 'var(--accent-primary)' : 'transparent',
                color: isSelected ? '#110C09' : 'var(--text-primary)',
              }}
            >
              <span
                className="text-[10px] font-medium"
                style={{
                  color: isSelected ? 'rgba(17,12,9,0.8)' : 'var(--text-tertiary)',
                }}
              >
                {getLocalizedWeekdayShort(d, language)}
              </span>
              <span className="text-[12.5px] font-bold tabular-nums">{dayNum}</span>
              <span
                className="h-1 w-1 rounded-full"
                style={{
                  backgroundColor: hasEvent
                    ? isSelected
                      ? '#110C09'
                      : 'var(--accent-primary)'
                    : 'transparent',
                }}
              />
            </button>
          );
        })}
      </div>

      {/* Chronological event list */}
      <div className="flex-1 overflow-y-auto muraiko-scroll px-3 py-3 space-y-2">
        {events.length === 0 ? (
          <p className="py-6 text-center text-[12px]" style={{ color: 'var(--text-tertiary)' }}>
            {translate(language, 'schedule.noEvents')}
          </p>
        ) : (
          events.map((evt) => {
            const isNext = evt.id === nextEventId;
            const accent = CATEGORY_COLOR[evt.category];
            return (
              <div
                key={evt.id}
                className="group flex items-start gap-2.5"
              >
                <span
                  className="w-[56px] shrink-0 pt-2 text-[10.5px] font-medium tabular-nums"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  {formatTime12h(evt.startTime)}
                </span>

                <div
                  className="relative flex flex-1 items-start justify-between gap-2 rounded-lg px-2.5 py-2 min-w-0"
                  style={{
                    backgroundColor: isNext ? 'var(--accent-primary-soft)' : 'var(--bg-card-elevated)',
                    border: isNext
                      ? '1px solid var(--border-accent)'
                      : '1px solid var(--border-subtle)',
                    borderLeft: `3px solid ${accent}`,
                  }}
                >
                  <div className="min-w-0">
                    <div
                      className="text-[12px] font-semibold truncate"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {evt.title}
                    </div>
                    <div className="text-[10.5px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {formatDuration(evt.durationMin)} · {getCategoryLabel(language, evt.category)}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {isNext && (
                      <span
                        className="rounded px-1.5 py-0.5 text-[9.5px] font-bold"
                        style={{
                          backgroundColor: 'var(--accent-primary)',
                          color: '#110C09',
                        }}
                      >
                        {translate(language, 'schedule.next')}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteEvent(evt.id)}
                      aria-label={translate(language, 'schedule.deleteEvent')}
                      className="hidden group-hover:flex h-5 w-5 items-center justify-center rounded hover:bg-white/10 cursor-pointer"
                      style={{ color: 'var(--text-tertiary)' }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Free-time slot indicator */}
      <div
        className="mx-3 mb-2 flex items-center gap-2 rounded-lg px-2.5 py-2 text-[11px]"
        style={{
          backgroundColor: 'var(--bg-card-elevated)',
          border: '1px solid var(--border-subtle)',
          color: 'var(--text-secondary)',
        }}
      >
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: firstGap ? 'var(--accent-success)' : 'var(--text-tertiary)' }}
        />
        <span className="truncate tabular-nums">
          {firstGap
            ? translate(language, 'schedule.freeTime', {
                start: formatTime12h(firstGap.startTime),
                end: formatTime12h(firstGap.endTime),
              })
            : translate(language, 'schedule.noFreeTime')}
        </span>
      </div>

      {/* Footer actions */}
      <div
        className="flex items-center justify-between border-t px-3 py-2.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <button
          type="button"
          onClick={onFindFreeTime}
          className="flex items-center gap-1 text-[11.5px] font-medium cursor-pointer transition-opacity hover:opacity-80"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Clock className="h-3.5 w-3.5" />
          <span>{translate(language, 'schedule.findFreeTime')}</span>
        </button>

        <button
          type="button"
          onClick={onOpenDay}
          className="text-[11.5px] font-semibold cursor-pointer transition-opacity hover:opacity-80"
          style={{ color: 'var(--accent-primary)' }}
        >
          {translate(language, 'schedule.openDay')}
        </button>
      </div>
    </aside>
  );
}
