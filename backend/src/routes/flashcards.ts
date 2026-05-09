import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db';
import { requireAuth } from '../middleware/auth';
import { addDaysIso, nextState, SrsGrade } from '../services/srs';
import { awardXp } from '../services/gamification';
import { getUserById, toPublic } from '../services/users';

export const flashcardsRouter = Router();

const today = () => new Date().toISOString().slice(0, 10);

interface WordRow {
  id: string;
  english: string;
  russian: string;
  example: string | null;
  level: string;
}

/**
 * Returns the deck the user should review now. Words the user has never seen
 * are mixed in alongside any cards whose SM-2 due_date is today or earlier.
 * Optional ?level=A1 narrows the deck.
 */
flashcardsRouter.get('/due', requireAuth, (req, res) => {
  const level = typeof req.query.level === 'string' ? req.query.level : null;
  const limit = Math.min(Number(req.query.limit ?? 20), 100);

  const params: (string | number)[] = [req.user!.sub, today()];
  let levelFilter = '';
  if (level) {
    levelFilter = ' AND l.level = ?';
    params.push(level);
  }
  params.push(limit);

  const rows = db
    .prepare(
      `SELECT w.id, w.english, w.russian, w.example, l.level
       FROM words w
       JOIN lessons l ON l.id = w.lesson_id
       LEFT JOIN flashcard_state fs ON fs.user_id = ? AND fs.word_id = w.id
       WHERE (fs.due_date IS NULL OR fs.due_date <= ?)${levelFilter}
       ORDER BY (fs.due_date IS NULL) DESC, fs.due_date ASC
       LIMIT ?`
    )
    .all(...params) as WordRow[];

  res.json({ words: rows });
});

const reviewBody = z.object({
  grade: z.enum(['again', 'hard', 'good', 'easy']),
});

flashcardsRouter.post('/:wordId/review', requireAuth, (req, res) => {
  const parsed = reviewBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_body' });

  const wordId = req.params.wordId;
  const word = db.prepare('SELECT id FROM words WHERE id = ?').get(wordId);
  if (!word) return res.status(404).json({ error: 'word_not_found' });

  const prev = db
    .prepare('SELECT ef, interval_days, repetitions FROM flashcard_state WHERE user_id = ? AND word_id = ?')
    .get(req.user!.sub, wordId) as { ef: number; interval_days: number; repetitions: number } | undefined;

  const updated = nextState(
    { ef: prev?.ef ?? 2.5, intervalDays: prev?.interval_days ?? 0, repetitions: prev?.repetitions ?? 0 },
    parsed.data.grade as SrsGrade
  );
  const dueDate = addDaysIso(today(), Math.max(updated.intervalDays, 1));

  db.prepare(
    `INSERT INTO flashcard_state (user_id, word_id, ef, interval_days, repetitions, due_date, last_reviewed)
     VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(user_id, word_id) DO UPDATE SET
       ef = excluded.ef,
       interval_days = excluded.interval_days,
       repetitions = excluded.repetitions,
       due_date = excluded.due_date,
       last_reviewed = excluded.last_reviewed`
  ).run(req.user!.sub, wordId, updated.ef, updated.intervalDays, updated.repetitions, dueDate);

  // Award 2 XP for a successful recall, 0 for "again" (rote rewards harm SRS).
  const xp = parsed.data.grade === 'again' ? 0 : 2;
  const newAchievements = xp > 0 ? awardXp(req.user!.sub, xp) : [];

  res.json({
    nextDueDate: dueDate,
    xpAwarded: xp,
    newAchievements,
    user: toPublic(getUserById(req.user!.sub)!),
  });
});
