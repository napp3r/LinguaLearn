# Assignment 4 — Product Thinking & MVP Development

**Project:** LinguaLearn — English learning app for Russian/Kazakh L1 speakers
**Team:** Aslan Abishev, Dair Karatay (CSE-2507M)
**Course:** Software Development Case Study
**Date:** 2026-05-07
**Prototype:** Angular 20 + Ionic 8 frontend + Node.js/Express + better-sqlite3 backend (production target: PostgreSQL per ADR-001 in Assignment 3). See `README.md` and `backend/README.md` for setup.

---

## Part 1 — MVP Definition (30%)

### 1.1 MVP Hypothesis (10%)

| Field | Answer |
| --- | --- |
| **The problem you are solving** | Russian/Kazakh L1 learners drop generic English apps because the content is L1-blind and they can't *see* themselves making structured progress on the things their native language doesn't prepare them for (articles, present perfect, prepositions). |
| **Your riskiest assumption** | That a CEFR-structured lesson loop with instant feedback and visible XP/streak will keep at least some Russian/Kazakh-speaking users returning unprompted *after* the novelty of day 1. If users still drop on D2–D7 the way they drop from Duolingo, there is no product — content alone is not the wedge. |
| **Your MVP hypothesis** | "If we build a CEFR-leveled lesson app with instant per-answer feedback, SM-2 spaced-repetition flashcards, and a visible XP-and-streak dashboard, we believe Russian/Kazakh-speaking 16–45-year-old learners will return for ≥3 distinct sessions within 7 days of registration, because L1-aware grammar lessons + measurable progress address the specific engagement drop-off that generic apps create for this audience." |
| **What the MVP is NOT** | Out of scope, on purpose: native mobile (PWA only), AI conversation practice, audio/listening exercises, push notifications, leaderboard/social, paid tier, multi-language UI (English+Russian only), Kazakh-L1 translations (Russian only for now), admin CMS UI (REST endpoints exist; no panel). All of these can be added once the core loop is validated; shipping them first would obscure whether the loop itself works. |
| **How you will test it** | A working end-to-end loop: register → set CEFR level → complete a lesson with mixed exercise types and instant feedback → earn XP and a streak → review flashcards via SM-2 → return next day to a deck shaped by *yesterday's* grades. We then put the prototype in front of 5 target-audience users for 14 days and measure: % of registered users with ≥3 distinct lesson completions in 7 days (the D7-3-lesson rate). Build–Measure–Learn (Ries, 2011): the loop is small enough to ship in one sprint and instrumented enough to falsify the hypothesis. |

> Eric Ries' framing applies here: this MVP is the smallest version of the product that closes the Build–Measure–Learn loop, *not* a stripped-down version of the eventual product. We could ship an audio module faster than SRS, but it would not test the riskiest assumption.

### 1.2 Product-Market Fit Signal (10%)

