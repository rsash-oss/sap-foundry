import type { Sm2State } from '../types/curriculum';

export type RecallRating = 'again' | 'hard' | 'good' | 'easy';

export function todayISO(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) + days);
  return todayISO(dt);
}

/**
 * SM-2 Spaced Repetition scheduler.
 * Quality mapping: again=1, hard=3, good=4, easy=5.
 */
export function scheduleSm2(
  prev: Sm2State | undefined,
  rating: RecallRating,
  nowISO: string = todayISO()
): Sm2State {
  const qualityMap: Record<RecallRating, number> = {
    again: 1,
    hard: 3,
    good: 4,
    easy: 5,
  };
  const q = qualityMap[rating];
  let ease = prev?.ease ?? 2.5;
  let reps = prev?.reps ?? 0;
  let interval = prev?.interval ?? 0;

  if (q < 3) {
    reps = 0;
    interval = 1;
  } else {
    if (reps === 0) {
      interval = rating === 'easy' ? 4 : rating === 'good' ? 2 : 1;
    } else if (reps === 1) {
      interval = rating === 'easy' ? 7 : rating === 'good' ? 5 : 3;
    } else {
      const mult = rating === 'hard' ? 1.2 : rating === 'easy' ? ease * 1.25 : ease;
      interval = Math.max(1, Math.round(interval * mult));
    }
    reps += 1;
  }

  ease = Math.max(1.3, Number((ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2)));

  return {
    interval,
    ease,
    reps,
    dueDate: addDaysISO(nowISO, interval),
    lastReviewed: nowISO,
  };
}

export function isDue(state: Sm2State | undefined, nowISO: string = todayISO()): boolean {
  if (!state) return false;
  return state.dueDate <= nowISO;
}
