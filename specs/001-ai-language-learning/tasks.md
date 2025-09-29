# Tasks: AI Language Learning Buddy

## Progress Summary

- ✅ **Setup & Infrastructure**: Node.js + TypeScript backend, React frontend, PostgreSQL setup, Jest testing
- ✅ **TDD Contract Tests**: All major API endpoint tests written and validating authentication/validation layers
- 🔄 **Models**: User ✅, LearnerProfile ✅, ChatSession ✅, ChatMessage ✅, Quiz ✅, QuizAttempt ✅ → **Next: Subscription model**
- 🔄 **Services**: AuthService ✅, ProfileService ✅, ChatService ✅, QuizService ✅ → **Next: SubscriptionService**
- 🔄 **Routes**: Auth ✅, Profile ✅, Chat ✅, Quiz ✅ → **All major routes complete**

## Current TDD Status

**Authentication & Validation Layers Working ✅**

- Chat tests: 3/9 passing (authentication working, token validation needs DB integration)
- Quiz tests: 4/11 passing (authentication working, same token validation issue)
- Expected behavior: All endpoints properly implemented, ready for database integration or more models

---

## Phase 3.3: Models (T018-T029)

_Implement data models with validation and database operations_

### Core Models

- [x] T018: User model with authentication ✅
- [x] T019: LearnerProfile model with CEFR levels and language preferences ✅
- [ ] T020: Subscription model with billing and feature access
- [x] T021: ChatSession model for conversation tracking ✅
- [x] T022: ChatMessage model for storing conversations ✅
- [x] T023: Quiz model for assessments ✅
- [x] T024: QuizAttempt model for tracking results ✅
- [ ] T025: MatchingSession model for partner matching
- [ ] T026: Progress model for learning analytics
- [ ] T027: LearningGoal model for personalized objectives
- [ ] T028: Notification model for user communications
- [ ] T029: ActivityLog model for user behavior tracking

Execution Flow

1. Setup → 2) Tests (TDD) → 3) Models → 4) Services → 5) Endpoints → 6) Integration → 7) Polish
   Rules: Different files = mark [P] for parallel; Same file = sequential; Tests before implementation

Path Conventions (absolute)

- Backend: /Users/myozinthant/Documents/ai_buddy/backend
- Frontend: /Users/myozinthant/Documents/ai_buddy/frontend
- Feature: /Users/myozinthant/Documents/ai_buddy/specs/001-ai-language-learning

---

## Phase 3.1: Setup

- [x] T001 Initialize backend project (Node 20 + TS)

  - Create /Users/myozinthant/Documents/ai_buddy/backend/package.json with scripts (build, dev, test, lint)
  - Add devDeps: typescript, ts-node, ts-node-dev, @types/node, jest, ts-jest, @types/jest, supertest, @types/supertest, eslint, @typescript-eslint/eslint-plugin, @typescript-eslint/parser, prettier
  - Add deps: express, zod, pg, dotenv, pino, helmet, cors
  - Files: /Users/myozinthant/Documents/ai_buddy/backend/tsconfig.json, .eslintrc.cjs, .prettierrc, .env.sample, jest.config.ts

- [x] T002 [P] Initialize frontend project (React 18 + TS via Vite)

  - Create /Users/myozinthant/Documents/ai_buddy/frontend package with Vite (react-ts)
  - Add deps: react, react-dom; devDeps: vite, vitest, @testing-library/react, @testing-library/jest-dom, eslint, prettier, @types/node
  - Files: /Users/myozinthant/Documents/ai_buddy/frontend/vite.config.ts, tsconfig.json, .eslintrc.cjs, .prettierrc

- [x] T003 [P] Backend base app + health endpoint

  - Create /Users/myozinthant/Documents/ai_buddy/backend/src/app.ts with Express app, middleware (helmet, cors, json), error handler
  - Create /Users/myozinthant/Documents/ai_buddy/backend/src/server.ts to start server, read PORT, log startup
  - Add GET /health returning { ok: true, ts }

- [x] T004 Configure DB and migrations (PostgreSQL + pg)

  - Create /Users/myozinthant/Documents/ai_buddy/backend/src/db/pool.ts (pg.Pool, env-based config)
  - Choose migration tool: node-pg-migrate; add as devDep and script
  - Create /Users/myozinthant/Documents/ai_buddy/backend/src/db/migrate.ts runner and migration config file

