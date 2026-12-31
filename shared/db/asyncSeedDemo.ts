import type { SqlDriver } from '../platform/adapter';
import { addDays, nowLocalTimestamp } from '../dates';
import { DEMO_ANCHOR_DATE } from './seedDemo';

async function seedDefaultSettingsAsync(
  driver: SqlDriver,
  userName: string,
  userInitials: string,
): Promise<void> {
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
    await driver.run(
      'INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)',
      [key, JSON.stringify(value), ts],
    );
  }
}

/**
 * Seeds the clean personal workspace (strictly NO "Alex" demo data).
 */
export async function seedAsyncPersonalWorkspace(driver: SqlDriver): Promise<void> {
  await driver.transaction(async () => {
    await seedDefaultSettingsAsync(driver, '', 'ME');
    const ts = nowLocalTimestamp();
    const personalExtras: Array<[string, unknown]> = [
      ['onboardingCompleted', false],
      ['privacyPolicyAcceptedVersion', null],
      ['privacyPolicyAcceptedAt', null],
    ];
    for (const [key, value] of personalExtras) {
      await driver.run(
        'INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)',
        [key, JSON.stringify(value), ts],
      );
    }
  });
}

/**
 * Async parity seeding for the isolated Demo workspace matching Windows Electron:
 *   - User: "Alex" (exclusively in Demo DB)
 *   - Anchor: 2027-01-06 (Wed)
 *   - Open 3 / Done 2 (+ 4 overdue), Habits 3/4, Day plan 5/9 = 56%
 */
