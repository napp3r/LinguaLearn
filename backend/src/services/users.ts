import { db } from '../db';

export interface UserRow {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  level: string | null;
  xp: number;
  streak: number;
  daily_goal: number;
  daily_progress: number;
  daily_progress_date: string | null;
  last_active_date: string | null;
  role: 'learner' | 'admin';
  created_at: string;
}

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  level: string | null;
  xp: number;
  streak: number;
  dailyGoal: number;
  dailyProgress: number;
  wordsLearned: number;
  lessonsCompleted: number;
  achievements: string[];
  joinDate: string;
  role: 'learner' | 'admin';
}

const today = () => new Date().toISOString().slice(0, 10);

export function getUserById(id: string): UserRow | undefined {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
}

export function getUserByEmail(email: string): UserRow | undefined {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined;
}

export function toPublic(row: UserRow): PublicUser {
  const wordsLearned = (db
    .prepare(
      `SELECT COUNT(DISTINCT w.id) AS c
       FROM words w
       JOIN lesson_completions lc ON lc.lesson_id = w.lesson_id
       WHERE lc.user_id = ?`
    )
    .get(row.id) as { c: number }).c;

  const lessonsCompleted = (db
    .prepare('SELECT COUNT(*) AS c FROM lesson_completions WHERE user_id = ?')
    .get(row.id) as { c: number }).c;

  const achievements = (db
    .prepare('SELECT code FROM achievements WHERE user_id = ?')
    .all(row.id) as { code: string }[]).map(r => r.code);

  // Daily progress resets at UTC midnight on read so the dashboard never
  // shows stale numbers from a previous day.
  const dailyProgress = row.daily_progress_date === today() ? row.daily_progress : 0;

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    level: row.level,
    xp: row.xp,
    streak: row.streak,
    dailyGoal: row.daily_goal,
    dailyProgress,
    wordsLearned,
    lessonsCompleted,
    achievements,
    joinDate: row.created_at.slice(0, 10),
    role: row.role,
  };
}
