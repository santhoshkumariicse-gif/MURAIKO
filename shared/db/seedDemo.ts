import type { SyncSqlDriver } from '../platform/adapter';
import { addDays, nowLocalTimestamp } from '../dates';

/** Reference demo anchor matching the LifePilot 2027 reference video (Wednesday, Jan 6, 2027). */
export const DEMO_ANCHOR_DATE = '2027-01-06';

export function seedDefaultSettings(driver: SyncSqlDriver, userName: string, userInitials: string): void {
  const ts = nowLocalTimestamp();
  const defaults: Array<[string, unknown]> = [
    ['userName', userName],
    ['userInitials', userInitials],
    ['theme', 'dark'],
    ['waterGoalGlasses', 8],
    ['sleepGoalHours', 8],
    ['moveGoalMinutes', 30],
    ['currency', 'USD'],
    ['weekStartsOn', 0],
  ];

  for (const [key, value] of defaults) {
    driver.run(
      'INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)',
      [key, JSON.stringify(value), ts],
    );
  }
}

/**
 * Seeds the clean personal workspace (strictly NO "Alex" demo data).
 */
export function seedPersonalWorkspace(driver: SyncSqlDriver): void {
  driver.transaction(() => {
    seedDefaultSettings(driver, '', 'ME');
    const ts = nowLocalTimestamp();
    const personalExtras: Array<[string, unknown]> = [
      ['onboardingCompleted', false],
      ['privacyPolicyAcceptedVersion', null],
      ['privacyPolicyAcceptedAt', null],
    ];
    for (const [key, value] of personalExtras) {
      driver.run(
        'INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)',
        [key, JSON.stringify(value), ts],
      );
    }
  });
}

/**
 * Seeds the isolated Demo workspace matching the LifePilot 2027 reference video:
 *   - Greeting user: "Alex" (exclusively in Demo DB!)
 *   - Anchor date: 2027-01-06 (Wed)
 *   - Tasks: Open 3 / Done 2 (+ 4 overdue items)
 *   - Habits: 3 of 4 completed today ("Move for 30 min" unchecked until Move hits 30)
 *   - Day plan ring: 5 / 9 = 56%
 *   - Water: 5 / 8, Sleep: 7.5 h, Move: 20 min (Goal 30)
 *   - Goals: Trip to Japan, Read 24 books, Run 100 km
 *   - Schedule: Morning run, Design review, Lunch with Jamie, Spanish lesson
 */
