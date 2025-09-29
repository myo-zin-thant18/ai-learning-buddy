# Data Model (Phase 1)

## Entities

### User

- id (uuid)
- email (unique)
- password_hash
- created_at, updated_at

### LearnerProfile

- user_id (fk → User)
- target_languages [code]
- level (CEFR A1–C2)
- goals (text)
- preferences (json)
- availability (json)
- timezone

### Subscription

- user_id (fk → User)
- plan (Free|Premium)
- status (active|trial|canceled|expired)
- trial_end_at (nullable)
- current_period_end

### ChatSession

- id (uuid)
- user_id (fk → User)
- language (code)
- topic (text)
- started_at, ended_at (nullable)

### ChatTurn

- id (uuid)
- session_id (fk → ChatSession)
- role (user|assistant)
- content (text)
- feedback (json) # corrections, explanations
- created_at

### Quiz

- id (uuid)
- user_id (fk → User)
- source (errors|topic|template)
- language (code)
- created_at

### QuizItem

- id (uuid)
- quiz_id (fk → Quiz)
- type (mcq|fill)
- prompt (text)
- options (json, nullable when fill)
- answer (text/json)
- metadata (json)

### QuizAttempt

- id (uuid)
- quiz_id (fk → Quiz)
- user_id (fk → User)
- started_at, completed_at (nullable)
- score (numeric)

### QuizAnswer

- attempt_id (fk → QuizAttempt)
- item_id (fk → QuizItem)
- response (text/json)
- correct (bool)
- feedback (text)

### MatchPreference

- user_id (fk → User)
- enabled (bool)
- language (code)
- level_min, level_max (CEFR)
- availability_windows (json)

### Match

- id (uuid)
- user_a (fk → User)
- user_b (fk → User)
- language (code)
- scheduled_at
- status (proposed|confirmed|completed|canceled)

### ContentFlag

- id (uuid)
- user_id (fk → User)
- reference (json) # chat turn or other
- reason (enum)
- status (open|resolved)
- created_at, resolved_at (nullable)

## Notes

- Index by user_id on ChatSession, Quiz, QuizAttempt for performance.
- Soft-delete is not used; rely on hard delete for privacy requests.
