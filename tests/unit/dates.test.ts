import { describe, expect, it } from 'vitest';
import { addDays, getCalendarWeek, getRollingSevenDays, parseLocalDate, formatLocalDate } from '../../shared/dates';

describe('shared/dates', () => {
  it('round-trips local YYYY-MM-DD without UTC drift', () => {
    const dt = parseLocalDate('2027-01-06');
    expect(formatLocalDate(dt)).toBe('2027-01-06');
  });

  it('adds and subtracts days across year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-01-06', -6)).toBe('2026-12-31');
  });

  it('computes 7 rolling days ending on anchor date (Dec 31 -> Jan 6)', () => {
    const days = getRollingSevenDays('2027-01-06');
    expect(days).toHaveLength(7);
    expect(days[0]).toBe('2026-12-31');
    expect(days[6]).toBe('2027-01-06');
  });

  it('computes Sunday-start calendar week containing Wed Jan 6, 2027', () => {
    const week = getCalendarWeek('2027-01-06', 0);
    expect(week[0]).toBe('2027-01-03');
    expect(week[3]).toBe('2027-01-06');
    expect(week[6]).toBe('2027-01-09');
  });
});
