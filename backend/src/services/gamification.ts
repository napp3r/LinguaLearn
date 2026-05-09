import { db } from '../db';

const today = () => new Date().toISOString().slice(0, 10);

const ACHIEVEMENT_RULES: { code: string; check: (s: Stats) => boolean }[] = [
  { code: 'week_streak', check: s => s.streak >= 7 },
  { code: 'vocab_50',    check: s => s.wordsLearned >= 50 },
  { code: 'vocab_100',   check: s => s.wordsLearned >= 100 },
  { code: 'lessons_5',   check: s => s.lessonsCompleted >= 5 },
  { code: 'lessons_10',  check: s => s.lessonsCompleted >= 10 },
  { code: 'xp_500',      check: s => s.xp >= 500 },
];

interface Stats {
  xp: number;
  streak: number;
  wordsLearned: number;
  lessonsCompleted: number;
}

/**
 * Apply XP delta to the user with daily-progress rollover and a streak update
 * keyed on UTC date. Returns awarded achievement codes (if any) so the API can
 * surface them to the client.
 */
export function awardXp(userId: string, amount: number): string[] {
  const t = today();
  const tx = db.transaction(() => {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId) as
      | { xp: number; streak: number; daily_progress: number; daily_progress_date: string | null; last_active_date: string | null }
      | undefined;
    if (!user) throw new Error('user_not_found');

    const sameDay = user.daily_progress_date === t;
    const newDailyProgress = (sameDay ? user.daily_progress : 0) + amount;

    let newStreak = user.streak;
    if (user.last_active_date !== t) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      newStreak = user.last_active_date === yesterday ? user.streak + 1 : 1;
    }

    db.prepare(
      `UPDATE users SET xp = xp + ?, daily_progress = ?, daily_progress_date = ?,
       streak = ?, last_active_date = ? WHERE id = ?`
    ).run(amount, newDailyProgress, t, newStreak, t, userId);
  });
  tx();
  return checkAchievements(userId);
}

export function checkAchievements(userId: string): string[] {
  const stats = computeStats(userId);
  const existing = new Set(
    (db.prepare('SELECT code FROM achievements WHERE user_id = ?').all(userId) as { code: string }[])
      .map(r => r.code)
  );
  const ins = db.prepare('INSERT OR IGNORE INTO achievements (user_id, code) VALUES (?, ?)');
  const newly: string[] = [];
  for (const rule of ACHIEVEMENT_RULES) {
    if (!existing.has(rule.code) && rule.check(stats)) {
      ins.run(userId, rule.code);
      newly.push(rule.code);
    }
  }
  return newly;
}

function computeStats(userId: string): Stats {
  const u = db.prepare('SELECT xp, streak FROM users WHERE id = ?').get(userId) as { xp: number; streak: number };
  const lessonsCompleted = (db.prepare('SELECT COUNT(*) AS c FROM lesson_completions WHERE user_id = ?').get(userId) as { c: number }).c;
  const wordsLearned = (db
    .prepare(
      `SELECT COUNT(DISTINCT w.id) AS c
       FROM words w JOIN lesson_completions lc ON lc.lesson_id = w.lesson_id
       WHERE lc.user_id = ?`
    )
    .get(userId) as { c: number }).c;
  return { xp: u.xp, streak: u.streak, wordsLearned, lessonsCompleted };
}
