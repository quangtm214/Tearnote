import type { Entry } from '@/db';

/**
 * Daily intensity-sum thresholds for the 5 color levels: 1–2 · 3–4 · 5–6 · 7–9 · 10+.
 * Fixed, not relative to the year, so a color means the same thing in every year.
 */
export const THRESHOLDS = [1, 3, 5, 7, 10];

/** Intensity sum → level 0–5; 0 = no Entry that day. */
export const colorLevel = (total: number) => THRESHOLDS.filter((n) => total >= n).length;

/**
 * Intensity sums as `[month 0–11][day 0–30]` for one year. Days use device local time, the same way
 * Timeline groups nights — the two screens must never disagree on a day.
 */
export function dailyTotals(entries: Entry[], year: number): number[][] {
  const totals = Array.from({ length: 12 }, () => Array<number>(31).fill(0));
  for (const e of entries) {
    const date = new Date(e.occurredAt);
    if (date.getFullYear() === year) totals[date.getMonth()][date.getDate() - 1] += e.intensity;
  }
  return totals;
}

export const LOOK_BACK_DAYS = 90;
/** Below this many Entries in the window a "pattern" is just noise, so the card shows a hint instead. */
export const LOOK_BACK_MIN = 3;
export type DayPeriod = 'night' | 'morning' | 'afternoon' | 'evening';

const topKeys = <K extends string>(counts: Map<K, number>, limit: number) =>
  [...counts].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, limit).map(([k]) => k);

/**
 * Most frequent Tags (never `unknown`) and time of day over the last LOOK_BACK_DAYS. Something counts as
 * frequent only when it repeats (≥ 2). Local time, like dailyTotals. Null when too few Entries.
 */
export function lookBack(entries: Entry[], now = Date.now()) {
  const since = now - LOOK_BACK_DAYS * 86_400_000;
  const recent = entries.filter((e) => e.occurredAt >= since && e.occurredAt <= now);
  if (recent.length < LOOK_BACK_MIN) return null;
  const tags = new Map<string, number>();
  const periods = new Map<DayPeriod, number>();
  for (const e of recent) {
    for (const id of e.tags) if (id !== 'unknown') tags.set(id, (tags.get(id) ?? 0) + 1);
    const hour = new Date(e.occurredAt).getHours();
    const p: DayPeriod = hour < 6 ? 'night' : hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
    periods.set(p, (periods.get(p) ?? 0) + 1);
  }
  return { count: recent.length, tags: topKeys(tags, 2), period: topKeys(periods, 1)[0] ?? null };
}
