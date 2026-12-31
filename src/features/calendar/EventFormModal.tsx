import { useMemo, useState, type FormEvent } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import type { EventCategory, LanguageMode, ScheduleEvent } from '@shared/types';
import { findConflictingEvents, formatTime12h } from '@shared/domain/freeTime';
import { getCategoryLabel, translate } from '@/i18n/translations';

const EVENT_CATEGORIES: EventCategory[] = ['Work', 'Health', 'Social', 'Learning', 'Personal'];

interface EventFormModalProps {
  mode: 'create' | 'edit';
  defaultDate: string;
  defaultStartTime?: string;
  defaultDurationMin?: number;
  initial?: ScheduleEvent;
  existingEvents: ScheduleEvent[];
  language: LanguageMode;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    eventDate: string;
    startTime: string;
    durationMin: number;
    category: EventCategory;
    notes: string;
  }) => Promise<void>;
}

export function EventFormModal({
  mode,
  defaultDate,
  defaultStartTime = '09:00',
  defaultDurationMin = 45,
  initial,
  existingEvents,
  language,
  onClose,
  onSubmit,
}: EventFormModalProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [eventDate, setEventDate] = useState(initial?.eventDate ?? defaultDate);
  const [startTime, setStartTime] = useState(initial?.startTime ?? defaultStartTime);
  const [durationMin, setDurationMin] = useState(
    String(initial?.durationMin ?? defaultDurationMin),
  );
  const [category, setCategory] = useState<EventCategory>(initial?.category ?? 'Work');
  const [notes, setNotes] = useState(initial?.notes ?? '');

  const parsedDuration = Math.max(5, Number.parseInt(durationMin, 10) || 30);

  const conflicts = useMemo(
    () =>
      findConflictingEvents(existingEvents, {
        eventDate,
        startTime,
        durationMin: parsedDuration,
        excludeId: initial?.id,
      }),
    [existingEvents, eventDate, startTime, parsedDuration, initial?.id],
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    await onSubmit({
      title: trimmed,
      eventDate,
      startTime,
      durationMin: parsedDuration,
      category,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={translate(
        language,
        mode === 'create' ? 'calendarPage.newEvent' : 'calendarPage.editEvent',
      )}
    >
      <div
        className="muraiko-card w-full max-w-md p-5 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[15px] font-bold">
            {translate(
              language,
              mode === 'create' ? 'calendarPage.newEvent' : 'calendarPage.editEvent',
            )}
          </h3>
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

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
          <input
            autoFocus
            required
            className="muraiko-input"
            placeholder={translate(language, 'schedule.eventTitle')}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] mb-1" style={{ color: 'var(--text-secondary)' }}>
                {translate(language, 'calendarPage.dateLabel')}
              </label>
              <input
                type="date"
                required
                className="muraiko-input tabular-nums"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[11px] mb-1" style={{ color: 'var(--text-secondary)' }}>
                {translate(language, 'schedule.category')}
              </label>
              <select
                className="muraiko-input"
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {getCategoryLabel(language, c)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] mb-1" style={{ color: 'var(--text-secondary)' }}>
                {translate(language, 'schedule.startTime')}
              </label>
              <input
                type="time"
                required
                className="muraiko-input tabular-nums"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[11px] mb-1" style={{ color: 'var(--text-secondary)' }}>
                {translate(language, 'schedule.duration')}
              </label>
              <input
                type="number"
                min="5"
                max="720"
                step="5"
                required
                className="muraiko-input tabular-nums"
                value={durationMin}
                onChange={(e) => setDurationMin(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] mb-1" style={{ color: 'var(--text-secondary)' }}>
              {translate(language, 'calendarPage.notesLabel')}
            </label>
            <textarea
              rows={2}
              className="muraiko-input resize-none"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {conflicts.length > 0 && (
            <div
              className="flex items-start gap-2 rounded-lg p-2.5 text-[11.5px]"
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                color: 'var(--text-danger)',
              }}
            >
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                {translate(language, 'calendarPage.conflictWarning', {
                  titles: conflicts.map((c) => `${c.title} (${formatTime12h(c.startTime)})`).join(', '),
                })}
              </span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="muraiko-btn-secondary px-3.5 py-1.5 text-[12px] cursor-pointer"
            >
              {translate(language, 'tasks.cancel')}
            </button>
            <button
              type="submit"
              className="muraiko-btn-primary px-4 py-1.5 text-[12px] cursor-pointer"
            >
              {translate(language, 'tasks.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
