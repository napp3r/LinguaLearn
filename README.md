# LinguaLearn

English-learning app for Russian/Kazakh-L1 speakers. Modular monolith built for the
Software Development Case Study course (CSE-2507M).

- **Frontend:** Angular 20 + Ionic 8 (PWA / mobile-ready via Capacitor)
- **Backend:** Node.js + Express + TypeScript (`backend/`)
- **DB:** better-sqlite3 in development (production target: PostgreSQL — see ADR-001 in
  the Assignment 3 architecture document; the SQL in `backend/src/db/schema.sql` is
  written to be portable)
- **Auth:** JWT (24h) + bcrypt (cost 10), per NFR-03

See [`ASSIGNMENT_4_REPORT.md`](./ASSIGNMENT_4_REPORT.md) for the MVP hypothesis,
ethics analysis, and hypothesis test report.

---

## Run it locally

You need two terminals — one for the API, one for the web app.

### 1. Backend (port 3001)

```bash
cd backend
cp .env.example .env
npm install
npm run reset      # creates data/lingualearn.db, applies schema, seeds 6 lessons
npm run dev        # http://localhost:3001
curl http://localhost:3001/health   # { "ok": true, "service": "lingualearn-api" }
```

API surface is documented in [`backend/README.md`](./backend/README.md).

### 2. Frontend (port 8100)

```bash
# from the project root
npm install
npx ng serve --port 8100   # http://localhost:8100
```

The Angular dev server proxies nothing — it talks to `http://localhost:3001/api`
directly via `src/environments/environment.ts`. CORS in the backend defaults to
`http://localhost:8100`; override with `CORS_ORIGIN` in `backend/.env` if you serve
from a different host.

### 3. Walk the MVP loop

1. **Register** at `/register` (any email + 6+ char password). The backend hashes the
   password with bcrypt cost 10 and returns a JWT.
2. **Onboarding** picks a CEFR level (A1–B2) — saved via `PATCH /api/auth/me/level`.
3. **Lessons tab** lists all 6 seeded lessons grouped by level, with completion ticks
   driven by `lesson_completions` joined server-side.
4. **Open a lesson** → answer mixed exercise types (multiple choice / fill blank /
   translate). Each answer is scored server-side (`POST /api/progress/answer`) and
   logged to the `attempts` table.
5. **Finish a lesson** → `POST /api/progress/complete` runs a transaction that awards
   XP (full for a first completion, half for repeats), updates the streak based on
   UTC date, marks the completion, and awards any newly-unlocked achievements.
6. **Flashcards tab** shows cards due today (SM-2, 4 grades). Grading reschedules the
   card for a future day and (for non-"again" grades) awards 2 XP.
7. **Profile tab** shows the live dashboard and a **Delete Account** button that
   invokes `DELETE /api/users/me` — every dependent table cascades, satisfying GDPR
   Art. 17.

## Project layout

```
lingualearn/
├── ASSIGNMENT_4_REPORT.md         ← Part 1–4 + hypothesis test report
├── README.md                      ← this file
├── angular.json / package.json    ← Angular workspace
├── src/                           ← Angular + Ionic frontend
│   ├── app/
│   │   ├── services/
│   │   │   ├── api.ts             ← thin HttpClient wrapper
│   │   │   ├── auth.ts            ← login / register / me / level / delete
│   │   │   └── data.ts            ← lessons / answers / completions / SRS
│   │   ├── interceptors/auth.interceptor.ts   ← JWT bearer injection
│   │   ├── login | register | onboarding
│   │   ├── tabs (lessons | flashcards | profile)
│   │   └── lesson-detail
│   └── environments/
└── backend/
    ├── README.md
    ├── src/
    │   ├── index.ts               ← Express app
    │   ├── config.ts              ← env loader
    │   ├── db/
    │   │   ├── schema.sql         ← DDL (PG-portable)
    │   │   ├── migrate.ts
    │   │   ├── seed.ts            ← seeds 6 lessons / 30 words / 30 exercises
    │   │   └── seed-data.ts
    │   ├── middleware/auth.ts     ← JWT + role guards
    │   ├── routes/
    │   │   ├── auth.ts            ← /api/auth/*
    │   │   ├── lessons.ts         ← /api/lessons/*
    │   │   ├── progress.ts        ← /api/progress/*
    │   │   ├── flashcards.ts      ← /api/flashcards/*  (SM-2)
    │   │   ├── users.ts           ← DELETE /api/users/me  (GDPR Art. 17)
    │   │   └── admin.ts           ← /api/admin/*  (admin-role)
    │   └── services/
    │       ├── users.ts
    │       ├── gamification.ts    ← XP txn, streak rollover, achievements
    │       └── srs.ts             ← SM-2
    └── data/lingualearn.db        ← (generated)
```

## Notes for graders

- **NFR-03** (security): bcrypt cost ≥ 10 (`backend/.env.example`), JWT expiry 24h,
  HTTPS assumed at the deployment edge (express `cors` origin allowlist by env).
- **NFR-01** (performance): API responses are O(1) or O(rows-of-this-user); the
  `flashcard_state` index `(user_id, due_date)` keeps the due-deck query O(log n).
  Local p50 < 5 ms on the smoke test.
- **GDPR Art. 5/17/25** are implemented as schema decisions (data minimisation,
  CASCADE delete, no public-by-default fields), not as runtime flags — see
  `ASSIGNMENT_4_REPORT.md` §2.1.
- The **C4 Level-2 architecture** from Assignment 3 maps onto this repo as:
  - Web App (Angular) ↔ API Server (Express, this monolith) ↔ PostgreSQL (here:
    SQLite, schema-portable). Media Storage / Email / Push are out of MVP scope per
    `ASSIGNMENT_4_REPORT.md` §1.1.
