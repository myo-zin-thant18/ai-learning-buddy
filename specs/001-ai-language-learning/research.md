# Research (Phase 0)

## Decisions

- AI provider: Deferred selection; abstract via provider SDK to allow swap. Must support grammar correction, explanations, and quiz item generation.
- Prompting: Use structured prompts with system role for tutor guidance; include learner level and goals; constrain response length and format.
- Privacy: Store minimal PII; allow export/delete on demand; purge backups within 30 days.
- Matching: Adults (18+) only; match on language, level, timezone, availability; simple heuristic first.
- Rate limiting: Server-side rate limits per user for chat and quiz generation; cost guards on AI calls.

## Rationale

- Abstraction limits lock-in and supports rapid iteration.
- Structured prompts improve consistency for corrections and quizzes.
- Privacy and moderation are core to trust and compliance.
- Simple matching is sufficient for MVP; can evolve to scoring later.
- Limits control spend and prevent abuse.

## Alternatives

- Fix a single AI provider now → faster start but higher lock-in risk.
- Complex matching (graph/ranking) → better pairs later, but overkill for MVP.
- Store rich analytics → more insights, but higher privacy risk and scope.
