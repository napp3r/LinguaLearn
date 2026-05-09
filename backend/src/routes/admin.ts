import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db';
import { requireAuth, requireAdmin } from '../middleware/auth';

export const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

adminRouter.get('/stats', (_req, res) => {
  const totalUsers = (db.prepare('SELECT COUNT(*) AS c FROM users').get() as { c: number }).c;
  const today = new Date().toISOString().slice(0, 10);
  const dau = (db.prepare('SELECT COUNT(*) AS c FROM users WHERE last_active_date = ?').get(today) as { c: number }).c;
  const completions = (db.prepare('SELECT COUNT(*) AS c FROM lesson_completions').get() as { c: number }).c;
  const attempts = db
    .prepare(
      `SELECT
         COUNT(*) AS total,
         SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) AS correct
       FROM attempts`
    )
    .get() as { total: number; correct: number | null };

  const accuracy = attempts.total ? (attempts.correct ?? 0) / attempts.total : null;

  res.json({ totalUsers, dau, completions, attempts: attempts.total, accuracy });
});

const lessonBody = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  titleRu: z.string().optional(),
  level: z.enum(['A1', 'A2', 'B1', 'B2']),
  topic: z.string().min(1),
  description: z.string().optional(),
  xpReward: z.number().int().min(0).max(500),
});

adminRouter.post('/lessons', (req, res) => {
  const parsed = lessonBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'invalid_body' });
  const l = parsed.data;
  db.prepare(
    `INSERT OR REPLACE INTO lessons (id, title, title_ru, level, topic, description, xp_reward)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(l.id, l.title, l.titleRu ?? null, l.level, l.topic, l.description ?? null, l.xpReward);
  res.status(201).json({ id: l.id });
});
