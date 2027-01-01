import { addDays } from "@/lib/dates";

/** Days of history loaded for streaks; longer streaks display as "N+". */
export const STREAK_WINDOW_DAYS = 60;

/** Consecutive completed days ending today (or yesterday, if today is not ticked yet). */
export function currentStreak(done: ReadonlySet<string>, today: string): number {
  let day = done.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (done.has(day) && count <= STREAK_WINDOW_DAYS) {
    count += 1;
    day = addDays(day, -1);
  }
  return count;
}

export function weekDays(anyDate: string, weekStart: number): string[] {
  const weekday = new Date(`${anyDate}T00:00:00Z`).getUTCDay();
  const first = addDays(anyDate, -((weekday - weekStart + 7) % 7));
  return Array.from({ length: 7 }, (_, i) => addDays(first, i));
}