export function seedDemoWorkspace(driver: SyncSqlDriver): void {
  const existing = driver.get<{ cnt: number }>('SELECT COUNT(*) AS cnt FROM tasks');
  if (existing && existing.cnt > 0) {
    seedDefaultSettings(driver, 'Alex', 'AM');
    driver.run(
      'INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)',
      ['onboardingCompleted', JSON.stringify(true), nowLocalTimestamp()],
    );
    // Idempotently backfill Phase 3 historical Insights records without altering Jan 6 state
    seedDemoHistory(driver);
    return;
  }

  const ts = nowLocalTimestamp();
  const today = DEMO_ANCHOR_DATE;

  driver.transaction(() => {
    seedDefaultSettings(driver, 'Alex', 'AM');
    driver.run(
      'INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)',
      ['onboardingCompleted', JSON.stringify(true), ts],
    );

    // Goals
    const goals = [
      ['goal-japan', 'Trip to Japan', 'Plan flights, itinerary, and budget', 'Travel', 100, 85, '%', 85, '2027-04-15', 0],
      ['goal-books', 'Read 24 books', 'Two books each month in 2027', 'Learning', 24, 3, 'books', 13, '2027-12-31', 1],
      ['goal-run', 'Run 100 km', 'Build consistent endurance base', 'Health', 100, 63, 'km', 63, '2027-03-31', 2],
    ] as const;

    for (const g of goals) {
      driver.run(
        `INSERT OR IGNORE INTO goals
         (id, title, description, category, target_value, current_value, unit, manual_percent, target_date, status, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?)`,
        [...g, ts, ts],
      );
    }

    // Today's tasks (3 open + 2 done = 5 total)
    const todayTasks: Array<[string, string, number, string | null, number, string | null]> = [
      ['task-1', 'Review project timeline', 1, null, 0, null],
      ['task-2', 'Book flights to Tokyo', 1, 'goal-japan', 0, null],
      ['task-3', 'Chapter 3 of Deep Work', 0, 'goal-books', 0, null],
      ['task-4', 'Prepare design review slides', 1, null, 1, ts],
      ['task-5', 'Confirm itinerary draft', 0, 'goal-japan', 1, ts],
    ];

    todayTasks.forEach(([id, title, topThree, goalId, completed, completedAt], idx) => {
      driver.run(
        `INSERT OR IGNORE INTO tasks
         (id, title, scheduled_date, due_date, priority, is_top_three, goal_id, completed, completed_at, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, title, today, today, topThree ? 1 : 0, topThree, goalId, completed, completedAt, idx, ts, ts],
      );
    });

    // 4 overdue demo tasks
    const overdue = [
      ['task-ov-1', 'Renew passport photo', addDays(today, -3)],
      ['task-ov-2', 'Log December expenses', addDays(today, -4)],
      ['task-ov-3', 'Return library book', addDays(today, -2)],
      ['task-ov-4', 'Archive 2026 notes', addDays(today, -5)],
    ] as const;

    overdue.forEach(([id, title, due], idx) => {
      driver.run(
        `INSERT OR IGNORE INTO tasks
         (id, title, scheduled_date, due_date, completed, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, 0, ?, ?, ?)`,
        [id, title, due, due, 10 + idx, ts, ts],
      );
    });

    // 4 habits (3 completed today, Move unchecked until Move >= 30 min)
    const habits: Array<[string, string, string | null, number | null, number]> = [
      ['hab-water', 'Drink water', 'water', 8, 0],
      ['hab-move', 'Move for 30 min', 'move', 30, 1],
      ['hab-read', 'Read 10 pages', null, null, 2],
      ['hab-journal', 'Write in journal', 'journal', 1, 3],
    ];

    for (const [id, title, linked, threshold, order] of habits) {
      driver.run(
        `INSERT OR IGNORE INTO habits
         (id, title, linked_metric, target_threshold, active, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, 1, ?, ?, ?)`,
        [id, title, linked, threshold, order, ts, ts],
      );
    }

    // 7-day rolling habit logs (Thu Dec 31 -> Wed Jan 6)
    const logPattern: Record<string, number[]> = {
      'hab-water': [1, 1, 1, 1, 1, 1, 1],
      'hab-move': [1, 0, 1, 1, 1, 0, 0],
      'hab-read': [1, 1, 0, 1, 1, 1, 1],
      'hab-journal': [0, 1, 1, 1, 0, 1, 1],
    };

    Object.entries(logPattern).forEach(([habitId, pattern]) => {
      pattern.forEach((done, idx) => {
        const logDate = addDays(today, idx - 6);
        if (done) {
          driver.run(
            `INSERT OR IGNORE INTO habit_logs (habit_id, log_date, completed, source, updated_at)
             VALUES (?, ?, 1, 'manual', ?)`,
            [habitId, logDate, ts],
          );
        }
      });
    });

    // Daily metrics for rolling 7 days (today = 5 glasses, 7.5 h sleep, 20 min move)
    const metricsSeries: Array<[number, number, number | null, number]> = [
      [-6, 6, 6.8, 30],
      [-5, 7, 7.2, 15],
      [-4, 8, 7.6, 35],
      [-3, 7, 7.0, 40],
      [-2, 6, 6.9, 30],
      [-1, 8, 7.1, 20],
      [0, 5, 7.5, 20],
    ];

    for (const [offset, water, sleep, move] of metricsSeries) {
      driver.run(
        `INSERT OR IGNORE INTO daily_metrics (log_date, water_glasses, sleep_hours, move_minutes, updated_at)
         VALUES (?, ?, ?, ?, ?)`,
        [addDays(today, offset), water, sleep, move, ts],
      );
    }

    // Schedule events for Wed Jan 6, 2027
    const events: Array<[string, string, string, string, number, string]> = [
      ['evt-1', 'Morning run', today, '07:00', 30, 'Health'],
      ['evt-2', 'Design review', today, '10:00', 60, 'Work'],
      ['evt-3', 'Lunch with Jamie', today, '12:30', 45, 'Social'],
      ['evt-4', 'Spanish lesson', today, '18:00', 45, 'Learning'],
      ['evt-5', 'Weekly planning', addDays(today, 1), '09:00', 45, 'Work'],
      ['evt-6', 'Physio check-in', addDays(today, -1), '16:30', 30, 'Health'],
    ];

    for (const [id, title, date, start, duration, category] of events) {
      driver.run(
        `INSERT OR IGNORE INTO schedule_events
         (id, title, event_date, start_time, duration_min, category, notes, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, '', ?, ?)`,
        [id, title, date, start, duration, category, ts, ts],
      );
    }

    // Journal sample
    driver.run(
      `INSERT OR IGNORE INTO journal_entries (id, entry_date, title, body, mood, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        'jrn-1',
        today,
        'Steady start to January',
        'Focused morning block ahead. Aiming to close Tokyo flights and Deep Work chapter today.',
        'Focused',
        ts,
        ts,
      ],
    );

    // Monthly balance sample transactions
    const txns: Array<[string, string, 'income' | 'expense', number, string, string]> = [
      ['txn-1', '2027-01-01', 'income', 320000, 'Salary', 'First January payout'],
      ['txn-2', '2027-01-03', 'expense', 120000, 'Housing', 'Monthly rent'],
      ['txn-3', '2027-01-05', 'expense', 18000, 'Food', 'Groceries'],
      ['txn-4', '2027-01-06', 'expense', 6500, 'Transport', 'Metro pass'],
    ];

    for (const [id, date, type, cents, category, note] of txns) {
      driver.run(
        `INSERT OR IGNORE INTO transactions (id, txn_date, type, amount_cents, category, note, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, date, type, cents, category, note, ts, ts],
      );
    }
  });

  // Populate 6-week historical data for Insights (idempotent, never alters Jan 6 tasks/metrics)
  seedDemoHistory(driver);

  // Assign sensible categories to seeded demo tasks (idempotent)
  driver.run("UPDATE tasks SET category = 'Work' WHERE id IN ('task-1','task-4','task-ov-4') AND category = 'Personal'");
  driver.run("UPDATE tasks SET category = 'Travel' WHERE id IN ('task-2','task-5','task-ov-1') AND category = 'Personal'");
  driver.run("UPDATE tasks SET category = 'Learning' WHERE id IN ('task-3','task-ov-3') AND category = 'Personal'");
  driver.run("UPDATE tasks SET category = 'General' WHERE id = 'task-ov-2' AND category = 'Personal'");
}

/**
 * Idempotently seeds 6 calendar weeks of realistic historical records for Alex's Demo DB
 * covering Nov 29, 2026 through Jan 5, 2027 (keeping ALL Jan 6 / Phase 2 invariants intact!).
 * All past tasks are marked completed=1 so overdueCount remains strictly 4 (task-ov-1..4).
 */
export function seedDemoHistory(driver: SyncSqlDriver): void {
  const marker = driver.get<{ cnt: number }>(
    "SELECT COUNT(*) AS cnt FROM tasks WHERE id LIKE 'hist-task-%'",
  );
  if (marker && marker.cnt > 0) return;

  const ts = nowLocalTimestamp();
  const anchor = DEMO_ANCHOR_DATE; // Wed Jan 6, 2027

  driver.transaction(() => {
    // 1. Historical completed tasks for 5 prior weeks + early current week (Sun Jan 3 - Tue Jan 5)
    //    Starts at Sun Nov 29, 2026 (offset -38) through Tue Jan 5 (offset -1).
    const taskTitles = [
      'Draft weekly plan',
      'Clear inbox zero',
      'Deep work block',
      'Review sprint notes',
      'Prep client update',
      'Organize reading notes',
      'Update travel budget',
      'Stretch & mobility',
    ];

    for (let offset = -38; offset <= -1; offset += 1) {
      const date = addDays(anchor, offset);
      // Gradually improving volume across 6 weeks
      const count = offset >= -7 ? 2 : offset >= -21 ? 2 : 1;
      for (let i = 0; i < count; i += 1) {
        const id = `hist-task-${offset}-${i}`;
        const title = taskTitles[(Math.abs(offset) * 3 + i) % taskTitles.length];
        const goalId = i === 0 && offset % 3 === 0 ? 'goal-japan' : i === 1 && offset % 4 === 0 ? 'goal-books' : null;
        driver.run(
          `INSERT OR IGNORE INTO tasks
           (id, title, scheduled_date, due_date, priority, is_top_three, goal_id, completed, completed_at, sort_order, created_at, updated_at)
           VALUES (?, ?, ?, ?, 0, 0, ?, 1, ?, ?, ?, ?)`,
          [id, title, date, date, goalId, `${date}T17:00:00.000Z`, 20 + i, ts, ts],
        );
      }
    }

    // 2. Historical habit completions strictly prior to Dec 31, 2026 (offset -38 to -7)
    //    Creates a realistic upward 6-week completion trend (~48% -> ~58% -> ~66% -> ~72% -> ~78% -> ~85%+).
    const habitIds = ['hab-water', 'hab-move', 'hab-read', 'hab-journal'];
    for (let offset = -38; offset <= -7; offset += 1) {
      const date = addDays(anchor, offset);
      const weekIdx = Math.floor((offset + 38) / 7); // 0..4
      habitIds.forEach((habId, hIdx) => {
        // Deterministic pseudo-pattern that rises steadily with weekIdx
        const score = (Math.abs(offset * 7 + hIdx * 11) % 10);
        const threshold = 4 + weekIdx; // week 0 ~40-50%, week 4 ~80-90%
        if (score < threshold) {
          driver.run(
            `INSERT OR IGNORE INTO habit_logs (habit_id, log_date, completed, source, updated_at)
             VALUES (?, ?, 1, 'manual', ?)`,
            [habId, date, ts],
          );
        }
      });
    }

    // 3. Historical daily_metrics strictly prior to Dec 31, 2026 (offset -38 to -7)
    for (let offset = -38; offset <= -7; offset += 1) {
      const date = addDays(anchor, offset);
      const water = 5 + (Math.abs(offset) % 4); // 5..8 glasses
      const sleep = Number((6.5 + (Math.abs(offset * 3) % 5) * 0.3).toFixed(1)); // 6.5..7.7 h
      const move = 15 + (Math.abs(offset * 5) % 5) * 5; // 15..35 min
      driver.run(
        `INSERT OR IGNORE INTO daily_metrics (log_date, water_glasses, sleep_hours, move_minutes, updated_at)
         VALUES (?, ?, ?, ?, ?)`,
        [date, water, sleep, move, ts],
      );
    }

    // 4. Historical journal entries across 6 weeks + 1 on Sun Jan 3 (so current week has Jan 3 + Jan 6 = 2/4 = 50%!)
    const journalOffsets = [-36, -32, -27, -23, -19, -15, -12, -9, -6, -4, -3];
    for (const offset of journalOffsets) {
      const date = addDays(anchor, offset);
      driver.run(
        `INSERT OR IGNORE INTO journal_entries (id, entry_date, title, body, mood, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'Reflective', ?, ?)`,
        [
          `hist-jrn-${offset}`,
          date,
          'Evening check-in',
          'Reviewed daily priorities and captured takeaways for tomorrow.',
          ts,
          ts,
        ],
      );
    }

    // 5. Completed focus sessions across the 6 weeks (including current week Sun-Wed)
    const focusOffsets: Array<[number, string, number]> = [
      [-34, 'Year-end planning', 45],
      [-26, 'Portfolio cleanup', 50],
      [-20, 'Japan research', 30],
      [-14, 'Deep Work Ch.1', 40],
      [-8, 'Budget review', 25],
      [-5, 'Deep Work Ch.2', 45],
      [-3, 'Design prep', 50],
      [-2, 'Itinerary draft', 35],
      [-1, 'Slide deck review', 40],
    ];
    for (const [offset, label, dur] of focusOffsets) {
      const date = addDays(anchor, offset);
      const startedAt = `${date}T09:00:00.000Z`;
      const endsAt = `${date}T09:${String(dur).padStart(2, '0')}:00.000Z`;
      driver.run(
        `INSERT OR IGNORE INTO focus_sessions
         (id, task_id, label, duration_min, started_at, ends_at, completed_at, status, created_at, updated_at)
         VALUES (?, NULL, ?, ?, ?, ?, ?, 'completed', ?, ?)`,
        [`hist-foc-${offset}`, label, dur, startedAt, endsAt, endsAt, ts, ts],
      );
    }
  });
}
