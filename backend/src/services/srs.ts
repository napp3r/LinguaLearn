// SuperMemo SM-2 spaced-repetition algorithm.
// Quality grades from the client are mapped:
//   again -> 2, hard -> 3, good -> 4, easy -> 5

export type SrsGrade = 'again' | 'hard' | 'good' | 'easy';

const GRADE_TO_Q: Record<SrsGrade, number> = { again: 2, hard: 3, good: 4, easy: 5 };

export interface SrsState {
  ef: number;
  intervalDays: number;
  repetitions: number;
}

export function nextState(prev: SrsState, grade: SrsGrade): SrsState {
  const q = GRADE_TO_Q[grade];
  let { ef, intervalDays, repetitions } = prev;

  if (q < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    repetitions += 1;
    if (repetitions === 1) intervalDays = 1;
    else if (repetitions === 2) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * ef);
    ef = Math.max(1.3, ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  }

  return { ef, intervalDays, repetitions };
}

export function addDaysIso(iso: string, days: number): string {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
