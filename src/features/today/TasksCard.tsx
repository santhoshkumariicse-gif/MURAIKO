import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Circle,
  Pencil,
  Plus,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import type { LanguageMode, TaskRecord } from '@shared/types';
import { translate } from '@/i18n/translations';

interface TasksCardProps {
  openTasks: TaskRecord[];
  doneTasks: TaskRecord[];
  overdueCount: number;
  language: LanguageMode;
  onToggleTask: (id: string) => void;
  onCreateTask: (title: string, isTopThree?: boolean) => Promise<void>;
  onUpdateTask: (input: { id: string; title?: string; isTopThree?: boolean }) => Promise<void>;
  onDeleteTask: (id: string) => void;
  onOpenOverdue: () => void;
}

export function TasksCard({
  openTasks,
  doneTasks,
  overdueCount,
  language,
  onToggleTask,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  onOpenOverdue,
}: TasksCardProps) {
  const [tab, setTab] = useState<'open' | 'done'>('open');
  const [topThreeOnly, setTopThreeOnly] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const sourceList = tab === 'open' ? openTasks : doneTasks;
  const visibleTasks = topThreeOnly ? sourceList.filter((t) => t.isTopThree) : sourceList;

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    await onCreateTask(trimmed, topThreeOnly);
    setNewTitle('');
    setAdding(false);
    setTab('open');
  };

  const handleSaveEdit = async (e: FormEvent, id: string) => {
    e.preventDefault();
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    await onUpdateTask({ id, title: trimmed });
    setEditingId(null);
  };

  const allCaughtUp = tab === 'open' && openTasks.length === 0;

  return (
    <section className="muraiko-card flex flex-col p-3.5 min-h-[214px]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--accent-primary)' }} />
          <h2 className="text-[13.5px] font-semibold truncate">
            {translate(language, 'tasks.title')}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setAdding(true);
            setTab('open');
          }}
          aria-label={translate(language, 'tasks.addTask')}
          className="flex h-6 w-6 items-center justify-center rounded-md transition-colors hover:bg-white/5 cursor-pointer"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Sub-bar: Open / Done pills + Overdue badge */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTab('open')}
            className="rounded-md px-2.5 py-0.5 text-[11px] font-semibold tabular-nums transition-colors cursor-pointer"
            style={{
              backgroundColor:
                tab === 'open' ? 'var(--accent-primary-soft)' : 'var(--bg-card-elevated)',
              color: tab === 'open' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            }}
          >
            {translate(language, 'tasks.open')} {openTasks.length}
          </button>
          <button
            type="button"
            onClick={() => setTab('done')}
            className="rounded-md px-2.5 py-0.5 text-[11px] font-semibold tabular-nums transition-colors cursor-pointer"
            style={{
              backgroundColor:
                tab === 'done' ? 'var(--accent-primary-soft)' : 'var(--bg-card-elevated)',
              color: tab === 'done' ? 'var(--accent-primary)' : 'var(--text-secondary)',
            }}
          >
            {translate(language, 'tasks.done')} {doneTasks.length}
          </button>
        </div>

        {overdueCount > 0 && (
          <button
            type="button"
            onClick={onOpenOverdue}
            className="rounded-md px-2 py-0.5 text-[11px] font-medium cursor-pointer transition-opacity hover:opacity-90"
            style={{
              backgroundColor: 'rgba(245, 176, 65, 0.14)',
              color: 'var(--accent-warning)',
            }}
          >
            {translate(language, 'tasks.reviewOverdue', { count: overdueCount })}
          </button>
        )}
      </div>

      {/* Task list / Empty state */}
      <div className="mt-3 flex-1 flex flex-col gap-1.5">
        {allCaughtUp && !adding && doneTasks.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-1 flex-col items-center justify-center py-6 text-center gap-2"
          >
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--accent-primary-soft)' }}
            >
              <Sparkles className="h-4 w-4" style={{ color: 'var(--accent-primary)' }} />
            </div>
            <p className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>
              {translate(language, 'tasks.allCaughtUp')}
            </p>
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="muraiko-btn-secondary mt-1 flex items-center gap-1 px-3 py-1 text-[11.5px] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{translate(language, 'tasks.newTask')}</span>
            </button>
          </motion.div>
        ) : visibleTasks.length === 0 && !adding ? (
          <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
            <p className="text-[12px]" style={{ color: 'var(--text-tertiary)' }}>
              {translate(language, tab === 'open' ? 'tasks.emptyPersonal' : 'tasks.allCaughtUpHint')}
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {visibleTasks.map((task) => {
              const isEditing = editingId === task.id;
              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.16 }}
                  className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/[0.04] min-w-0"
                >
                  {isEditing ? (
                    <form
                      onSubmit={(e) => void handleSaveEdit(e, task.id)}
                      className="flex flex-1 items-center gap-1.5"
                    >
                      <input
                        autoFocus
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="muraiko-input py-1 text-[12.5px]"
                      />
                      <button
                        type="submit"
                        className="muraiko-btn-primary px-2.5 py-1 text-[11px] cursor-pointer"
                      >
                        {translate(language, 'tasks.save')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="muraiko-btn-secondary px-2 py-1 text-[11px] cursor-pointer"
                      >
                        {translate(language, 'tasks.cancel')}
                      </button>
                    </form>
                  ) : (
                    <>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={task.completed}
                        aria-label={task.title}
                        onClick={() => onToggleTask(task.id)}
                        className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full cursor-pointer transition-colors"
                        style={{
                          color: task.completed ? 'var(--accent-primary)' : 'var(--text-tertiary)',
                        }}
                      >
                        {task.completed ? (
                          <span
                            className="flex h-4 w-4 items-center justify-center rounded-full"
                            style={{ backgroundColor: 'var(--accent-primary)' }}
                          >
                            <Check className="h-2.5 w-2.5 text-[#110C09]" strokeWidth={3} />
                          </span>
                        ) : (
                          <Circle className="h-4 w-4" strokeWidth={1.75} />
                        )}
                      </button>

                      <span
                        className={`flex-1 truncate text-[12.5px] ${task.completed ? 'line-through opacity-60' : ''}`}
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {task.title}
                      </span>

                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            void onUpdateTask({ id: task.id, isTopThree: !task.isTopThree })
                          }
                          aria-label={translate(language, 'tasks.togglePriority')}
                          aria-pressed={task.isTopThree}
                          className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-white/5 cursor-pointer"
                        >
                          <Star
                            className="h-3.5 w-3.5"
                            fill={task.isTopThree ? 'var(--accent-warning)' : 'none'}
                            style={{
                              color: task.isTopThree
                                ? 'var(--accent-warning)'
                                : 'var(--text-tertiary)',
                            }}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(task.id);
                            setEditTitle(task.title);
                          }}
                          aria-label={translate(language, 'tasks.editTask')}
                          className="hidden group-hover:flex h-6 w-6 items-center justify-center rounded-md hover:bg-white/5 cursor-pointer"
                          style={{ color: 'var(--text-tertiary)' }}
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          aria-label={translate(language, 'tasks.deleteTask')}
                          className="hidden group-hover:flex h-6 w-6 items-center justify-center rounded-md hover:bg-white/5 cursor-pointer"
                          style={{ color: 'var(--text-tertiary)' }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}

        {adding && (
          <form onSubmit={(e) => void handleAdd(e)} className="mt-1 flex items-center gap-1.5">
            <input
              autoFocus
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder={translate(language, 'tasks.placeholder')}
              className="muraiko-input py-1 text-[12.5px]"
              onKeyDown={(e) => {
                if (e.key === 'Escape') setAdding(false);
              }}
            />
            <button
              type="submit"
              className="muraiko-btn-primary px-2.5 py-1 text-[11.5px] cursor-pointer shrink-0"
            >
              {translate(language, 'modal.add')}
            </button>
          </form>
        )}
      </div>

      {/* Footer */}
      <div
        className="mt-3 flex items-center justify-between border-t pt-2.5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <button
          type="button"
          onClick={() => {
            setAdding(true);
            setTab('open');
          }}
          className="flex items-center gap-1 text-[11.5px] font-medium cursor-pointer transition-colors hover:opacity-100"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>{translate(language, 'tasks.addTask')}</span>
        </button>

        <button
          type="button"
          onClick={() => setTopThreeOnly((prev) => !prev)}
          aria-pressed={topThreeOnly}
          className="flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium cursor-pointer transition-colors"
          style={{
            backgroundColor: topThreeOnly ? 'rgba(245, 176, 65, 0.16)' : 'transparent',
            color: topThreeOnly ? 'var(--accent-warning)' : 'var(--text-secondary)',
            border: topThreeOnly
              ? '1px solid rgba(245, 176, 65, 0.4)'
              : '1px solid var(--border-subtle)',
          }}
        >
          <Star
            className="h-3 w-3"
            fill={topThreeOnly ? 'var(--accent-warning)' : 'none'}
          />
          <span>{translate(language, 'tasks.topThree')}</span>
        </button>
      </div>
    </section>
  );
}