export async function seedAsyncDemoWorkspace(driver: SqlDriver): Promise<void> {
  const existing = await driver.get<{ cnt: number }>('SELECT COUNT(*) AS cnt FROM tasks');
  if (existing && existing.cnt > 0) {
    await seedDefaultSettingsAsync(driver, 'Alex', 'AM');
    await driver.run(
      'INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)',
      ['onboardingCompleted', JSON.stringify(true), nowLocalTimestamp()],
    );
    await seedAsyncDemoHistory(driver);
    return;
  }

  const ts = nowLocalTimestamp();
  const today = DEMO_ANCHOR_DATE;

  await driver.transaction(async () => {
    await seedDefaultSettingsAsync(driver, 'Alex', 'AM');
    await driver.run(
      'INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)',
      ['onboardingCompleted', JSON.stringify(true), ts],
    );

    const goals = [
      ['goal-japan', 'Trip to Japan', 'Plan flights, itinerary, and budget', 'Travel', 100, 85, '%', 85, '2027-04-15', 0],
      ['goal-books', 'Read 24 books', 'Two books each month in 2027', 'Learning', 24, 3, 'books', 13, '2027-12-31', 1],
      ['goal-run', 'Run 100 km', 'Build consistent endurance base', 'Health', 100, 63, 'km', 63, '2027-03-31', 2],
    ] as const;

    for (const g of goals) {
      await driver.run(
        `INSERT OR IGNORE INTO goals
         (id, title, description, category, target_value, current_value, unit, manual_percent, target_date, status, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?)`,
        [...g, ts, ts],
      );
    }

    const todayTasks: Array<[string, string, number, string | null, number, string | null]> = [
      ['task-1', 'Review project timeline', 1, null, 0, null],
      ['task-2', 'Book flights to Tokyo', 1, 'goal-japan', 0, null],
      ['task-3', 'Chapter 3 of Deep Work', 0, 'goal-books', 0, null],
      ['task-4', 'Prepare design review slides', 1, null, 1, ts],
      ['task-5', 'Confirm itinerary draft', 0, 'goal-japan', 1, ts],
    ];

    for (let idx = 0; idx < todayTasks.length; idx += 1) {
      const [id, title, topThree, goalId, completed, completedAt] = todayTasks[idx];
      await driver.run(
        `INSERT OR IGNORE INTO tasks
         (id, title, scheduled_date, due_date, priority, is_top_three, goal_id, completed, completed_at, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, title, today, today, topThree ? 1 : 0, topThree, goalId, completed, completedAt, idx, ts, ts],
      );
    }

    const overdue = [
      ['task-ov-1', 'Renew passport photo', addDays(today, -3)],
      ['task-ov-2', 'Log December expenses', addDays(today, -4)],
      ['task-ov-3', 'Return library book', addDays(today, -2)],
      ['task-ov-4', 'Archive 2026 notes', addDays(today, -5)],
    ] as const;

    for (let idx = 0; idx < overdue.length; idx += 1) {
      const [id, title, due] = overdue[idx];
      await driver.run(
        `INSERT OR IGNORE INTO tasks
         (id, title, scheduled_date, due_date, completed, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, 0, ?, ?, ?)`,
        [id, title, due, due, 10 + idx, ts, ts],
      );
    }

    const habits: Array<[string, string, string | null, number | null, number]> = [
      ['hab-water', 'Drink water', 'water', 8, 0],
      ['hab-move', 'Move for 30 min', 'move', 30, 1],
      ['hab-read', 'Read 10 pages', null, null, 2],
      ['hab-journal', 'Write in journal', 'journal', 1, 3],
    ];

    for (const [id, title, linked, threshold, order] of habits) {
      await driver.run(
        `INSERT OR IGNORE INTO habits
         (id, title, linked_metric, target_threshold, active, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, 1, ?, ?, ?)`,
        [id, title, linked, threshold, order, ts, ts],
      );
    }

    const logPattern: Record<string, number[]> = {
      'hab-water': [1, 1, 1, 1, 1, 1, 1],
      'hab-move': [1, 0, 1, 1, 1, 0, 0],
      'hab-read': [1, 1, 0, 1, 1, 1, 1],
      'hab-journal': [0, 1, 1, 1, 0, 1, 1],
    };

    for (const [habitId, pattern] of Object.entries(logPattern)) {
      for (let idx = 0; idx < pattern.length; idx += 1) {
        const logDate = addDays(today, idx - 6);
        if (pattern[idx]) {
          await driver.run(
            `INSERT OR IGNORE INTO habit_logs (habit_id, log_date, completed, source, updated_at)
             VALUES (?, ?, 1, 'manual', ?)`,
            [habitId, logDate, ts],
          );
        }
      }
    }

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
      await driver.run(
        `INSERT OR IGNORE INTO daily_metrics (log_date, water_glasses, sleep_hours, move_minutes, updated_at)
         VALUES (?, ?, ?, ?, ?)`,
        [addDays(today, offset), water, sleep, move, ts],
      );
    }

    const events: Array<[string, string, string, string, number, string]> = [
      ['evt-1', 'Morning run', today, '07:00', 30, 'Health'],
      ['evt-2', 'Design review', today, '10:00', 60, 'Work'],
      ['evt-3', 'Lunch with Jamie', today, '12:30', 45, 'Social'],
      ['evt-4', 'Spanish lesson', today, '18:00', 45, 'Learning'],
      ['evt-5', 'Weekly planning', addDays(today, 1), '09:00', 45, 'Work'],
      ['evt-6', 'Physio check-in', addDays(today, -1), '16:30', 30, 'Health'],
    ];

    for (const [id, title, date, start, duration, category] of events) {
      await driver.run(
        `INSERT OR IGNORE INTO schedule_events
         (id, title, event_date, start_time, duration_min, category, notes, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, '', ?, ?)`,
        [id, title, date, start, duration, category, ts, ts],
      );
    }

    await driver.run(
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

    const txns: Array<[string, string, 'income' | 'expense', number, string, string]> = [
      ['txn-1', '2027-01-01', 'income', 320000, 'Salary', 'First January payout'],
      ['txn-2', '2027-01-03', 'expense', 120000, 'Housing', 'Monthly rent'],
      ['txn-3', '2027-01-05', 'expense', 18000, 'Food', 'Groceries'],
      ['txn-4', '2027-01-06', 'expense', 6500, 'Transport', 'Metro pass'],
    ];

    for (const [id, date, type, cents, category, note] of txns) {
      await driver.run(
        `INSERT OR IGNORE INTO transactions (id, txn_date, type, amount_cents, category, note, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, date, type, cents, category, note, ts, ts],
      );
    }
  });

  await seedAsyncDemoHistory(driver);

  await driver.run("UPDATE tasks SET category = 'Work' WHERE id IN ('task-1','task-4','task-ov-4') AND category = 'Personal'");
  await driver.run("UPDATE tasks SET category = 'Travel' WHERE id IN ('task-2','task-5','task-ov-1') AND category = 'Personal'");
  await driver.run("UPDATE tasks SET category = 'Learning' WHERE id IN ('task-3','task-ov-3') AND category = 'Personal'");
  await driver.run("UPDATE tasks SET category = 'General' WHERE id = 'task-ov-2' AND category = 'Personal'");
}

