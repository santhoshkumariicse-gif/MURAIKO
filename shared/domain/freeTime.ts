import type { FreeTimeSlot, ScheduleEvent } from '../types';

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(totalMin: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMin)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTime12h(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatDuration(durationMin: number): string {
  if (durationMin < 60) return `${durationMin}m`;
  const h = Math.floor(durationMin / 60);
  const m = durationMin % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

/**
 * Computes open schedule windows between `windowStartMin` (default 8:00 AM)
 * and `windowEndMin` (default 9:00 PM), merging overlapping events.
 */
export function computeFreeTimeSlots(
  events: ScheduleEvent[],
  windowStartMin = 8 * 60,
  windowEndMin = 21 * 60,
  minGapMin = 30,
): FreeTimeSlot[] {
  const intervals = events
    .map((e) => {
      const start = timeToMinutes(e.startTime);
      return { start, end: start + e.durationMin };
    })
    .filter((iv) => iv.end > windowStartMin && iv.start < windowEndMin)
    .sort((a, b) => a.start - b.start);

  const slots: FreeTimeSlot[] = [];
  let cursor = windowStartMin;

  for (const iv of intervals) {
    if (iv.start > cursor) {
      const gap = iv.start - cursor;
      if (gap >= minGapMin) {
        slots.push({
          startTime: minutesToTime(cursor),
          endTime: minutesToTime(iv.start),
          durationMin: gap,
        });
      }
    }
    if (iv.end > cursor) {
      cursor = iv.end;
    }
  }

  if (windowEndMin > cursor) {
    const gap = windowEndMin - cursor;
    if (gap >= minGapMin) {
      slots.push({
        startTime: minutesToTime(cursor),
        endTime: minutesToTime(windowEndMin),
        durationMin: gap,
      });
    }
  }

  return slots;
}
