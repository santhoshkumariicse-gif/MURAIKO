import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  CalendarSnapshot,
  CalendarViewMode,
  EventCategory,
  LanguageMode,
  ScheduleEvent,
  TaskRecord,
} from '@shared/types';
import { formatLocalDate, parseLocalDate } from '@shared/dates';
import { DEMO_ANCHOR_DATE } from '@shared/db/seedDemo';
import { formatDuration, formatTime12h } from '@shared/domain/freeTime';
import {
  formatLocalizedFullDate,
  formatLocalizedShortRange,
  getCategoryLabel,
  getLocalizedWeekdayShort,
  translate,
} from '@/i18n/translations';
import { useAppStore } from '@/stores/appStore';
import { EventFormModal } from './EventFormModal';
import { ScheduleTaskModal } from '@/features/tasks/ScheduleTaskModal';

const CATEGORY_COLOR: Record<EventCategory, string> = {
  Health: '#F07638',
  Work: '#F5B041',
  Social: '#A89E95',
  Learning: '#60A5FA',
  Personal: '#4ADE80',
};

interface CalendarPageProps {
  snapshot: CalendarSnapshot;
  language: LanguageMode;
}

export function CalendarPage({ snapshot, language }: CalendarPageProps) {
  const {
    workspace,
    calendarSearch,
    loadCalendar,
    shiftCalendar,
    openCalendarDay,
    createEvent,
    updateEvent,
    deleteEvent,
    scheduleTask,
  } = useAppStore();

  const [eventModal, setEventModal] = useState<
    | null
    | { mode: 'create'; date: string; startTime?: string; durationMin?: number }
    | { mode: 'edit'; event: ScheduleEvent }
  >(null);
  const [taskToSchedule, setTaskToSchedule] = useState<TaskRecord | null>(null);

  const conflictSet = new Set(snapshot.conflictEventIds);
  const todayIso = workspace === 'demo' ? DEMO_ANCHOR_DATE : formatLocalDate(new Date());
  const anchorMonth = snapshot.anchorDate.slice(0, 7);

  const rangeHeading = (() => {
    const locale = language === 'ta' ? 'ta-IN' : 'en-US';
    if (snapshot.view === 'day') {
      return formatLocalizedFullDate(snapshot.anchorDate, language);
    }
    if (snapshot.view === 'week') {
      return formatLocalizedShortRange(snapshot.rangeStart, snapshot.rangeEnd, language);
    }
    return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
      parseLocalDate(snapshot.anchorDate),
    );
  })();

  const eventsByDate = new Map<string, ScheduleEvent[]>();
  for (const evt of snapshot.events) {
    const bucket = eventsByDate.get(evt.eventDate) ?? [];
    bucket.push(evt);
    eventsByDate.set(evt.eventDate, bucket);
  }

  const tasksByDate = new Map<string, TaskRecord[]>();
  for (const t of snapshot.tasks) {
    const key = t.scheduledDate ?? t.dueDate;
    if (!key) continue;
    const bucket = tasksByDate.get(key) ?? [];
    bucket.push(t);
    tasksByDate.set(key, bucket);
  }

  const weekdayHeaders = snapshot.gridDates.slice(0, 7);

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="mx-auto max-w-[1440px] w-full p-3.5 md:p-5 space-y-4"
    >
      {/* Header row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">
            {translate(language, 'nav.calendar')}
          </h1>
          <p className="text-[12px] mt-0.5 tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            {rangeHeading}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative w-full sm:w-[200px]">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5"
              style={{ color: 'var(--text-tertiary)' }}
            />
            <input
              type="text"
              className="muraiko-input pl-8 py-1.5 text-[12px]"
              placeholder={translate(language, 'calendarPage.searchPlaceholder')}
              value={calendarSearch}
              onChange={(e) => void loadCalendar({ search: e.target.value })}
            />
          </div>

          {/* Stepper */}
          <div
            className="flex items-center rounded-lg"
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <button
              type="button"
              aria-label="Previous"
              onClick={() => void shiftCalendar(-1)}
              className="flex h-8 w-8 items-center justify-center rounded-l-lg hover:bg-white/5 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => void loadCalendar({ anchorDate: todayIso })}
              className="px-2.5 h-8 text-[11.5px] font-medium hover:bg-white/5 cursor-pointer border-x"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
            >
              {translate(language, 'calendarPage.today')}
            </button>
            <button
              type="button"
              aria-label="Next"
              onClick={() => void shiftCalendar(1)}
              className="flex h-8 w-8 items-center justify-center rounded-r-lg hover:bg-white/5 cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Day / Week / Month toggle */}
          <div
            className="flex items-center rounded-lg p-0.5"
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {(['day', 'week', 'month'] as CalendarViewMode[]).map((v) => {
              const active = snapshot.view === v;
              return (
                <button
                  key={v}
                  type="button"
                  onClick={() => void loadCalendar({ view: v })}
                  className="rounded-md px-2.5 py-1 text-[11.5px] font-medium cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--bg-card-elevated)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {translate(language, `calendarPage.${v}`)}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setEventModal({ mode: 'create', date: snapshot.anchorDate })}
            className="muraiko-btn-primary flex items-center gap-1.5 px-3 py-1.5 text-[12px] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
            <span>{translate(language, 'calendarPage.newEvent')}</span>
          </button>
        </div>
      </div>

      {/* Conflict alert summary when any conflict exists in view */}
      {conflictSet.size > 0 && (
        <div
          className="flex items-center gap-2 rounded-lg px-3.5 py-2 text-[12px]"
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            color: 'var(--text-danger)',
          }}
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span className="tabular-nums">
            {translate(language, 'calendarPage.conflictBadge')}: {conflictSet.size}
          </span>
        </div>
      )}

      {/* DAY VIEW */}
      {snapshot.view === 'day' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4">
          <section className="muraiko-card p-4 space-y-2.5">
            {(eventsByDate.get(snapshot.anchorDate) ?? []).length === 0 ? (
              <p className="py-10 text-center text-[13px]" style={{ color: 'var(--text-tertiary)' }}>
                {translate(language, 'calendarPage.noEventsRange')}
              </p>
            ) : (
              (eventsByDate.get(snapshot.anchorDate) ?? []).map((evt) => {
                const hasConflict = conflictSet.has(evt.id);
                return (
                  <div
                    key={evt.id}
                    className="flex items-start gap-3"
                  >
                    <span
                      className="w-[64px] shrink-0 pt-2.5 text-[11px] font-medium tabular-nums"
                      style={{ color: 'var(--text-tertiary)' }}
                    >
                      {formatTime12h(evt.startTime)}
                    </span>
                    <div
                      className="flex flex-1 items-start justify-between gap-2 rounded-lg px-3 py-2.5 min-w-0"
                      style={{
                        backgroundColor: hasConflict
                          ? 'rgba(239,68,68,0.08)'
                          : 'var(--bg-card-elevated)',
                        border: hasConflict
                          ? '1px solid rgba(239,68,68,0.4)'
                          : '1px solid var(--border-subtle)',
                        borderLeft: `3px solid ${hasConflict ? '#EF4444' : CATEGORY_COLOR[evt.category]}`,
                      }}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[13px] font-semibold truncate">{evt.title}</span>
                          {hasConflict && (
                            <span
                              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9.5px] font-bold"
                              style={{ backgroundColor: 'rgba(239,68,68,0.2)', color: 'var(--text-danger)' }}
                            >
                              <AlertTriangle className="h-3 w-3" />
                              {translate(language, 'calendarPage.conflictBadge')}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                          {formatDuration(evt.durationMin)} · {getCategoryLabel(language, evt.category)}
                          {evt.taskId ? ` · ${translate(language, 'calendarPage.linkedTask')}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          aria-label={translate(language, 'calendarPage.editEvent')}
                          onClick={() => setEventModal({ mode: 'edit', event: evt })}
                          className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-white/10 cursor-pointer"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={translate(language, 'schedule.deleteEvent')}
                          onClick={() => void deleteEvent(evt.id)}
                          className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-white/10 cursor-pointer"
                          style={{ color: 'var(--text-tertiary)' }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </section>

          <aside className="space-y-3.5">
            {/* Free time slots */}
            <div className="muraiko-card p-4 space-y-2.5">
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" style={{ color: 'var(--accent-success)' }} />
                <h2 className="text-[13px] font-semibold">
                  {translate(language, 'calendarPage.freeSlots')}
                </h2>
              </div>
              {snapshot.freeTimeSlots.length === 0 ? (
                <p className="text-[11.5px]" style={{ color: 'var(--text-tertiary)' }}>
                  {translate(language, 'schedule.noFreeTime')}
                </p>
              ) : (
                snapshot.freeTimeSlots.map((slot) => (
                  <div
                    key={`${slot.startTime}-${slot.endTime}`}
                    className="muraiko-surface-elevated flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[11.5px]"
                  >
                    <div className="tabular-nums min-w-0">
                      <div className="font-medium truncate">
                        {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
                      </div>
                      <div className="text-[10px]" style={{ color: 'var(--accent-success)' }}>
                        {formatDuration(slot.durationMin)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEventModal({
                          mode: 'create',
                          date: snapshot.anchorDate,
                          startTime: slot.startTime,
                          durationMin: Math.min(60, slot.durationMin),
                        })
                      }
                      className="muraiko-btn-secondary px-2 py-1 text-[10.5px] shrink-0 cursor-pointer"
                    >
                      {translate(language, 'calendarPage.bookSlot')}
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Tasks to schedule */}
            <div className="muraiko-card p-4 space-y-2.5">
              <div className="flex items-center gap-1.5">
                <CalendarPlus className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
                <h2 className="text-[13px] font-semibold">
                  {translate(language, 'calendarPage.tasksToSchedule')}
                </h2>
              </div>
              {snapshot.unscheduledTasks.length === 0 ? (
                <p className="text-[11.5px]" style={{ color: 'var(--text-tertiary)' }}>
                  {translate(language, 'calendarPage.noUnscheduled')}
                </p>
              ) : (
                snapshot.unscheduledTasks.slice(0, 6).map((t) => (
                  <div
                    key={t.id}
                    className="muraiko-surface-elevated flex items-center justify-between gap-2 rounded-lg px-2.5 py-2"
                  >
                    <span className="text-[12px] truncate">{t.title}</span>
                    <button
                      type="button"
                      onClick={() => setTaskToSchedule(t)}
                      className="muraiko-btn-primary px-2 py-1 text-[10.5px] shrink-0 cursor-pointer"
                    >
                      {translate(language, 'tasksPage.schedule')}
                    </button>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      )}

      {/* WEEK VIEW */}
      {snapshot.view === 'week' && (
        <div className="muraiko-card overflow-x-auto muraiko-scroll p-3">
          <div className="grid grid-cols-7 gap-2 min-w-[780px]">
            {snapshot.gridDates.map((d) => {
              const dayEvents = eventsByDate.get(d) ?? [];
              const dayTasks = tasksByDate.get(d) ?? [];
              const isToday = d === todayIso;
              const isAnchor = d === snapshot.anchorDate;

              return (
                <div
                  key={d}
                  className="rounded-lg p-2 min-h-[260px] flex flex-col gap-1.5"
                  style={{
                    backgroundColor: isAnchor ? 'rgba(240,118,56,0.06)' : 'var(--bg-card-elevated)',
                    border: isToday
                      ? '1px solid var(--border-accent)'
                      : '1px solid var(--border-subtle)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => openCalendarDay(d)}
                    className="flex items-center justify-between px-1 pb-1.5 border-b cursor-pointer"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <span
                      className="text-[11px] font-medium"
                      style={{ color: isToday ? 'var(--accent-primary)' : 'var(--text-secondary)' }}
                    >
                      {getLocalizedWeekdayShort(d, language)}
                    </span>
                    <span
                      className="text-[12px] font-bold tabular-nums rounded-full px-1.5"
                      style={{
                        backgroundColor: isToday ? 'var(--accent-primary)' : 'transparent',
                        color: isToday ? '#110C09' : 'var(--text-primary)',
                      }}
                    >
                      {Number(d.slice(8, 10))}
                    </span>
                  </button>

                  {dayEvents.map((evt) => {
                    const hasConflict = conflictSet.has(evt.id);
                    return (
                      <button
                        key={evt.id}
                        type="button"
                        onClick={() => setEventModal({ mode: 'edit', event: evt })}
                        className="w-full text-left rounded-md px-2 py-1.5 cursor-pointer hover:opacity-90"
                        style={{
                          backgroundColor: hasConflict ? 'rgba(239,68,68,0.16)' : 'var(--bg-card)',
                          borderLeft: `3px solid ${hasConflict ? '#EF4444' : CATEGORY_COLOR[evt.category]}`,
                        }}
                      >
                        <div className="text-[10px] tabular-nums" style={{ color: 'var(--text-tertiary)' }}>
                          {formatTime12h(evt.startTime)}
                        </div>
                        <div className="text-[11px] font-semibold truncate">{evt.title}</div>
                      </button>
                    );
                  })}

                  {dayTasks.filter((t) => !t.completed).slice(0, 3).map((t) => (
                    <div
                      key={t.id}
                      className="text-[10.5px] px-1.5 py-0.5 rounded truncate"
                      style={{
                        backgroundColor: 'rgba(255,240,224,0.04)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      ○ {t.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MONTH VIEW */}
      {snapshot.view === 'month' && (
        <div className="muraiko-card overflow-x-auto muraiko-scroll p-3">
          <div className="min-w-[680px]">
            <div className="grid grid-cols-7 gap-1.5 pb-2">
              {weekdayHeaders.map((wd) => (
                <div
                  key={wd}
                  className="text-center text-[11px] font-semibold"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  {getLocalizedWeekdayShort(wd, language)}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {snapshot.gridDates.map((d) => {
                const inMonth = d.slice(0, 7) === anchorMonth;
                const isToday = d === todayIso;
                const dayEvents = eventsByDate.get(d) ?? [];
                const dayOpenTasks = (tasksByDate.get(d) ?? []).filter((t) => !t.completed);
                const hasConflict = dayEvents.some((e) => conflictSet.has(e.id));

                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => openCalendarDay(d)}
                    className="rounded-lg p-1.5 min-h-[82px] text-left flex flex-col gap-1 transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                    style={{
                      backgroundColor: inMonth ? 'var(--bg-card-elevated)' : 'transparent',
                      border: isToday
                        ? '1px solid var(--accent-primary)'
                        : '1px solid var(--border-subtle)',
                      opacity: inMonth ? 1 : 0.45,
                    }}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className="text-[11px] font-semibold tabular-nums rounded-full px-1.5 leading-5"
                        style={{
                          backgroundColor: isToday ? 'var(--accent-primary)' : 'transparent',
                          color: isToday ? '#110C09' : 'var(--text-primary)',
                        }}
                      >
                        {Number(d.slice(8, 10))}
                      </span>
                      {hasConflict && (
                        <AlertTriangle className="h-3 w-3" style={{ color: 'var(--accent-danger)' }} />
                      )}
                    </div>

                    {dayEvents.slice(0, 2).map((evt) => (
                      <div
                        key={evt.id}
                        className="rounded px-1 py-0.5 text-[9.5px] font-medium truncate"
                        style={{
                          backgroundColor: 'var(--accent-primary-soft)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {evt.title}
                      </div>
                    ))}

                    {dayEvents.length > 2 && (
                      <div className="text-[9.5px]" style={{ color: 'var(--text-tertiary)' }}>
                        {translate(language, 'calendarPage.moreItems', {
                          count: dayEvents.length - 2,
                        })}
                      </div>
                    )}

                    {dayEvents.length === 0 && dayOpenTasks.length > 0 && (
                      <div className="text-[9.5px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                        {dayOpenTasks.length} ○
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {eventModal?.mode === 'create' && (
        <EventFormModal
          mode="create"
          defaultDate={eventModal.date}
          defaultStartTime={eventModal.startTime}
          defaultDurationMin={eventModal.durationMin}
          existingEvents={snapshot.events}
          language={language}
          onClose={() => setEventModal(null)}
          onSubmit={async (data) => {
            await createEvent(data);
          }}
        />
      )}

      {eventModal?.mode === 'edit' && (
        <EventFormModal
          mode="edit"
          defaultDate={eventModal.event.eventDate}
          initial={eventModal.event}
          existingEvents={snapshot.events}
          language={language}
          onClose={() => setEventModal(null)}
          onSubmit={async (data) => {
            await updateEvent({ id: eventModal.event.id, ...data });
          }}
        />
      )}

      {taskToSchedule && (
        <ScheduleTaskModal
          task={taskToSchedule}
          defaultDate={snapshot.anchorDate}
          existingEvents={snapshot.events}
          language={language}
          onClose={() => setTaskToSchedule(null)}
          onSubmit={async (data) => {
            await scheduleTask(data);
          }}
        />
      )}
    </motion.div>
  );
}
