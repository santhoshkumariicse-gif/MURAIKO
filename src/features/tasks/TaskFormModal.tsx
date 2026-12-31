import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { LanguageMode, TaskCategory, TaskRecord } from '@shared/types';
import { translate } from '@/i18n/translations';

const TASK_CATEGORIES: TaskCategory[] = [
  'Personal',
  'Work',
  'Health',
  'Learning',
  'Travel',
  'General',
];

interface TaskFormModalProps {
  mode: 'create' | 'edit';
  defaultDate: string;
  initial?: TaskRecord;
  goals: Array<{ id: string; title: string }>;
  language: LanguageMode;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    notes: string;
    category: TaskCategory;
    scheduledDate: string | null;
    dueDate: string | null;
    scheduledTime: string | null;
    durationMin: number | null;
    isTopThree: boolean;
    goalId: string | null;
  }) => Promise<void>;
}

export function TaskFormModal({
  mode,
  defaultDate,
  initial,
  goals,
  language,
  onClose,
  onSubmit,
}: TaskFormModalProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [category, setCategory] = useState<TaskCategory>(initial?.category ?? 'Personal');
  const [scheduledDate, setScheduledDate] = useState(
    initial ? (initial.scheduledDate ?? '') : defaultDate,
  );
  const [dueDate, setDueDate] = useState(initial ? (initial.dueDate ?? '') : defaultDate);
  const [scheduledTime, setScheduledTime] = useState(initial?.scheduledTime ?? '');
  const [durationMin, setDurationMin] = useState(
    initial?.durationMin ? String(initial.durationMin) : '',
  );
  const [isTopThree, setIsTopThree] = useState(initial?.isTopThree ?? false);
  const [goalId, setGoalId] = useState(initial?.goalId ?? '');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    const parsedDur = Number.parseInt(durationMin, 10);
    await onSubmit({
      title: trimmed,
      notes: notes.trim(),
      category,
      scheduledDate: scheduledDate || null,
      dueDate: dueDate || null,
      scheduledTime: scheduledTime || null,
      durationMin: Number.isFinite(parsedDur) && parsedDur >= 5 ? parsedDur : null,
      isTopThree,
      goalId: goalId || null,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={translate(language, mode === 'create' ? 'tasksPage.createTitle' : 'tasksPage.editTitle')}
    >
      <div
        className="muraiko-card w-full max-w-lg max-h-[90vh] overflow-y-auto muraiko-scroll p-5 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[16px] font-bold">
            {translate(language, mode === 'create' ? 'tasksPage.createTitle' : 'tasksPage.editTitle')}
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
          <div>
            <input
              autoFocus
              required
              className="muraiko-input"
              placeholder={translate(language, 'tasks.placeholder')}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-[11px] mb-1" style={{ color: 'var(--text-secondary)' }}>
              {translate(language, 'tasksPage.notesLabel')}
            </label>
            <textarea
              rows={2}
              className="muraiko-input resize-none"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] mb-1" style={{ color: 'var(--text-secondary)' }}>
                {translate(language, 'tasksPage.categoryLabel')}
              </label>
              <select
                className="muraiko-input"
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
              >
                {TASK_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {translate(language, `taskCat.${c}`)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] mb-1" style={{ color: 'var(--text-secondary)' }}>
                {translate(language, 'tasksPage.goalLabel')}
              </label>
              <select
                className="muraiko-input"
                value={goalId}
                onChange={(e) => setGoalId(e.target.value)}
              >
                <option value="">{translate(language, 'tasksPage.noGoal')}</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] mb-1" style={{ color: 'var(--text-secondary)' }}>
                {translate(language, 'tasksPage.scheduledDateLabel')}
              </label>
              <input
                type="date"
                className="muraiko-input tabular-nums"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[11px] mb-1" style={{ color: 'var(--text-secondary)' }}>
                {translate(language, 'tasksPage.dueDateLabel')}
              </label>
              <input
                type="date"
                className="muraiko-input tabular-nums"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] mb-1" style={{ color: 'var(--text-secondary)' }}>
                {translate(language, 'tasksPage.scheduledTimeLabel')}
              </label>
              <input
                type="time"
                className="muraiko-input tabular-nums"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[11px] mb-1" style={{ color: 'var(--text-secondary)' }}>
                {translate(language, 'tasksPage.durationLabel')}
              </label>
              <input
                type="number"
                min="5"
                max="720"
                step="5"
                className="muraiko-input tabular-nums"
                placeholder="30"
                value={durationMin}
                onChange={(e) => setDurationMin(e.target.value)}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-[12.5px] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={isTopThree}
              onChange={(e) => setIsTopThree(e.target.checked)}
              className="accent-[#F07638]"
            />
            <span>{translate(language, 'tasksPage.priorityLabel')}</span>
          </label>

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
