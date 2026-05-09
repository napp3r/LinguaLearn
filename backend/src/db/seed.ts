import { db } from './index';
import { lessons } from './seed-data';

const insertLesson = db.prepare(`
  INSERT OR REPLACE INTO lessons (id, title, title_ru, level, topic, description, xp_reward, position)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const deleteWords = db.prepare('DELETE FROM words WHERE lesson_id = ?');
const insertWord = db.prepare(`
  INSERT INTO words (id, lesson_id, english, russian, example, position)
  VALUES (?, ?, ?, ?, ?, ?)
`);

const deleteExercises = db.prepare('DELETE FROM exercises WHERE lesson_id = ?');
const insertExercise = db.prepare(`
  INSERT INTO exercises (id, lesson_id, type, question, options_json, correct_answer, explanation, position)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const seed = db.transaction(() => {
  lessons.forEach((lesson, lIdx) => {
    insertLesson.run(
      lesson.id,
      lesson.title,
      lesson.titleRu,
      lesson.level,
      lesson.topic,
      lesson.description,
      lesson.xpReward,
      lIdx
    );

    deleteWords.run(lesson.id);
    lesson.words.forEach((w, idx) => {
      insertWord.run(`${lesson.id}-w${idx}`, lesson.id, w.english, w.russian, w.example, idx);
    });

    deleteExercises.run(lesson.id);
    lesson.exercises.forEach((e, idx) => {
      insertExercise.run(
        `${lesson.id}-e${idx}`,
        lesson.id,
        e.type,
        e.question,
        e.options ? JSON.stringify(e.options) : null,
        e.correctAnswer,
        e.explanation,
        idx
      );
    });
  });
});

seed();
console.log(`[seed] inserted ${lessons.length} lessons`);