| Question | Answer |
| --- | --- |
| **Who is your primary user?** | Russian or Kazakh L1 speakers, age 16–35, preparing English for a *specific named goal* — university admission (KBTU/AITU/Nazarbayev English requirements), an IT job interview in English, IELTS 6.0+, or graduate school applications. They study on a phone, in 10–20 minute commute / between-classes blocks, and treat English as a tool, not a hobby. (Specifically: not "everyone who wants to learn English", not "students" in general — the proxy I'll use to recruit testers is "people who have an English goal with a deadline in the next 12 months".) |
| **What retention signal will you track?** | **D7-3-lesson rate**: of users who registered on day D, the share who completed ≥3 *distinct* lessons by D+7. Three-distinct is the bar because (a) one lesson is novelty, two could be politeness, three is a habit forming, and (b) it can't be farmed by replaying lesson 1 — the server enforces "first completion vs repeat" XP differently and `lesson_completions` is keyed on `(user_id, lesson_id)`. We deliberately reject signups, daily-active sessions, and total XP earned as the headline metric — Ries calls these vanity metrics, and in our case they fail the falsifiability test (a user can rack up XP via flashcard farming without actually learning). |
| **Distribution risk** | The Kaspi case from the lecture (one button in the dominant super-app erases the bill-splitting startup) maps onto us as follows. Realistic platform threats: (1) **Duolingo** could ship "Russian-language English course with grammar callouts" — they already have the distribution and the course infrastructure; if they decide our segment is worth a track, the structural-grammar wedge is gone. (2) **Yandex Translate / Yandex Practicum** could bolt SRS onto their dictionary + they have the L1 audience in-region. (3) **Telegram bots** with quiz games (e.g. @EnglishUpBot) already serve this segment with zero friction. (4) Local players: **Kaspi.kz** could add an English-streak widget in Kaspi Pay's daily activity feed. **Are we killed if any of them ships?** Mostly yes. Our defense is *not* the lesson engine (everyone can build one); it is the L1-specific content (Russian/Kazakh-blind-spot grammar, locally-relevant scenarios like "Kaspi card declined at the till", "talking to a flat landlord in Almaty"). If Duolingo ships per-L1 grammar tracks for Russian, we pivot or close. We track competitor releases monthly. |

### 1.3 Product Debt Awareness (10%)

| Debt risk | How it could appear in our product | How we will avoid it |
| --- | --- | --- |
| **Feature creep** | Pressure (from us, the builders, more than from users) to add audio playback, AI conversation, leaderboards, push reminders, and a Kazakh-L1 mode before we know whether the basic loop retains. The Inspired (Cagan, 2017) anti-pattern: a roadmap of *good* features none of which is the *right* feature. | **Roadmap freeze until D7-3-lesson rate is measured.** Anything not on the list in §1.1 ("MVP is NOT") is in `BACKLOG.md`, not in code. New features must propose which existing metric they will move; "engagement" alone is rejected as too vague. |
| **Wrong early-adopter assumption** | Our recruited testers will be CS classmates and friends — the worst possible early adopters for an English-learning app, because they (a) already speak passable English, (b) are over-indexed on gamified apps, and (c) will be polite about flaws. Their D7-3-lesson rate could be 80% and tell us nothing about the actual market. | **Tester recruitment rule: ≤2 of the 5 testers can be CS students.** The other 3 must be people with a stated English goal who have *not* used Duolingo in the last 60 days. Weekly 15-min interviews focused on the question "what made you skip a session" — losses are more diagnostic than wins. |
| **North star metric misalignment** | Optimizing for "XP per day" or "minutes in app" pushes us toward designs that maximise *time spent*, which is the wrong target — we want time spent learning *relevant* English, which is downstream of lesson completion. The lecture's example: an engagement-optimised app makes a streak frictionless to maintain (e.g., a 10-second flashcard review counts) and quietly degrades into a slot-machine. | **Anti-farm rules already in code:** half XP on lesson repeat (`progress.ts:51`); flashcard "again" awards 0 XP, not 1 (so wrong-clicking through cards doesn't farm streak). The visible north star on the home screen is *lessons completed* and *streak*, not XP — XP is the smaller stat. We refuse to add a leaderboard until completion-quality is measured (it would make XP the user's goal, not learning). |

---

## Part 2 — Ethics & Privacy (20%)

### 2.1 Privacy by Design (10%)

These are architectural decisions baked into `backend/src/db/schema.sql` and the route handlers, not aspirations.

| Principle | How our product applies it |
| --- | --- |
| **Data minimisation** | The `users` table stores only what the loop needs: `email`, `password_hash`, `name`, CEFR `level`, gamification counters. We do **not** collect phone, date of birth, gender, location, device fingerprint, IP address (beyond ephemeral request logs), social-graph data, or "interests". The seemingly small `name` field is the most we collect that isn't strictly required by the auth flow — we keep it because the dashboard greeting changes register-day churn meaningfully, but it could be removed without breaking the system. |
| **Purpose limitation** | The `attempts` log (every exercise answer) exists for one purpose: producing accuracy stats for the admin dashboard (`/api/admin/stats`) and improving lesson content. It is **not** joined with `users.email` in any code path; the admin endpoint returns aggregates only. We deliberately did not add a "personalised recommendation" endpoint that would re-purpose the same log into a user-targeting system, because that re-purposing is exactly the GDPR Article 5(1)(b) violation pattern. If we ever build recommendations, that becomes a separate, opt-in data flow. |
| **Default = private** | No leaderboard, no public profile, no friends, no name visibility outside the user's own session — by **absence in the schema**, not by a runtime flag that could regress. There is no `users.public` column; making profiles shareable would require a schema migration and is therefore a discussed decision, not a setting flip. |
| **Right to erasure (GDPR Art. 17)** | `DELETE /api/users/me` (`backend/src/routes/users.ts`) deletes the user row. Every FK referencing `users(id)` in the schema is declared `ON DELETE CASCADE`, so `attempts`, `lesson_completions`, `flashcard_state`, and `achievements` are removed in the same transaction — there is no orphan path. The `attempts` log contains `user_id` only (no email, no name, no answer text linked to PII), so once the row cascades, no per-user data remains in any append-only table. Backups follow a 7-day rolling retention; deletion requests received before backup expiry are tombstone'd in a deletion log so the next backup cycle confirms erasure. |

### 2.2 Ethical Risk Analysis (10%)

| Risk | EAD principle | Who is affected | Mitigation |
| --- | --- | --- | --- |
| **Risk 1: Streak coercion / well-being harm.** Visible streaks plus daily-goal progress bars are the standard engagement device, but they exploit loss aversion. Users with anxiety, depression, or OCD-pattern relationships to "perfect records" can feel obligated to study while sick or grieving, and feel real distress when a streak breaks. The Greyball test (lecture): if we needed to *hide* the streak-protect mechanic from regulators or from users themselves to keep retention up, that would be the ethics violation. | **Human well-being** (EAD principle 1). Secondary: **Awareness of misuse** (principle 4) — we are aware streaks can be misused as anxiety triggers and must design for that, not against the user. | Vulnerable users with high goal-completion drives. | (a) **No streak-loss penalty** in the MVP — streaks visibly increment but breaking one does not subtract XP or revoke achievements. (b) Daily goal is fixed at 50 XP and **cannot be set higher than 200** in any future iteration (no "ambitious" mode). (c) When push notifications ship, default frequency is once/day, not "we send three reminders if you miss one"; opt-out is one tap from the home screen. (d) We will *not* ship a "streak freeze" purchase or an in-app currency to recover streaks (that combination is the slot-machine pattern Cagan and O'Neil both criticise). |
| **Risk 2: L1 misrepresentation harm to Kazakh speakers.** The product positions itself as L1-aware for "Russian/Kazakh speakers", but every lesson translation is into Russian. A Kazakh-dominant learner whose Russian is shaky now has *two* foreign languages on screen, which is the opposite of the L1-aware promise. Worse, marketing the app as serving Kazakh L1 when the content is Russian-only is a transparency violation. | **Transparency** (EAD principle 3) and **Competence** (principle 5) — claiming a capability we have not built. | Kazakh-L1 learners, and by extension any post-Soviet country-team that joins later. | (a) UI copy and store description say "Russian translations" explicitly — never "your language" as a synonym. (b) Onboarding asks "comfortable reading Russian translations? (yes / not really)" and warns the second group that Kazakh-L1 mode is on the roadmap and the app may not fit yet. (c) The schema is already L1-agnostic: `words.russian` will be replaced with a `translations(word_id, locale, text)` table once Kazakh content exists. (d) We do not run paid acquisition that targets Kazakh-language speakers until that table is populated. |

---

## Part 3 — MVP Prototype (40%)

### 3.1 What was built

End-to-end working application that exercises the hypothesis, **with persistence and authentication on a real backend** (not localStorage). The riskiest-assumption-test loop runs all the way through.

**Architecture (per ADR-001 from Assignment 3):**

```
Angular 20 + Ionic 8 (browser/PWA)
        │
        │  HTTPS / REST / Bearer JWT
        ▼
Node.js + Express (modular monolith)
        │
        │  SQL transactions
        ▼
better-sqlite3   ← (production target: PostgreSQL — same schema, see backend/README.md)
```

**Backend modules** (all under `backend/src/`):
- `routes/auth.ts` — register/login/me/level. bcrypt cost 10 (NFR-03). JWT 24h.
- `routes/lessons.ts` — list lessons (with per-user `completed` flag) and detail with words + exercises.
- `routes/progress.ts` — per-answer attempt logging (server-side scoring is the source of truth) and lesson completion (transactionally awards XP, updates streak, awards achievements, marks completion).
- `routes/flashcards.ts` — due-deck query + SM-2 review (`services/srs.ts`).
- `routes/users.ts` — `DELETE /users/me` (GDPR Art. 17, FK CASCADE on every dependent table).
- `routes/admin.ts` — DAU / completions / accuracy / lesson upsert (admin-role guarded).
- `services/gamification.ts` — XP transaction, UTC-keyed streak rollover, achievement award rules.

**Frontend changes from the localStorage prototype:**
- New `services/api.ts` + `interceptors/auth.interceptor.ts` (JWT bearer injection).
- `services/auth.ts` and `services/data.ts` rewritten to call REST endpoints, with a cached `BehaviorSubject<User|null>` so existing components didn't need to change to async patterns where avoidable.
- `lesson-detail` now scores answers via `POST /progress/answer` (server is source of truth; client UI is for instant feedback) and finalises via `POST /progress/complete`, surfacing newly-awarded achievements on the finish screen.
- `flashcards` now uses 4-grade SM-2 (Again / Hard / Good / Easy) and shows only cards whose `due_date <= today()` from the server.
- `profile` adds a **Delete Account** button that calls the GDPR endpoint.

### 3.1 Prototype Requirements

| Component | Status | Where |
| --- | --- | --- |
| **Core feature — end-to-end** (25%) | ✅ Register → onboard (CEFR level) → list lessons → complete a lesson with mixed exercise types → server scores each answer, awards XP and a streak, marks completion → review SM-2 flashcards whose schedule was set by yesterday's grades. Verified end-to-end in §3.2 below. | `backend/src/routes/*`, `src/app/lesson-detail`, `src/app/flashcards` |
| **User interface — ≥2 screens, target user** (10%) | ✅ Home/Lessons (CEFR-grouped cards), Lesson Detail (3 exercise types with instant feedback), Flashcards (flip + 4-grade SM-2), Profile (stats, achievements, delete account), Login/Register, Onboarding. UI is bilingual EN/RU, mobile-first (Ionic), short-session optimised. | `src/app/` |
| **Data flow — changes on input** (5%) | ✅ Every user action mutates server state (attempts table, completions table, flashcard_state SM-2 fields, users table for XP/streak/daily). Re-login on a different device shows the same state, which the localStorage version could not do. | Verified by `curl` smoke test below |

### 3.2 Hypothesis Test Report (10%)

| Question | Answer |
| --- | --- |
| **Did the prototype test your MVP hypothesis?** | The hypothesis from §1.1 was: *"a CEFR-leveled lesson app with instant per-answer feedback, SM-2 flashcards, and visible XP/streak will produce a D7-3-lesson rate among Russian/Kazakh-speaking 16–35-year-old learners."* The prototype now lets us run that test: a real user can register, complete distinct lessons, see their progress persist across sessions and devices, and find their flashcard deck shaped by their previous grades. **What the prototype does *not* yet test** is the *retention* part of the claim — that requires running the loop with 5 actual users for 14 days. The build is in place; the measurement is the next step. We should be honest: we built the falsifier, we have not yet falsified. |
| **What did you learn that you did not know before building?** | (1) The original frontend ran entirely on `localStorage`. While porting to a real backend, we discovered how many "MVP product decisions" are actually *consistency* decisions in disguise: streak rollover when the user is on a different device, XP awarding when two browser tabs finish the same lesson concurrently, achievement deduplication. The localStorage version *appeared* to test the hypothesis but would have given misleading retention data, because the same user on phone+laptop would have been counted twice and seen no continuity. **The MVP that tests retention requires the backend, full stop.** (2) Half-XP-on-repeat seemed obviously correct in the spec, but in practice it makes the user's first revisit *less* rewarding than their first visit, which may *hurt* retention rather than help it. We do not know the answer; this is now an A/B test on the backlog. (3) SM-2 with only "Known/Unknown" (the original two-button design) collapses two SM-2 grades to one and produces worse spacing intervals than the four-grade version we shipped. |
| **What product debt did you introduce, and why?** | Acknowledging concretely (the lecture is right that "no debt" is a lie): (a) **SQLite, not PostgreSQL.** ADR-001 specified PostgreSQL; we shipped better-sqlite3 to make the demo zero-setup. The schema and SQL are PG-compatible, but the migration is real follow-up work. (b) **Achievements are hard-coded** in `services/gamification.ts`. The admin lesson upsert exists but the achievement rules don't; if we want to A/B-test achievement design we need a config table first. (c) **Anti-farm rules are heuristics** (half-XP-on-repeat, 0-XP-on-"again"). Whether they actually deter farming or just frustrate honest review is unmeasured. (d) **No password reset flow** — a real product cannot ship without one; the MVP can, because our 5 testers will not need it in 14 days, but we are aware this is a hole. (e) **Attempt log retention** is unbounded in the MVP — eventually we need a 90-day rolling window or this becomes a GDPR liability proportional to user count. |
| **What is the next hypothesis to test?** | The current hypothesis is "the loop retains". Assuming D7-3-lesson is at least 30% in our 5-user test, the **next** riskiest assumption is the *trigger* for session 2 — the prototype does not address what gets a D1 user to come back on D2 unprompted. **Next hypothesis:** *"If we send one push notification per day at the user's self-selected study hour with a one-line preview of today's lesson, ≥30% of users will start session 2 within 36 hours of registration."* This requires push infrastructure (Web Push for the PWA, FCM/APNs for mobile native) and a `users.preferred_study_hour` column — both of which we deliberately deferred until the loop itself was validated. |

---

## Part 4 — Reading Connection (10%)

| Source | Key idea applied | Where it appears in our work |
| --- | --- | --- |
| **Eric Ries, *The Lean Startup* (2011) — Chapter 6 ("Test"), and the Build–Measure–Learn / vanity-metrics arguments throughout** | Three ideas drove specific product decisions: (1) the MVP is not a "smaller version of the product" but the smallest experiment that *closes* the Build–Measure–Learn loop; (2) signups, downloads, and total time-in-app are vanity metrics that can rise while the product is failing; (3) the speed-to-falsification of an experiment is more important than the polish of the build. | (1) **MVP scope (§1.1).** We rejected audio, AI conversation, leaderboard, push, and Kazakh-L1 from the MVP — each would have made the build slower and *none* would have changed our ability to measure the D7-3-lesson rate. The cut list is the direct application of "smallest thing that closes the loop". (2) **Choice of retention signal (§1.2).** "D7-3-lesson" was deliberately picked over "DAU" or "minutes-in-app" because Ries' vanity-metrics argument applies most cleanly to gamified apps, where engagement dashboards routinely show green while the actual learning outcome is flat. (3) **Anti-farm rules in the prototype (§3.1).** Half-XP-on-repeat, 0-XP-on-"again": these exist because the *internal* version of the vanity-metric problem is a UX pattern that lets a dishonest user produce vanity numbers about themselves, which is the same trap one level down. The lecture's framing of "what makes the experiment fail-able" was the most useful single idea applied — without it, this prototype would have shipped with a leaderboard and a live-XP counter, and we would have learned nothing about retention. |

---

## Submission Checklist

- [x] MVP hypothesis is falsifiable and references the riskiest assumption (§1.1)
- [x] Distribution risk names real competitors (Duolingo, Yandex, Telegram bots, Kaspi.kz) (§1.2)
- [x] Privacy by Design table includes architectural decisions (schema-level, not a setting) (§2.1)
- [x] Two ethical risks with EAD principles mapped (§2.2)
- [x] Prototype runs without errors (see `README.md` setup, smoke test in §3.2)
- [x] Hypothesis Test Report is in this document (§3.2)
- [x] One reading source cited with specific application to the work (§4)