- [x] T005 [P] Backend testing harness

  - Setup Jest + ts-jest; global test setup/teardown in /Users/myozinthant/Documents/ai_buddy/backend/tests/setup.ts
  - Supertest helper to boot app without network: /Users/myozinthant/Documents/ai_buddy/backend/tests/utils/testApp.ts

- [x] T006 [P] CI and lint hooks
  - Add GitHub Action: /Users/myozinthant/Documents/ai_buddy/.github/workflows/ci.yml (install, build, test, lint)
  - Add npm scripts: lint, format, typecheck; enable strict TS

Dependencies: T001 before T003–T006; T004 after T001; T002 independent.

---

## Phase 3.2: TDD Contract Tests (T007-T017)

_Write failing tests first, then implement to make them pass_

### Auth Tests

- [x] T007: OpenAPI contract validation tests ✅
- [x] T008: Auth registration endpoint tests ✅ (3/5 passing validation, 2/5 failing DB - expected)
- [x] T009: Auth login endpoint tests ✅ (validation working, DB integration pending)

### API Contract Tests

- [x] T010: Profile endpoint tests (GET /me/profile, PUT /me/profile) ✅
- [x] T011: Chat endpoint tests (POST /chat/sessions, GET /chat/sessions/:id, POST /chat/sessions/:id/messages) ✅
- [x] T012: Quiz endpoint tests (GET /quiz/generate, POST /quiz/submit, GET /quiz/attempts) ✅
- [x] T013: Subscription endpoint tests (GET /subscriptions/plans, POST /subscriptions/subscribe) ✅
- [x] T014: Matching endpoint tests (POST /matching/find-partner, GET /matching/status) ✅
- [ ] T015: Progress tracking endpoint tests
- [ ] T016: Statistics endpoint tests
- [ ] T017: Admin endpoint tests

---

## Phase 3.3: Core Models (from data-model.md) — Prefer separate migration per entity [P]

- [ ] T018 [P] Migration + model: User

  - Migrations: /Users/myozinthant/Documents/ai_buddy/backend/src/db/migrations/\*\_create_users.ts
  - Model: /Users/myozinthant/Documents/ai_buddy/backend/src/models/user.ts (types + queries)

- [ ] T019 [P] Migration + model: LearnerProfile
- [ ] T020 [P] Migration + model: Subscription
- [ ] T021 [P] Migration + model: ChatSession
- [ ] T022 [P] Migration + model: ChatTurn
- [ ] T023 [P] Migration + model: Quiz
- [ ] T024 [P] Migration + model: QuizItem
- [ ] T025 [P] Migration + model: QuizAttempt
- [ ] T026 [P] Migration + model: QuizAnswer
- [ ] T027 [P] Migration + model: MatchPreference
- [ ] T028 [P] Migration + model: Match
- [ ] T029 [P] Migration + model: ContentFlag
  - For each: create table, FKs, indexes (user_id, created_at composites), and TS model with zod validation

Dependency notes:

- Users before dependents; create referential order in migrations or split into two passes for FKs

---

## Phase 3.4: Services (T030-T036)

_Implement business logic and service layer_

### Core Services

- [x] T030: AuthService for user authentication ✅
- [x] T031: ProfileService for learner profile management ✅
- [ ] T032: ChatService for conversation management
- [ ] T033: QuizService for assessment generation and grading
- [ ] T034: QuizAttemptService for tracking user performance
- [ ] T035: SubscriptionService for billing and feature access
- [ ] T036: MatchingService for partner discovery and pairing

---

## Phase 3.5: API Endpoints (Express routers + zod validation)

- [ ] T037 Auth routes

  - /Users/myozinthant/Documents/ai_buddy/backend/src/api/auth.routes.ts (POST /auth/register, /auth/login)

- [ ] T038 [P] Profile routes

  - /Users/myozinthant/Documents/ai_buddy/backend/src/api/profile.routes.ts (GET/PUT /me/profile)

- [ ] T039 [P] Chat routes

  - /Users/myozinthant/Documents/ai_buddy/backend/src/api/chat.routes.ts (POST/GET /chat/sessions, POST messages)

- [ ] T040 [P] Quiz routes

  - /Users/myozinthant/Documents/ai_buddy/backend/src/api/quiz.routes.ts (POST/GET /quizzes)

- [ ] T041 [P] Attempt routes

  - /Users/myozinthant/Documents/ai_buddy/backend/src/api/attempt.routes.ts (POST /quizzes/:quizId/attempts, POST answers)