export async function seedAsyncDemoHistory(driver: SqlDriver): Promise<void> {
  const marker = await driver.get<{ cnt: number }>(
    "SELECT COUNT(*) AS cnt FROM tasks WHERE id LIKE 'hist-task-%'",
  );
  if (marker && marker.cnt > 0) return;

  const ts = nowLocalTimestamp();
  const anchor = DEMO_ANCHOR_DATE;

  await driver.transaction(async () => {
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
      const count = offset >= -7 ? 2 : offset >= -21 ? 2 : 1;
      for (let i = 0; i < count; i += 1) {
        const id = `hist-task-${offset}-${i}`;
        const title = taskTitles[(Math.abs(offset) * 3 + i) % taskTitles.length];
        const goalId =
          i === 0 && offset % 3 === 0 ? 'goal-japan' : i === 1 && offset % 4 === 0 ? 'goal-books' : null;
        await driver.run(
          `INSERT OR IGNORE INTO tasks
           (id, title, scheduled_date, due_date, priority, is_top_three, goal_id, completed, completed_at, sort_order, created_at, updated_at)
           VALUES (?, ?, ?, ?, 0, 0, ?, 1, ?, ?, ?, ?)`,
          [id, title, date, date, goalId, `${date}T17:00:00.000Z`, 20 + i, ts, ts],
        );
      }
    }

    const habitIds = ['hab-water', 'hab-move', 'hab-read', 'hab-journal'];
    for (let offset = -38; offset <= -7; offset += 1) {
      const date = addDays(anchor, offset);
      const weekIdx = Math.floor((offset + 38) / 7);
      for (let hIdx = 0; hIdx < habitIds.length; hIdx += 1) {
        const habId = habitIds[hIdx];
        const score = Math.abs(offset * 7 + hIdx * 11) % 10;
        const threshold = 4 + weekIdx;
        if (score < threshold) {
          await driver.run(
            `INSERT OR IGNORE INTO habit_logs (habit_id, log_date, completed, source, updated_at)
             VALUES (?, ?, 1, 'manual', ?)`,
            [habId, date, ts],
          );
        }
      }
    }

    for (let offset = -38; offset <= -7; offset += 1) {
      const date = addDays(anchor, offset);
      const water = 5 + (Math.abs(offset) % 4);
      const sleep = Number((6.5 + (Math.abs(offset * 3) % 5) * 0.3).toFixed(1));
      const move = 15 + (Math.abs(offset * 5) % 5) * 5;
      await driver.run(
        `INSERT OR IGNORE INTO daily_metrics (log_date, water_glasses, sleep_hours, move_minutes, updated_at)
         VALUES (?, ?, ?, ?, ?)`,
        [date, water, sleep, move, ts],
      );
    }

    const journalOffsets = [-36, -32, -27, -23, -19, -15, -12, -9, -6, -4, -3];
    for (const offset of journalOffsets) {
      const date = addDays(anchor, offset);
      await driver.run(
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
      await driver.run(
        `INSERT OR IGNORE INTO focus_sessions
         (id, task_id, label, duration_min, started_at, ends_at, completed_at, status, created_at, updated_at)
         VALUES (?, NULL, ?, ?, ?, ?, ?, 'completed', ?, ?)`,
        [`hist-foc-${offset}`, label, dur, startedAt, endsAt, endsAt, ts, ts],
      );
    }
  });
}
