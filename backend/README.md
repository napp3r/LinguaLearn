# LinguaLearn Backend

Modular monolithic Node.js + Express API server per ADR-001
(`Assignment 3 - Case Study`).

## Stack

- Node.js + Express + TypeScript
- better-sqlite3 (PostgreSQL is the production target per ADR-001; SQLite is
  used in development for zero-config setup. The schema in
  `src/db/schema.sql` is portable.)
- JWT + bcryptjs (NFR-03: bcrypt cost ≥ 10, JWT 24h expiry)
- Zod for request validation

## Setup

```bash
cd backend
cp .env.example .env
npm install
npm run migrate
npm run seed
npm run dev
```

The API will listen on `http://localhost:3001`.

## API surface

| Method | Path                                | Auth     | Purpose                                     |
| ------ | ----------------------------------- | -------- | ------------------------------------------- |
| GET    | `/health`                           | none     | Liveness probe                              |
| POST   | `/api/auth/register`                | none     | Create account, returns JWT                 |
| POST   | `/api/auth/login`                   | none     | Returns JWT                                 |
| GET    | `/api/auth/me`                      | bearer   | Current user                                |
| PATCH  | `/api/auth/me/level`                | bearer   | Set CEFR level (onboarding)                 |
| GET    | `/api/lessons`                      | bearer   | All lessons + completion flag               |
| GET    | `/api/lessons/:id`                  | bearer   | Lesson with words and exercises             |
| POST   | `/api/progress/answer`              | bearer   | Log a single exercise attempt               |
| POST   | `/api/progress/complete`            | bearer   | Finalize lesson, awards XP, returns user    |
| GET    | `/api/flashcards/due?level=&limit=` | bearer   | Cards due now (SM-2)                        |
| POST   | `/api/flashcards/:wordId/review`    | bearer   | Submit grade `again\|hard\|good\|easy`      |
| DELETE | `/api/users/me`                     | bearer   | GDPR Art. 17 — delete account and all data  |
| GET    | `/api/admin/stats`                  | admin    | DAU, completions, accuracy                  |
| POST   | `/api/admin/lessons`                | admin    | Upsert a lesson                             |

## Notes

- Daily progress and streak are keyed on UTC date and reset/roll forward on
  the next XP-earning event.
- Lesson XP is full on first completion, half on repeats (anti-farm).
- Flashcards use SuperMemo SM-2 (`src/services/srs.ts`).