- [ ] T042 [P] Subscription route

  - /Users/myozinthant/Documents/ai_buddy/backend/src/api/subscription.routes.ts (GET /subscription)

- [ ] T043 [P] Matching routes

  - /Users/myozinthant/Documents/ai_buddy/backend/src/api/matching.routes.ts (PUT /matching/preferences, POST /matching/request)

- [ ] T044 Wire routers into app
  - /Users/myozinthant/Documents/ai_buddy/backend/src/app.ts: mount /auth, /me, /chat, /quizzes, etc.

Dependencies: Services (T030–T036) before endpoints; app wire (T044) after routes.

---

## Phase 3.6: Integration & Infrastructure

- [ ] T045 Env schema + config loader

  - /Users/myozinthant/Documents/ai_buddy/backend/src/config/env.ts (zod-validated)

- [ ] T046 [P] Error handling & typed responses

  - /Users/myozinthant/Documents/ai_buddy/backend/src/middleware/error.ts; unify error format

- [ ] T047 [P] Request logging (pino) + request ID

  - /Users/myozinthant/Documents/ai_buddy/backend/src/middleware/logging.ts

- [ ] T048 [P] Security headers + CORS policy

  - Helmet, CORS settings in /Users/myozinthant/Documents/ai_buddy/backend/src/app.ts

- [ ] T049 [P] Rate limiting for chat/quizzes

  - /Users/myozinthant/Documents/ai_buddy/backend/src/middleware/rate-limit.ts (lightweight implementation)

- [ ] T050 [P] Migration scripts & DB lifecycle
  - package.json scripts: migrate:up/down, db:reset; ensure tests run against isolated DB

Dependencies: App base present; DB configured.

---

## Phase 3.7: Frontend MVP (scaffold to support quickstart)

- [ ] T051 Frontend bootstrap + routing

  - /Users/myozinthant/Documents/ai_buddy/frontend/src/main.tsx, App.tsx; routes for Auth, Profile, Chat, Quizzes, Dashboard

- [ ] T052 [P] Auth screens (register/login)
- [ ] T053 [P] Profile screen (view/update)
- [ ] T054 [P] Chat screen (start session, send message, show corrections)
- [ ] T055 [P] Quizzes screens (generate/list, attempt/submit, results)

- [ ] T056 API client with zod validation
  - /Users/myozinthant/Documents/ai_buddy/frontend/src/services/api.ts

Dependencies: Backend endpoints to test E2E; can stub with MSW if backend not ready.

---

## Phase 3.8: Polish, Tests, Performance, Docs

- [ ] T057 [P] Unit tests for services and validators

  - /Users/myozinthant/Documents/ai_buddy/backend/tests/unit/\*.spec.ts

- [ ] T058 [P] Performance smoke for critical endpoints (p95 goals)

  - /Users/myozinthant/Documents/ai_buddy/backend/tests/perf/chat.perf.spec.ts (measure first-token/full latency with stub)

- [ ] T059 [P] Update docs: quickstart + API usage

  - Update /Users/myozinthant/Documents/ai_buddy/specs/001-ai-language-learning/quickstart.md and add /Users/myozinthant/Documents/ai_buddy/backend/README.md

- [ ] T060 Coverage gates & CI thresholds per Constitution
  - Configure Jest thresholds ≥85% global, ≥90% core services

Dependencies: After core features implemented.

---

## Dependencies Summary

- Setup (T001–T006) → Tests (T007–T017) → Models (T018–T029) → Services (T030–T036) → Endpoints (T037–T044) → Integration (T045–T050) → Frontend (T051–T056) → Polish (T057–T060)
- Models block Services; Services block Endpoints; Endpoints block Frontend E2E; All block Polish

## Parallel Execution Examples

Run these in parallel when unblocked:

```
# After T001, run tests in parallel:
agent run T008 T009 T010 T011

# Models in parallel (respecting FK order in migrations tooling):
agent run T019 T020 T021 T022

# Services in parallel once models exist:
agent run T031 T032 T033

# Frontend screens in parallel:
agent run T052 T053 T054 T055
```

Notes

- [P] marks tasks safe to work concurrently (different files)
- Ensure tests are written and failing before implementing corresponding code
- Keep commits small; one task per commit where reasonable
- Enforce performance budgets and update docs for any user-visible changes
