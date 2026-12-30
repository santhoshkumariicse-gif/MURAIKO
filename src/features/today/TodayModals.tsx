import { useState, type FormEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import type { EventCategory, LanguageMode, TodaySnapshot } from '@shared/types';
import { formatDuration, formatTime12h } from '@shared/domain/freeTime';
import { getCategoryLabel, translate } from '@/i18n/translations';
import { useAppStore } from '@/stores/appStore';

function ModalFrame({
  title,
  language,
  onClose,
  children,
}: {
  title: string;
  language: LanguageMode;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="muraiko-card w-full max-w-md p-5 space-y-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[15px] font-semibold">{title}</h3>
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
        {children}
      </div>
    </div>
  );
}

export function TodayModals({
  snapshot,
  sleepTargetDate,
}: {
  snapshot: TodaySnapshot;
  sleepTargetDate: string;
}) {
  const {
    activeModal,
    closeModal,
    language,
    createTask,
    rescheduleTaskToToday,
    createHabit,
    createGoal,
    createEvent,
    setSleep,
    addJournalEntry,
    addTransaction,
  } = useAppStore();

  const [text, setText] = useState('');
  const [secondary, setSecondary] = useState('');
  const [numVal, setNumVal] = useState('7.5');
  const [startTime, setStartTime] = useState('14:00');
  const [durationMin, setDurationMin] = useState('45');
  const [category, setCategory] = useState<EventCategory>('Work');
  const [habitLink, setHabitLink] = useState<'' | 'move' | 'water' | 'journal'>('');
  const [txnType, setTxnType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState('');

  if (!activeModal) return null;

  const resetAndClose = () => {
    setText('');
    setSecondary('');
    setAmount('');
    closeModal();
  };

  if (activeModal === 'quickCapture') {
    const onSubmit = async (e: FormEvent) => {
      e.preventDefault();
      if (!text.trim()) return;
      await createTask({ title: text.trim() });
      resetAndClose();
    };
    return (
      <ModalFrame
        title={translate(language, 'modal.quickCaptureTitle')}
        language={language}
        onClose={resetAndClose}
      >
        <form onSubmit={(e) => void onSubmit(e)} className="space-y-3">
          <input
            autoFocus
            className="muraiko-input"
            placeholder={translate(language, 'tasks.placeholder')}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetAndClose} className="muraiko-btn-secondary px-3 py-1.5 text-[12px] cursor-pointer">
              {translate(language, 'tasks.cancel')}
            </button>
            <button type="submit" className="muraiko-btn-primary px-3.5 py-1.5 text-[12px] cursor-pointer">
              {translate(language, 'tasks.addTask')}
            </button>
          </div>
        </form>
      </ModalFrame>
    );
  }

  if (activeModal === 'overdue' || activeModal === 'planMyDay') {
    const title =
      activeModal === 'overdue'
        ? translate(language, 'tasks.overdueTitle')
        : translate(language, 'modal.planMyDayTitle');
    return (
      <ModalFrame title={title} language={language} onClose={resetAndClose}>
        <div className="space-y-2 max-h-64 overflow-y-auto muraiko-scroll">
          {snapshot.tasks.overdue.length === 0 ? (
            <p className="text-[12.5px] py-3" style={{ color: 'var(--text-secondary)' }}>
              {translate(language, 'tasks.allCaughtUpHint')}
            </p>
          ) : (
            snapshot.tasks.overdue.map((t) => (
              <div
                key={t.id}
                className="muraiko-surface-elevated flex items-center justify-between gap-2 rounded-lg px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="text-[12.5px] font-medium truncate">{t.title}</div>
                  <div className="text-[10.5px] tabular-nums" style={{ color: 'var(--accent-warning)' }}>
                    {t.dueDate}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void rescheduleTaskToToday(t.id)}
                  className="muraiko-btn-primary px-2.5 py-1 text-[11px] shrink-0 cursor-pointer"
                >
                  {translate(language, 'tasks.moveToToday')}
                </button>
              </div>
            ))
          )}
        </div>
      </ModalFrame>
    );
  }

  if (activeModal === 'dailyReview') {
    const onSubmit = async (e: FormEvent) => {
      e.preventDefault();
      if (!text.trim()) return;
      await addJournalEntry({ title: translate(language, 'hero.dailyReview'), body: text.trim() });
      resetAndClose();
    };
    return (
      <ModalFrame
        title={translate(language, 'modal.dailyReviewTitle')}
        language={language}
        onClose={resetAndClose}
      >
        <p className="text-[12.5px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {translate(language, 'modal.reviewSummary', {
            percent: snapshot.dayPlan.percent,
            done: snapshot.dayPlan.done,
            total: snapshot.dayPlan.total,
            score: snapshot.lifeScore,
          })}
        </p>
        <form onSubmit={(e) => void onSubmit(e)} className="space-y-3">
          <textarea
            rows={4}
            className="muraiko-input resize-none"
            placeholder={translate(language, 'modal.journalBody')}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetAndClose} className="muraiko-btn-secondary px-3 py-1.5 text-[12px] cursor-pointer">
              {translate(language, 'modal.close')}
            </button>
            <button type="submit" className="muraiko-btn-primary px-3.5 py-1.5 text-[12px] cursor-pointer">
              {translate(language, 'modal.addEntry')}
            </button>
          </div>
        </form>
      </ModalFrame>
    );
  }

  if (activeModal === 'journal') {
    const onSubmit = async (e: FormEvent) => {
      e.preventDefault();
      if (!text.trim()) return;
      await addJournalEntry({ title: secondary.trim(), body: text.trim() });
      resetAndClose();
    };
    return (
      <ModalFrame
        title={translate(language, 'modal.journalTitle')}
        language={language}
        onClose={resetAndClose}
      >
        <form onSubmit={(e) => void onSubmit(e)} className="space-y-3">
          <input
            className="muraiko-input"
            placeholder={translate(language, 'modal.journalHeading')}
            value={secondary}
            onChange={(e) => setSecondary(e.target.value)}
          />
          <textarea
            autoFocus
            rows={4}
            className="muraiko-input resize-none"
            placeholder={translate(language, 'modal.journalBody')}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetAndClose} className="muraiko-btn-secondary px-3 py-1.5 text-[12px] cursor-pointer">
              {translate(language, 'tasks.cancel')}
            </button>
            <button type="submit" className="muraiko-btn-primary px-3.5 py-1.5 text-[12px] cursor-pointer">
              {translate(language, 'modal.addEntry')}
            </button>
          </div>
        </form>
      </ModalFrame>
    );
  }

  if (activeModal === 'transaction') {
    const onSubmit = async (e: FormEvent) => {
      e.preventDefault();
      const parsed = Number.parseFloat(amount);
      if (!Number.isFinite(parsed) || parsed <= 0) return;
      await addTransaction({
        type: txnType,
        amountCents: Math.round(parsed * 100),
        note: text.trim(),
      });
      resetAndClose();
    };
    return (
      <ModalFrame
        title={translate(language, 'peek.addTransaction')}
        language={language}
        onClose={resetAndClose}
      >
        <form onSubmit={(e) => void onSubmit(e)} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTxnType('income')}
              className="rounded-lg py-1.5 text-[12px] font-semibold cursor-pointer"
              style={{
                backgroundColor:
                  txnType === 'income' ? 'rgba(74,222,128,0.18)' : 'var(--bg-card-elevated)',
                color: txnType === 'income' ? 'var(--accent-success)' : 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {translate(language, 'peek.income')}
            </button>
            <button
              type="button"
              onClick={() => setTxnType('expense')}
              className="rounded-lg py-1.5 text-[12px] font-semibold cursor-pointer"
              style={{
                backgroundColor:
                  txnType === 'expense' ? 'rgba(239,68,68,0.18)' : 'var(--bg-card-elevated)',
                color: txnType === 'expense' ? 'var(--accent-danger)' : 'var(--text-secondary)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              {translate(language, 'peek.expense')}
            </button>
          </div>
          <input
            autoFocus
            type="number"
            step="0.01"
            min="0.01"
            className="muraiko-input tabular-nums"
            placeholder={translate(language, 'peek.amount')}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <input
            className="muraiko-input"
            placeholder={translate(language, 'peek.note')}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetAndClose} className="muraiko-btn-secondary px-3 py-1.5 text-[12px] cursor-pointer">
              {translate(language, 'tasks.cancel')}
            </button>
            <button type="submit" className="muraiko-btn-primary px-3.5 py-1.5 text-[12px] cursor-pointer">
              {translate(language, 'modal.add')}
            </button>
          </div>
        </form>
      </ModalFrame>
    );
  }

  if (activeModal === 'addHabit') {
    const onSubmit = async (e: FormEvent) => {
      e.preventDefault();
      if (!text.trim()) return;
      await createHabit({
        title: text.trim(),
        linkedMetric: habitLink || null,
        targetThreshold:
          habitLink === 'move'
            ? snapshot.settings.moveGoalMinutes
            : habitLink === 'water'
              ? snapshot.settings.waterGoalGlasses
              : habitLink === 'journal'
                ? 1
                : null,
      });
      setHabitLink('');
      resetAndClose();
    };
    return (
      <ModalFrame
        title={translate(language, 'habits.addHabit')}
        language={language}
        onClose={resetAndClose}
      >
        <form onSubmit={(e) => void onSubmit(e)} className="space-y-3">
          <input
            autoFocus
            className="muraiko-input"
            placeholder={translate(language, 'habits.placeholder')}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <select
            className="muraiko-input"
            value={habitLink}
            onChange={(e) => setHabitLink(e.target.value as '' | 'move' | 'water' | 'journal')}
          >
            <option value="">{translate(language, 'habits.linkNone')}</option>
            <option value="move">{translate(language, 'habits.linkMove')}</option>
            <option value="water">{translate(language, 'habits.linkWater')}</option>
            <option value="journal">{translate(language, 'habits.linkJournal')}</option>
          </select>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetAndClose} className="muraiko-btn-secondary px-3 py-1.5 text-[12px] cursor-pointer">
              {translate(language, 'tasks.cancel')}
            </button>
            <button type="submit" className="muraiko-btn-primary px-3.5 py-1.5 text-[12px] cursor-pointer">
              {translate(language, 'modal.add')}
            </button>
          </div>
        </form>
      </ModalFrame>
    );
  }

  if (activeModal === 'addGoal') {
    const onSubmit = async (e: FormEvent) => {
      e.preventDefault();
      if (!text.trim()) return;
      const pct = Number.parseFloat(secondary);
      await createGoal({
        title: text.trim(),
        manualPercent: Number.isFinite(pct) ? Math.max(0, Math.min(100, pct)) : 0,
      });
      resetAndClose();
    };
    return (
      <ModalFrame
        title={translate(language, 'goals.addGoal')}
        language={language}
        onClose={resetAndClose}
      >
        <form onSubmit={(e) => void onSubmit(e)} className="space-y-3">
          <input
            autoFocus
            className="muraiko-input"
            placeholder={translate(language, 'goals.placeholder')}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <input
            type="number"
            min="0"
            max="100"
            className="muraiko-input tabular-nums"
            placeholder={translate(language, 'goals.progressLabel')}
            value={secondary}
            onChange={(e) => setSecondary(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetAndClose} className="muraiko-btn-secondary px-3 py-1.5 text-[12px] cursor-pointer">
              {translate(language, 'tasks.cancel')}
            </button>
            <button type="submit" className="muraiko-btn-primary px-3.5 py-1.5 text-[12px] cursor-pointer">
              {translate(language, 'modal.add')}
            </button>
          </div>
        </form>
      </ModalFrame>
    );
  }

  if (activeModal === 'sleep') {
    const onSubmit = async (e: FormEvent) => {
      e.preventDefault();
      const hrs = Number.parseFloat(numVal);
      if (!Number.isFinite(hrs)) return;
      await setSleep(sleepTargetDate, hrs);
      resetAndClose();
    };
    return (
      <ModalFrame
        title={`${translate(language, 'sleep.logSleep')} · ${sleepTargetDate}`}
        language={language}
        onClose={resetAndClose}
      >
        <form onSubmit={(e) => void onSubmit(e)} className="space-y-3">
          <label className="block text-[11.5px]" style={{ color: 'var(--text-secondary)' }}>
            {translate(language, 'sleep.hoursLabel')}
          </label>
          <input
            autoFocus
            type="number"
            step="0.5"
            min="0"
            max="24"
            className="muraiko-input tabular-nums"
            value={numVal}
            onChange={(e) => setNumVal(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetAndClose} className="muraiko-btn-secondary px-3 py-1.5 text-[12px] cursor-pointer">
              {translate(language, 'tasks.cancel')}
            </button>
            <button type="submit" className="muraiko-btn-primary px-3.5 py-1.5 text-[12px] cursor-pointer">
              {translate(language, 'tasks.save')}
            </button>
          </div>
        </form>
      </ModalFrame>
    );
  }

  if (activeModal === 'addEvent') {
    const onSubmit = async (e: FormEvent) => {
      e.preventDefault();
      if (!text.trim()) return;
      await createEvent({
        title: text.trim(),
        eventDate: snapshot.date,
        startTime,
        durationMin: Math.max(5, Number.parseInt(durationMin, 10) || 30),
        category,
      });
      resetAndClose();
    };
    return (
      <ModalFrame
        title={translate(language, 'schedule.addEvent')}
        language={language}
        onClose={resetAndClose}
      >
        <form onSubmit={(e) => void onSubmit(e)} className="space-y-3">
          <input
            autoFocus
            className="muraiko-input"
            placeholder={translate(language, 'schedule.eventTitle')}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="time"
              className="muraiko-input tabular-nums"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
            <input
              type="number"
              min="5"
              max="720"
              step="5"
              className="muraiko-input tabular-nums"
              placeholder={translate(language, 'schedule.duration')}
              value={durationMin}
              onChange={(e) => setDurationMin(e.target.value)}
            />
          </div>
          <select
            className="muraiko-input"
            value={category}
            onChange={(e) => setCategory(e.target.value as EventCategory)}
          >
            {(['Health', 'Work', 'Social', 'Learning', 'Personal'] as EventCategory[]).map((c) => (
              <option key={c} value={c}>
                {getCategoryLabel(language, c)}
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={resetAndClose} className="muraiko-btn-secondary px-3 py-1.5 text-[12px] cursor-pointer">
              {translate(language, 'tasks.cancel')}
            </button>
            <button type="submit" className="muraiko-btn-primary px-3.5 py-1.5 text-[12px] cursor-pointer">
              {translate(language, 'modal.add')}
            </button>
          </div>
        </form>
      </ModalFrame>
    );
  }

  // freeTime slots dialog
  return (
    <ModalFrame
      title={translate(language, 'schedule.freeSlotsTitle')}
      language={language}
      onClose={resetAndClose}
    >
      <div className="space-y-2">
        {snapshot.freeTimeSlots.length === 0 ? (
          <p className="text-[12.5px]" style={{ color: 'var(--text-secondary)' }}>
            {translate(language, 'schedule.noFreeTime')}
          </p>
        ) : (
          snapshot.freeTimeSlots.map((slot) => (
            <div
              key={`${slot.startTime}-${slot.endTime}`}
              className="muraiko-surface-elevated flex items-center justify-between rounded-lg px-3 py-2 text-[12.5px] tabular-nums"
            >
              <span>
                {formatTime12h(slot.startTime)} – {formatTime12h(slot.endTime)}
              </span>
              <span className="text-[11px] font-semibold" style={{ color: 'var(--accent-success)' }}>
                {formatDuration(slot.durationMin)}
              </span>
            </div>
          ))
        )}
      </div>
    </ModalFrame>
  );
}
