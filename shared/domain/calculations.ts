/**
 * Pure domain calculations for MURAIKO.
 *
 * Confirmed against LifePilot 2027 reference video:
 *   dayPlanPercent = round((doneTasks + doneHabits) / (totalTasks + totalHabits) * 100)
 *   Verified points: 5/9=56%, 6/9=67%, 7/9=78%, 8/9=89%, 9/9=100%
 *
 * INFERRED (not explicitly shown in video):
 *   lifeScore weighting combines Plan %, Move ratio, Sleep ratio, and Water ratio
 *   into a 0..100 integer score tuned to match the reference range (68 -> 94).
 */

export interface DayPlanInput {
  doneTasks: number;
  totalTasks: number;
  doneHabits: number;
  totalHabits: number;
}

export function computeDayPlan(input: DayPlanInput): {
  done: number;
  total: number;
  percent: number;
} {
  const done = Math.max(0, input.doneTasks + input.doneHabits);
  const total = Math.max(0, input.totalTasks + input.totalHabits);
  if (total === 0) {
    return { done: 0, total: 0, percent: 0 };
  }
  const clampedDone = Math.min(done, total);
  return {
    done: clampedDone,
    total,
    percent: Math.round((clampedDone / total) * 100),
  };
}

export interface LifeScoreWeights {
  plan: number;
  move: number;
  sleep: number;
  water: number;
}

export const DEFAULT_LIFE_SCORE_WEIGHTS: LifeScoreWeights = {
  plan: 40,
  move: 28,
  sleep: 18,
  water: 14,
};

export interface LifeScoreInput {
  dayPlanPercent: number;
  waterGlasses: number;
  waterGoalGlasses: number;
  moveMinutes: number;
  moveGoalMinutes: number;
  sleepHours: number | null;
  sleepGoalHours: number;
}

function ratio(value: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.max(0, Math.min(1, value / goal));
}

export function computeLifeScore(
  input: LifeScoreInput,
  weights: LifeScoreWeights = DEFAULT_LIFE_SCORE_WEIGHTS,
): number {
  const planScore = ratio(input.dayPlanPercent, 100) * weights.plan;
  const moveScore = ratio(input.moveMinutes, input.moveGoalMinutes) * weights.move;
  const sleepScore = ratio(input.sleepHours ?? 0, input.sleepGoalHours) * weights.sleep;
  const waterScore = ratio(input.waterGlasses, input.waterGoalGlasses) * weights.water;

  return Math.round(Math.max(0, Math.min(100, planScore + moveScore + sleepScore + waterScore)));
}

export function getInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return 'ME';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
