import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarPlus,
  Check,
  Circle,
  Clock,
  Pencil,
  Plus,
  Search,
  Star,
  Target,
  Trash2,
} from 'lucide-react';
import type {
  LanguageMode,
  ScheduleEvent,
  TaskCategory,
  TaskFilterId,
  TaskRecord,
  TasksViewSnapshot,
} from '@shared/types';
import { formatTime12h } from '@shared/domain/freeTime';
import { translate } from '@/i18n/translations';
import { useAppStore } from '@/stores/appStore';
import { TaskFormModal } from './TaskFormModal';
import { ScheduleTaskModal } from './ScheduleTaskModal';

const FILTER_IDS: TaskFilterId[] = [
  'all',
  'today',
  'upcoming',
  'overdue',
  'topThree',
  'inbox',
  'completed',
];

const TASK_CATEGORIES: TaskCategory[] = [
  'Personal',
  'Work',
  'Health',
  'Learning',
  'Travel',
  'General',
];

interface TasksPageProps {
  view: TasksViewSnapshot;
  dayEvents: ScheduleEvent[];
  language: LanguageMode;
}

export function TasksPage({ view, dayEvents, language }: TasksPageProps) {
  const {
    tasksFilter,
    tasksCategoryFilter,
    tasksGoalFilter,
    tasksSearch,
    loadTasksView,
    createTask,
    updateTask,
    toggleTask,
    deleteTask,
    scheduleTask,
  } = useAppStore();

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<TaskRecord | null>(null);
  const [scheduling, setScheduling] = useState<TaskRecord | null>(null);

  const goalNameById = new Map(view.goals.map((g) => [g.id, g.title]));

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="mx-auto max-w-[1280px] w-full p-3.5 md:p-5 space-y-4"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">
            {translate(language, 'nav.tasks')}
          </h1>
          <p className="text-[12px] mt-0.5 tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            {translate(language, 'tasksPage.subtitle', { count: view.counts.all })}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreating(true)}
          className="muraiko-btn-primary self-start sm:self-auto flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] cursor-pointer"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          <span>{translate(language, 'tasks.newTask')}</span>
        </button>
      </div>

      {/* Filter pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 muraiko-scroll">
        {FILTER_IDS.map((fid) => {
          const active = tasksFilter === fid;
          return (
            <button
              key={fid}
              type="button"
              onClick={() => void loadTasksView({ filter: fid })}
              className="flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--accent-primary-soft)' : 'var(--bg-card)',
                color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                border: active
                  ? '1px solid var(--border-accent)'
                  : '1px solid var(--border-subtle)',
              }}
            >
              <span>{translate(language, `tasksPage.filter.${fid}`)}</span>
              <span
                className="rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums leading-none"
                style={{
                  backgroundColor: active ? 'rgba(240, 118, 56, 0.22)' : 'var(--bg-card-elevated)',
                  color: active ? 'var(--accent-primary)' : 'var(--text-tertiary)',
                }}
              >
                {view.counts[fid]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Category / Goal filters */}
      <div className="muraiko-card p-3 grid grid-cols-1 md:grid-cols-[1fr_180px_180px] gap-2.5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5"
            style={{ color: 'var(--text-tertiary)' }}
          />
          <input
            type="text"
            className="muraiko-input pl-8"
            placeholder={translate(language, 'tasksPage.searchPlaceholder')}
            value={tasksSearch}
            onChange={(e) => void loadTasksView({ search: e.target.value })}
          />
        </div>

        <select
          className="muraiko-input"
          aria-label={translate(language, 'tasksPage.categoryLabel')}
          value={tasksCategoryFilter}
          onChange={(e) =>
            void loadTasksView({ category: e.target.value as 'all' | TaskCategory })
          }
        >
          <option value="all">{translate(language, 'tasksPage.allCategories')}</option>
          {TASK_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {translate(language, `taskCat.${c}`)}
            </option>
          ))}
        </select>

        <select
          className="muraiko-input"
          aria-label={translate(language, 'tasksPage.goalLabel')}
          value={tasksGoalFilter}
          onChange={(e) => void loadTasksView({ goalId: e.target.value })}
        >
          <option value="all">{translate(language, 'tasksPage.allGoals')}</option>
          {view.goals.map((g) => (
            <option key={g.id} value={g.id}>
              {g.title}
            </option>
          ))}
        </select>
      </div>

      {/* Task rows */}
      <div className="muraiko-card divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
        {view.tasks.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-2">
            <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              {view.counts.all === 0 && view.counts.completed === 0
                ? translate(language, 'tasksPage.emptyPersonal')
                : translate(language, 'tasksPage.noMatches')}
            </p>
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="muraiko-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] cursor-pointer mt-1"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{translate(language, 'tasks.newTask')}</span>
            </button>
          </div>
        ) : (
          view.tasks.map((task) => {
            const isOverdue = !task.completed && task.dueDate !== null && task.dueDate < view.today;
            const goalName = task.goalId ? goalNameById.get(task.goalId) : undefined;

            return (
              <div
                key={task.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 hover:bg-white/[0.025] transition-colors"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.completed}
                    aria-label={task.title}
                    onClick={() => void toggleTask(task.id)}
                    className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full cursor-pointer"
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

                  <div className="min-w-0 flex-1 space-y-1">
                    <div
                      className={`text-[13px] font-medium ${task.completed ? 'line-through opacity-55' : ''}`}
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {task.title}
                    </div>
                    {task.notes && (
                      <p className="text-[11.5px] line-clamp-1" style={{ color: 'var(--text-secondary)' }}>
                        {task.notes}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                      <span
                        className="rounded px-1.5 py-0.5 font-medium"
                        style={{
                          backgroundColor: 'var(--bg-card-elevated)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {translate(language, `taskCat.${task.category}`)}
                      </span>

                      {task.dueDate && (
                        <span
                          className="rounded px-1.5 py-0.5 font-medium tabular-nums"
                          style={{
                            backgroundColor: isOverdue
                              ? 'rgba(245, 176, 65, 0.16)'
                              : 'var(--bg-card-elevated)',
                            color: isOverdue ? 'var(--accent-warning)' : 'var(--text-secondary)',
                          }}
                        >
                          {isOverdue
                            ? `${translate(language, 'tasksPage.overdueBadge')} · ${task.dueDate}`
                            : task.dueDate}
                        </span>
                      )}

                      {task.scheduledTime && (
                        <span
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium tabular-nums"
                          style={{
                            backgroundColor: 'var(--accent-primary-soft)',
                            color: 'var(--accent-primary)',
                          }}
                        >
                          <Clock className="h-3 w-3" />
                          {formatTime12h(task.scheduledTime)}
                        </span>
                      )}

                      {goalName && (
                        <span
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium"
                          style={{
                            backgroundColor: 'rgba(74, 222, 128, 0.12)',
                            color: 'var(--accent-success)',
                          }}
                        >
                          <Target className="h-3 w-3" />
                          {goalName}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 self-end sm:self-center shrink-0">
                  <button
                    type="button"
                    aria-label={translate(language, 'tasks.togglePriority')}
                    aria-pressed={task.isTopThree}
                    onClick={() =>
                      void updateTask({ id: task.id, isTopThree: !task.isTopThree })
                    }
                    className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-white/5 cursor-pointer"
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

                  {!task.completed && (
                    <button
                      type="button"
                      aria-label={translate(language, 'tasksPage.schedule')}
                      title={translate(language, 'tasksPage.schedule')}
                      onClick={() => setScheduling(task)}
                      className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-white/5 cursor-pointer"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    aria-label={translate(language, 'tasks.editTask')}
                    onClick={() => setEditing(task)}
                    className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-white/5 cursor-pointer"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    aria-label={translate(language, 'tasks.deleteTask')}
                    onClick={() => void deleteTask(task.id)}
                    className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-white/5 cursor-pointer"
                    style={{ color: 'var(--text-tertiary)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {creating && (
        <TaskFormModal
          mode="create"
          defaultDate={view.today}
          goals={view.goals}
          language={language}
          onClose={() => setCreating(false)}
          onSubmit={async (data) => {
            await createTask(data);
          }}
        />
      )}

      {editing && (
        <TaskFormModal
          mode="edit"
          defaultDate={view.today}
          initial={editing}
          goals={view.goals}
          language={language}
          onClose={() => setEditing(null)}
          onSubmit={async (data) => {
            await updateTask({ id: editing.id, ...data });
          }}
        />
      )}

      {scheduling && (
        <ScheduleTaskModal
          task={scheduling}
          defaultDate={view.today}
          existingEvents={dayEvents}
          language={language}
          onClose={() => setScheduling(null)}
          onSubmit={async (data) => {
            await scheduleTask(data);
          }}
        />
      )}
    </motion.div>
  );
}
