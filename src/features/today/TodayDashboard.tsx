import { useState } from 'react';
import { motion } from 'framer-motion';
import type { LanguageMode, TodaySnapshot } from '@shared/types';
import { useAppStore } from '@/stores/appStore';
import { HeroBanner } from './HeroBanner';
import { LifeScoreStrip } from './LifeScoreStrip';
import { TasksCard } from './TasksCard';
import { HabitsCard } from './HabitsCard';
import { TrackingCards } from './TrackingCards';
import { ScheduleSidebar } from './ScheduleSidebar';
import { LowerPeekCards } from './LowerPeekCards';
import { TodayModals } from './TodayModals';

interface TodayDashboardProps {
  snapshot: TodaySnapshot;
  language: LanguageMode;
}

export function TodayDashboard({ snapshot, language }: TodayDashboardProps) {
  const {
    selectDate,
    setRoute,
    openCalendarDay,
    openModal,
    createTask,
    updateTask,
    toggleTask,
    deleteTask,
    toggleHabit,
    deleteHabit,
    adjustWater,
    logMove,
    updateGoalProgress,
    deleteEvent,
  } = useAppStore();

  const [sleepTargetDate, setSleepTargetDate] = useState(snapshot.date);

  // Choose upcoming "NEXT" event (Design review in demo seed, otherwise first event >= 08:00 or first event)
  const nextEvent =
    snapshot.events.find((e) => e.startTime >= '09:00') ?? snapshot.events[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="flex flex-col lg:flex-row gap-3 p-3 md:p-3.5 max-w-[1600px] mx-auto w-full"
    >
      {/* Main Left Column */}
      <div className="flex-1 min-w-0 space-y-3">
        <HeroBanner
          date={snapshot.date}
          userName={snapshot.settings.userName}
          language={language}
          dayPlanDone={snapshot.dayPlan.done}
          dayPlanTotal={snapshot.dayPlan.total}
          dayPlanPercent={snapshot.dayPlan.percent}
          nextEvent={nextEvent}
          onPlanMyDay={() => openModal('planMyDay')}
          onQuickCapture={() => openModal('quickCapture')}
          onDailyReview={() => openModal('dailyReview')}
        />

        <LifeScoreStrip
          lifeScore={snapshot.lifeScore}
          dayPlanPercent={snapshot.dayPlan.percent}
          metrics={snapshot.metrics}
          settings={snapshot.settings}
          language={language}
        />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
          <TasksCard
            openTasks={snapshot.tasks.open}
            doneTasks={snapshot.tasks.done}
            overdueCount={snapshot.tasks.overdueCount}
            language={language}
            onToggleTask={(id) => void toggleTask(id)}
            onCreateTask={async (title, isTopThree) => {
              await createTask({ title, isTopThree });
            }}
            onUpdateTask={async (input) => {
              await updateTask(input);
            }}
            onDeleteTask={(id) => void deleteTask(id)}
            onOpenOverdue={() => openModal('overdue')}
          />

          <HabitsCard
            date={snapshot.date}
            habits={snapshot.habits}
            doneToday={snapshot.habitsDoneToday}
            language={language}
            onToggleHabit={(habitId, logDate) => void toggleHabit(habitId, logDate)}
            onAddHabit={() => openModal('addHabit')}
            onDeleteHabit={(id) => void deleteHabit(id)}
          />
        </div>

        <TrackingCards
          metrics={snapshot.metrics}
          sleepHistory={snapshot.sleepHistory}
          goals={snapshot.goals}
          settings={snapshot.settings}
          language={language}
          onAdjustWater={(delta) => void adjustWater(delta)}
          onLogMove={(delta) => void logMove(delta)}
          onOpenSleep={(logDate) => {
            setSleepTargetDate(logDate);
            openModal('sleep');
          }}
          onAddGoal={() => openModal('addGoal')}
          onBumpGoalProgress={(id, nextPct) => void updateGoalProgress(id, nextPct)}
        />

        <LowerPeekCards
          peek={snapshot.peek}
          currency={snapshot.settings.currency}
          language={language}
          onOpenJournal={() => openModal('journal')}
          onOpenTransaction={() => openModal('transaction')}
          onOpenInsights={() => setRoute('insights')}
        />
      </div>

      {/* Right Schedule Sidebar (stacks cleanly beneath on tablet/Android) */}
      <ScheduleSidebar
        selectedDate={snapshot.date}
        weekDates={snapshot.weekDates}
        eventDatesInWeek={snapshot.eventDatesInWeek}
        events={snapshot.events}
        freeTimeSlots={snapshot.freeTimeSlots}
        nextEventId={nextEvent?.id}
        language={language}
        onSelectDate={(d) => void selectDate(d)}
        onAddEvent={() => openModal('addEvent')}
        onDeleteEvent={(id) => void deleteEvent(id)}
        onFindFreeTime={() => openModal('freeTime')}
        onOpenDay={() => openCalendarDay(snapshot.date)}
      />

      <TodayModals snapshot={snapshot} sleepTargetDate={sleepTargetDate} />
    </motion.div>
  );
}
