# Implementation Plan: AI Language Learning Buddy

**Branch**: `001-ai-language-learning` | **Date**: 2025-09-29 | **Spec**: /Users/myozinthant/Documents/ai_buddy/specs/001-ai-language-learning/spec.md
**Input**: Feature specification from `/specs/001-ai-language-learning/spec.md`

## Execution Flow (/plan command scope)

```
1. Load feature spec from Input path
   → If not found: ERROR "No feature spec at {path}"
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → Detect Project Type from file system structure or context (web=frontend+backend)
   → Set Structure Decision based on project type
3. Fill the Constitution Check section based on the content of the constitution document.
4. Evaluate Constitution Check section below
   → If violations exist: Document in Complexity Tracking
   → If no justification possible: ERROR "Simplify approach first"
   → Update Progress Tracking: Initial Constitution Check
5. Execute Phase 0 → research.md
   → If NEEDS CLARIFICATION remain: ERROR "Resolve unknowns"
6. Execute Phase 1 → contracts, data-model.md, quickstart.md, agent-specific file
7. Re-evaluate Constitution Check section
   → If new violations: Refactor design, return to Phase 1
   → Update Progress Tracking: Post-Design Constitution Check
8. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
9. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 7. Phases 2-4 are executed by other commands:

- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary

Web-based AI Language Learning Buddy for B2C learners. Provides practice partners via an AI
chatbot (corrections + explanations), AI-generated quizzes from recent errors/topics, and
optional learner matching for subscribers. Built as a minimal React frontend and Node.js
backend with PostgreSQL persistence. Integrates AI for chat and quiz generation. Tracks
progress (streaks, summaries) and respects privacy (export/delete data).

## Technical Context

- Language/Version: Frontend: React 18 (TypeScript). Backend: Node.js 20 LTS (TypeScript).
- Primary Dependencies: Minimal React stack; Node: Express (or Fastify minimal), zod for schema validation, pg for PostgreSQL. AI integration via provider SDK (abstracted).
- Storage: PostgreSQL 15+.
- Testing: Backend: Jest + Supertest; Frontend: Vitest/Jest + React Testing Library; e2e (later): Playwright (optional).
- Target Platform: Web (React SPA) + Node server (Linux).
- Project Type: web (frontend + backend).
- Performance Goals: p95 ≤200ms for read APIs; Chat first-token ≤1.0s, full ≤3.0s; Quiz gen ≤1.5s; Matching search ≤500ms.
- Constraints: Minimal libraries, strong typing, CI coverage ≥85% global (≥90% core), memory ≤200MB steady state per service, ≤5% perf regression cap.
- Scale/Scope: Initial B2C launch; target up to 10k MAU; ~8–12 main screens/pages.

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

Required gates from Constitution v1.0.0:

- Lint/format/typecheck: PASS with zero errors; no new warnings introduced
- Tests: All pass; coverage ≥85% overall and ≥90% for core modules
- UX consistency: naming, API shapes, and error messages aligned; docs updated for user-visible changes
- Performance: feature-specific budgets declared in spec/plan; perf tests or benchmarks for critical paths; no >5% regression vs baseline (defaults apply if not declared)

Status: PASS (no violations identified at planning time).

## Project Structure

### Documentation (this feature)

```
specs/001-ai-language-learning/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
└── contracts/           # Phase 1 output (/plan command)
```

### Source Code (repository root)

```
backend/
├── src/
│   ├── api/
│   ├── models/
│   ├── services/
│   └── utils/
└── tests/

frontend/
├── src/
│   ├── components/
│   ├── pages/
│   ├── hooks/
│   └── services/
└── tests/
```

**Structure Decision**: Web application with `frontend/` (React) and `backend/` (Node.js + PostgreSQL).

## Phase 0: Outline & Research

1. Extract unknowns from Technical Context:
   - AI provider selection and model capability for grammar correction and quiz generation
   - Prompting patterns for corrective feedback and item generation
   - Data privacy: PII handling, content moderation, data deletion/export workflows
   - Matching heuristics and scheduling window representation
   - Rate limiting and cost controls for AI calls
2. Generate and dispatch research tasks (condensed for this plan):
   - Best practices for AI chat corrections (language learning context)
   - Quiz item generation quality and validation strategies
   - Minimal, secure auth flows with email/password + Google OAuth
   - PostgreSQL schema patterns for chat transcripts and quiz attempts
   - Observability for performance budgets (timers/metrics)
3. Consolidate findings in `research.md` (created by this step).

Output: research.md

## Phase 1: Design & Contracts

1. Extract entities and relationships → `data-model.md` (created).
2. Generate API contracts from functional requirements → `contracts/openapi.yaml` (created).
3. Derive quickstart user flow → `quickstart.md` (created).
4. Update agent file incrementally via `.specify/scripts/bash/update-agent-context.sh copilot` (executed earlier).

Output: data-model.md, /contracts/\* (OpenAPI), quickstart.md

## Phase 2: Task Planning Approach

This plan describes how tasks will be generated; the actual `tasks.md` will be produced by the /tasks command.

Task Generation Strategy:

- Each contract endpoint → contract test task [P]
- Each entity → model creation + migration task [P]
- Each acceptance scenario → integration test task
- Implementation tasks to make tests pass; docs updates for UX consistency

Ordering Strategy:

- TDD: tests before implementation
- Dependencies: models → services → API → frontend
- [P] for independent files to maximize parallelism

Estimated Output: 25–30 numbered tasks in tasks.md (created by /tasks)

## Phase 3+: Future Implementation

- Phase 3: /tasks generates tasks.md
- Phase 4: Implement tasks
- Phase 5: Validate (tests, quickstart, performance)

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
| --------- | ---------- | ------------------------------------ |

## Progress Tracking

Phase Status:

- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [x] Phase 2: Task planning complete (/plan command - describe approach only)
- [ ] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

Gate Status:

- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS
- [x] All NEEDS CLARIFICATION resolved
- [ ] Complexity deviations documented

---

Based on Constitution v1.0.0 - See `.specify/memory/constitution.md`
