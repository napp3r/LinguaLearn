-- LinguaLearn schema. SQL kept compatible with PostgreSQL where reasonable
-- (per ADR-001 the production target is PostgreSQL; SQLite is used for the
-- MVP demo to keep setup zero-config).

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name          TEXT NOT NULL,
  level         TEXT,
  xp            INTEGER NOT NULL DEFAULT 0,
  streak        INTEGER NOT NULL DEFAULT 0,
  daily_goal    INTEGER NOT NULL DEFAULT 50,
  daily_progress INTEGER NOT NULL DEFAULT 0,
  daily_progress_date TEXT,
  last_active_date TEXT,
  role          TEXT NOT NULL DEFAULT 'learner',
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS lessons (
  id           TEXT PRIMARY KEY,
  title        TEXT NOT NULL,
  title_ru     TEXT,
  level        TEXT NOT NULL,
  topic        TEXT NOT NULL,
  description  TEXT,
  xp_reward    INTEGER NOT NULL DEFAULT 20,
  position     INTEGER NOT NULL DEFAULT 0,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_lessons_level ON lessons(level);

CREATE TABLE IF NOT EXISTS words (
  id          TEXT PRIMARY KEY,
  lesson_id   TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  english     TEXT NOT NULL,
  russian     TEXT NOT NULL,
  example     TEXT,
  position    INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_words_lesson ON words(lesson_id);

CREATE TABLE IF NOT EXISTS exercises (
  id              TEXT PRIMARY KEY,
  lesson_id       TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  type            TEXT NOT NULL,                 -- multiple_choice | fill_blank | translate
  question        TEXT NOT NULL,
  options_json    TEXT,                          -- JSON array for multiple_choice
  correct_answer  TEXT NOT NULL,
  explanation     TEXT,
  position        INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_exercises_lesson ON exercises(lesson_id);

-- One row per user per completed lesson (used for "lesson done" UX badges).
CREATE TABLE IF NOT EXISTS lesson_completions (
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id    TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  correct_count INTEGER NOT NULL DEFAULT 0,
  total_count  INTEGER NOT NULL DEFAULT 0,
  completed_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, lesson_id)
);

-- Per-exercise attempt log (used to compute accuracy metrics for admin
-- analytics; we keep it append-only).
CREATE TABLE IF NOT EXISTS attempts (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exercise_id  TEXT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
  is_correct   INTEGER NOT NULL,
  answer       TEXT NOT NULL,
  attempted_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_attempts_user ON attempts(user_id);

-- SM-2 spaced repetition state for each (user, word) pair.
CREATE TABLE IF NOT EXISTS flashcard_state (
  user_id        TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  word_id        TEXT NOT NULL REFERENCES words(id) ON DELETE CASCADE,
  ef             REAL NOT NULL DEFAULT 2.5,         -- easiness factor
  interval_days  INTEGER NOT NULL DEFAULT 0,
  repetitions    INTEGER NOT NULL DEFAULT 0,
  due_date       TEXT NOT NULL,                     -- ISO yyyy-mm-dd
  last_reviewed  TEXT,
  PRIMARY KEY (user_id, word_id)
);
CREATE INDEX IF NOT EXISTS idx_fc_due ON flashcard_state(user_id, due_date);

CREATE TABLE IF NOT EXISTS achievements (
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code       TEXT NOT NULL,
  awarded_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, code)
);
