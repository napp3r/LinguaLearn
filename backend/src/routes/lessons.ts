import { Router } from 'express';
import { db } from '../db';
import { requireAuth } from '../middleware/auth';

export const lessonsRouter = Router();

interface LessonRow {
  id: string;
  title: string;
  title_ru: string | null;
  level: string;
  topic: string;
  description: string | null;
  xp_reward: number;
}

interface WordRow {
  id: string;
  english: string;
  russian: string;
  example: string | null;
}

interface ExerciseRow {
  id: string;
  type: string;
  question: string;
  options_json: string | null;
  correct_answer: string;
  explanation: string | null;
}

function shape(l: LessonRow) {
  return {
    id: l.id,
    title: l.title,
    titleRu: l.title_ru,
    level: l.level,
    topic: l.topic,
    description: l.description,
    xpReward: l.xp_reward,
  };
}

lessonsRouter.get('/', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT * FROM lessons ORDER BY level, position').all() as LessonRow[];

  const completed = new Set(
    (db.prepare('SELECT lesson_id FROM lesson_completions WHERE user_id = ?').all(req.user!.sub) as { lesson_id: string }[])
      .map(r => r.lesson_id)
  );

  res.json({
    lessons: rows.map(r => ({ ...shape(r), completed: completed.has(r.id) })),
  });
});

lessonsRouter.get('/:id', requireAuth, (req, res) => {
  const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id) as LessonRow | undefined;
  if (!lesson) return res.status(404).json({ error: 'not_found' });

  const words = db
    .prepare('SELECT id, english, russian, example FROM words WHERE lesson_id = ? ORDER BY position')
    .all(lesson.id) as WordRow[];

  // Note: correct_answer and explanation are intentionally returned. The MVP
  // checks answers client-side for instant feedback (NFR-01: <500ms). Server-
  // side scoring is logged via POST /progress/answer and is the source of
  // truth for analytics; the client-side check is purely UX.
  const exercises = db
    .prepare('SELECT id, type, question, options_json, correct_answer, explanation FROM exercises WHERE lesson_id = ? ORDER BY position')
    .all(lesson.id) as ExerciseRow[];

  res.json({
    lesson: {
      ...shape(lesson),
      words,
      exercises: exercises.map(e => ({
        id: e.id,
        type: e.type,
        question: e.question,
        options: e.options_json ? JSON.parse(e.options_json) : undefined,
        correctAnswer: e.correct_answer,
        explanation: e.explanation,
      })),
    },
  });
});
