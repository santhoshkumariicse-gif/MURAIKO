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
    return;
  }

  const ts = nowLocalTimestamp();
  const today = DEMO_ANCHOR_DATE;

  driver.transaction(() => {
    seedDefaultSettings(driver, 'Alex', 'AM');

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
}
