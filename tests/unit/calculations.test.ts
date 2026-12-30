import { describe, expect, it } from 'vitest';
import { computeDayPlan, computeLifeScore, getInitials } from '../../shared/domain/calculations';

describe('shared/domain/calculations', () => {
  it('matches all confirmed Day plan ring checkpoints from LifePilot 2027 video', () => {
    expect(computeDayPlan({ doneTasks: 2, totalTasks: 5, doneHabits: 3, totalHabits: 4 }).percent).toBe(56);
    expect(computeDayPlan({ doneTasks: 3, totalTasks: 5, doneHabits: 3, totalHabits: 4 }).percent).toBe(67);
    expect(computeDayPlan({ doneTasks: 4, totalTasks: 5, doneHabits: 3, totalHabits: 4 }).percent).toBe(78);
    expect(computeDayPlan({ doneTasks: 4, totalTasks: 5, doneHabits: 4, totalHabits: 4 }).percent).toBe(89);
    expect(computeDayPlan({ doneTasks: 5, totalTasks: 5, doneHabits: 4, totalHabits: 4 }).percent).toBe(100);
  });

  it('returns 0% safely when no tasks or habits exist', () => {
    expect(computeDayPlan({ doneTasks: 0, totalTasks: 0, doneHabits: 0, totalHabits: 0 })).toEqual({
      done: 0,
      total: 0,
      percent: 0,
    });
  });

  it('computes monotonically increasing inferred Life Score within 0..100', () => {
    const base = computeLifeScore({
      dayPlanPercent: 56,
      waterGlasses: 5,
      waterGoalGlasses: 8,
      moveMinutes: 20,
      moveGoalMinutes: 30,
      sleepHours: 7.5,
      sleepGoalHours: 8,
    });
    const afterMove = computeLifeScore({
      dayPlanPercent: 89,
      waterGlasses: 6,
      waterGoalGlasses: 8,
      moveMinutes: 30,
      moveGoalMinutes: 30,
      sleepHours: 7.5,
      sleepGoalHours: 8,
    });
    const complete = computeLifeScore({
      dayPlanPercent: 100,
      waterGlasses: 6,
      waterGoalGlasses: 8,
      moveMinutes: 30,
      moveGoalMinutes: 30,
      sleepHours: 7.5,
      sleepGoalHours: 8,
    });

    expect(base).toBeGreaterThan(0);
    expect(afterMove).toBeGreaterThan(base);
    expect(complete).toBeGreaterThan(afterMove);
    expect(complete).toBeLessThanOrEqual(100);
  });

  it('extracts initials cleanly', () => {
    expect(getInitials('')).toBe('ME');
    expect(getInitials('Alex Mercer')).toBe('AM');
    expect(getInitials('Muraiko')).toBe('MU');
  });
});
