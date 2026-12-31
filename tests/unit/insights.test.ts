import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { DatabaseManager } from '../../electron/db/databaseManager';
import { getInsightsSnapshot } from '../../electron/services/insightsService';
import { getTodaySnapshot } from '../../electron/services/todayService';
import { DEMO_ANCHOR_DATE, seedDemoHistory } from '../../shared/db/seedDemo';
import { addDays } from '../../shared/dates';
import { translate } from '../../src/i18n/translations';

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'muraiko-p3-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop()!, { recursive: true, force: true });
  }
});

describe('Phase 3 Insights analytics engine & historical demo seed', () => {
  it('computes current week across year boundary with future days excluded', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'demo');
    try {
      const snap = getInsightsSnapshot(mgr, DEMO_ANCHOR_DATE, DEMO_ANCHOR_DATE);
      expect(snap.weekStart).toBe('2027-01-03');
      expect(snap.weekEnd).toBe('2027-01-09');
      expect(snap.isCurrentWeek).toBe(true);
      expect(snap.futureDaysExcluded).toBe(true);

      // Sun..Wed elapsed, Thu..Sat future
      const days = snap.planCompletion.days;
      expect(days).toHaveLength(7);
      expect(days.slice(0, 4).every((d) => !d.isFuture && d.total > 0)).toBe(true);
      expect(days.slice(4).every((d) => d.isFuture && d.percent === null)).toBe(true);

      // Last full week crosses Dec 2026 -> Jan 2027 cleanly
      expect(snap.lastFullWeek.weekStart).toBe('2026-12-27');
      expect(snap.lastFullWeek.weekEnd).toBe('2027-01-02');
      expect(snap.lastFullWeek.total).toBeGreaterThan(0);
      expect(snap.lastFullWeek.percent).not.toBeNull();
    } finally {
      mgr.closeAll();
    }
  });

  it('aggregates 6-week completion trend, 6 radar dimensions, highlights and focus sessions', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'demo');
    try {
      const snap = getInsightsSnapshot(mgr, DEMO_ANCHOR_DATE, DEMO_ANCHOR_DATE);
      expect(snap.hasAnyData).toBe(true);
      expect(snap.trend).toHaveLength(6);
      expect(snap.trend[0].weekStart).toBe('2026-11-29');
      expect(snap.trend[5].weekStart).toBe('2027-01-03');
      expect(snap.trend.every((w) => w.total > 0 && w.percent !== null)).toBe(true);

      // All 6 radar dimensions present and grounded in [0..100]
      expect(snap.lifeAreas.map((a) => a.key)).toEqual([
        'tasks',
        'habits',
        'move',
        'sleep',
        'goals',
        'journal',
      ]);
      for (const area of snap.lifeAreas) {
        expect(area.percent).not.toBeNull();
        expect(area.percent!).toBeGreaterThanOrEqual(0);
        expect(area.percent!).toBeLessThanOrEqual(100);
      }
      // Demo week Jan 3 & Jan 6 have journal entries -> 2 / 4 elapsed days = 50%
      const journalAxis = snap.lifeAreas.find((a) => a.key === 'journal')!;
      expect(journalAxis.percent).toBe(50);

      // Highlights derived from SQLite (3 items)
      expect(snap.highlights).toHaveLength(3);
      expect(snap.highlights.map((h) => h.number)).toEqual(['01', '02', '03']);

      // Weekly brief includes real demo focus sessions (Jan 3, 4, 5)
      expect(snap.weeklyBrief.focusSessions).toBe(3);
      expect(snap.weeklyBrief.focusMinutes).toBe(125);
    } finally {
      mgr.closeAll();
    }
  });

  it('navigates to previous week across month/year boundary without future days', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'demo');
    try {
      const prevAnchor = addDays(DEMO_ANCHOR_DATE, -7);
      const snap = getInsightsSnapshot(mgr, prevAnchor, DEMO_ANCHOR_DATE);
      expect(snap.weekStart).toBe('2026-12-27');
      expect(snap.weekEnd).toBe('2027-01-02');
      expect(snap.isCurrentWeek).toBe(false);
      expect(snap.futureDaysExcluded).toBe(false);
      expect(snap.planCompletion.days.every((d) => !d.isFuture)).toBe(true);
    } finally {
      mgr.closeAll();
    }
  });

  it('keeps empty Personal workspace completely empty with zero fabricated analytics', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'personal');
    try {
      const snap = getInsightsSnapshot(mgr, DEMO_ANCHOR_DATE, DEMO_ANCHOR_DATE);
      expect(snap.workspace).toBe('personal');
      expect(snap.hasAnyData).toBe(false);
      expect(snap.planCompletion.percent).toBeNull();
      expect(snap.planCompletion.deltaVsLastWeekPts).toBeNull();
      expect(snap.lastFullWeek.percent).toBeNull();
      expect(snap.lifeAreas.every((a) => a.percent === null)).toBe(true);
      expect(snap.trend.every((w) => w.percent === null)).toBe(true);
      expect(snap.highlights).toHaveLength(0);
      expect(snap.weeklyBrief.focusSessions).toBe(0);

      // Tamil labels exist
      expect(translate('ta', 'insights.title')).toBe('பகுப்பாய்வு');
      expect(translate('ta', 'insights.localData')).toBe('உள்ளூர் தரவு');
    } finally {
      mgr.closeAll();
    }
  });

  it('keeps seedDemoHistory idempotent and preserves all Phase 2 Today invariants', () => {
    const dir = makeTempDir();
    const mgr = new DatabaseManager(dir, 'demo');
    try {
      const countBefore = mgr
        .getDriver('demo')
        .get<{ cnt: number }>('SELECT COUNT(*) AS cnt FROM tasks')!.cnt;
      seedDemoHistory(mgr.getDriver('demo'));
      const countAfter = mgr
        .getDriver('demo')
        .get<{ cnt: number }>('SELECT COUNT(*) AS cnt FROM tasks')!.cnt;
      expect(countAfter).toBe(countBefore);

      const todaySnap = getTodaySnapshot(mgr, DEMO_ANCHOR_DATE);
      expect(todaySnap.tasks.open).toHaveLength(3);
      expect(todaySnap.tasks.done).toHaveLength(2);
      expect(todaySnap.tasks.overdueCount).toBe(4);
      expect(todaySnap.habitsDoneToday).toBe(3);
      expect(todaySnap.dayPlan).toEqual({ done: 5, total: 9, percent: 56 });
      expect(todaySnap.metrics.waterGlasses).toBe(5);
      expect(todaySnap.metrics.sleepHours).toBe(7.5);
      expect(todaySnap.metrics.moveMinutes).toBe(20);
    } finally {
      mgr.closeAll();
    }
  });
});
