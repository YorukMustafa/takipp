import type { DateKey, NutritionDayLog } from '../data/types';

export function toDateKey(date: Date = new Date()): DateKey {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function shiftDateKey(key: DateKey, deltaDays: number): DateKey {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + deltaDays);
  return toDateKey(d);
}

export function formatTurkishDate(key: DateKey): string {
  const d = parseDateKey(key);
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    weekday: 'short',
  }).format(d);
}

export function formatShortTurkishDate(key: DateKey): string {
  const d = parseDateKey(key);
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'short',
  }).format(d);
}

export function formatTurkishMonth(key: DateKey): string {
  const d = parseDateKey(key);
  return new Intl.DateTimeFormat('tr-TR', {
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function getMonthPrefix(key: DateKey): string {
  return key.slice(0, 7); // YYYY-MM
}

export const TURKISH_WEEKDAYS_SHORT = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'] as const;

/**
 * Returns the 7 DateKeys (Monday -> Sunday) for the week containing `anchorDate`.
 */
export function getWeekDateKeys(anchorDate: DateKey): DateKey[] {
  const d = parseDateKey(anchorDate);
  const jsDay = d.getDay(); // 0 = Sun, 1 = Mon, ...
  const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
  const monday = new Date(d);
  monday.setDate(d.getDate() + mondayOffset);
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    return toDateKey(day);
  });
}

/**
 * Calculates the current "No Sugar / Junk Food" streak in days.
 * Counts consecutive checked days ending at `anchorDate` (or `anchorDate - 1`
 * if `anchorDate` has not yet been checked, so the user's active streak stays visible).
 */
export function calculateNoSugarStreak(
  nutritionDays: Record<DateKey, NutritionDayLog>,
  anchorDate: DateKey,
): number {
  let cursor = anchorDate;
  if (!nutritionDays[cursor]?.noSugarJunk) {
    const yesterday = shiftDateKey(anchorDate, -1);
    if (!nutritionDays[yesterday]?.noSugarJunk) {
      return 0;
    }
    cursor = yesterday;
  }

  let streak = 0;
  while (nutritionDays[cursor]?.noSugarJunk) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}

export function calculateHabitStreak(
  habitLogs: Record<DateKey, string[]>,
  habitId: string,
  anchorDate: DateKey,
): number {
  let cursor = anchorDate;
  if (!habitLogs[cursor]?.includes(habitId)) {
    const yesterday = shiftDateKey(anchorDate, -1);
    if (!habitLogs[yesterday]?.includes(habitId)) {
      return 0;
    }
    cursor = yesterday;
  }

  let streak = 0;
  while (habitLogs[cursor]?.includes(habitId)) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
