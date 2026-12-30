/**
 * Local calendar date helpers using YYYY-MM-DD strings.
 * Avoids UTC midnight shift bugs inherent in Date.toISOString().slice(0, 10).
 */

export function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function addDays(isoDate: string, delta: number): string {
  const dt = parseLocalDate(isoDate);
  dt.setDate(dt.getDate() + delta);
  return formatLocalDate(dt);
}

/** Returns 7 local YYYY-MM-DD strings ending on `endDate` (inclusive). */
export function getRollingSevenDays(endDate: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(endDate, i - 6));
}

/** Returns the 7 local YYYY-MM-DD strings for the calendar week containing `isoDate`. */
export function getCalendarWeek(isoDate: string, weekStartsOn: 0 | 1 = 0): string[] {
  const dt = parseLocalDate(isoDate);
  const dow = dt.getDay();
  const diff = (dow - weekStartsOn + 7) % 7;
  const start = addDays(isoDate, -diff);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function getMonthPrefix(isoDate: string): string {
  return isoDate.slice(0, 7);
}

const WEEKDAY_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;
const WEEKDAY_SINGLE = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

export function getWeekdayShort(isoDate: string): string {
  return WEEKDAY_SHORT[parseLocalDate(isoDate).getDay()];
}

export function getWeekdaySingle(isoDate: string): string {
  return WEEKDAY_SINGLE[parseLocalDate(isoDate).getDay()];
}

export function formatReadableDate(isoDate: string): string {
  const dt = parseLocalDate(isoDate);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(dt);
}

export function nowLocalTimestamp(): string {
  return new Date().toISOString();
}
