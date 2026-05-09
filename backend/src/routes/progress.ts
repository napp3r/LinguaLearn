import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db';
import { requireAuth } from '../middleware/auth';
import { awardXp } from '../services/gamification';
import { getUserById, toPublic } from '../services/users';

export const progressRouter = Router();

const answerBody = z.object({
  exerciseId: z.string().min(1),
  answer: z.string().max(500),
});

progressRouter.post('/answer', requireAuth, (req, res) => {
  const parsed = answerBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_body' });

  const ex = db.prepare('SELECT id, correct_answer, explanation FROM exercises WHERE id = ?')
    .get(parsed.data.exerciseId) as { id: string; correct_answer: string; explanation: string | null } | undefined;
  if (!ex) return res.status(404).json({ error: 'exercise_not_found' });

  const isCorrect = parsed.data.answer.trim().toLowerCase() === ex.correct_answer.trim().toLowerCase();
  db.prepare('INSERT INTO attempts (user_id, exercise_id, is_correct, answer) VALUES (?, ?, ?, ?)')
    .run(req.user!.sub, ex.id, isCorrect ? 1 : 0, parsed.data.answer);

  res.json({
    isCorrect,
    correctAnswer: ex.correct_answer,
    explanation: ex.explanation,
  });
});

const completeBody = z.object({
  lessonId: z.string().min(1),
  correctCount: z.number().int().min(0),
  totalCount: z.number().int().min(1),
});

progressRouter.post('/complete', requireAuth, (req, res) => {
  const parsed = completeBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_body' });

  const { lessonId, correctCount, totalCount } = parsed.data;
  const lesson = db.prepare('SELECT id, xp_reward FROM lessons WHERE id = ?').get(lessonId) as
    | { id: string; xp_reward: number }
    | undefined;
  if (!lesson) return res.status(404).json({ error: 'lesson_not_found' });

  const alreadyCompleted = db.prepare('SELECT 1 FROM lesson_completions WHERE user_id = ? AND lesson_id = ?')
    .get(req.user!.sub, lessonId);

  db.prepare(
    `INSERT INTO lesson_completions (user_id, lesson_id, correct_count, total_count)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(user_id, lesson_id) DO UPDATE SET
       correct_count = excluded.correct_count,
       total_count = excluded.total_count,
       completed_at = datetime('now')`
  ).run(req.user!.sub, lessonId, correctCount, totalCount);

  // Award full XP for first completion, half XP for repeats so practice is
  // rewarded but the leaderboard isn't farmable by replaying lesson 1.
  const xpAwarded = alreadyCompleted ? Math.floor(lesson.xp_reward / 2) : lesson.xp_reward;
  const newAchievements = awardXp(req.user!.sub, xpAwarded);

  res.json({
    xpAwarded,
    newAchievements,
    user: toPublic(getUserById(req.user!.sub)!),
  });
});
