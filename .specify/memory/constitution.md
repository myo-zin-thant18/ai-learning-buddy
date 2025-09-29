<!--
Sync Impact Report
- Version change: N/A → 1.0.0
- Modified principles: N/A (initial adoption)
- Added sections: Core Principles (4), Quality Gates & Metrics, Development Workflow & Reviews, Governance
- Removed sections: Template placeholder "[PRINCIPLE_5]" (not needed)
- Templates requiring updates:
	✅ .specify/templates/plan-template.md
	✅ .specify/templates/spec-template.md
	✅ .specify/templates/tasks-template.md
- Follow-up TODOs: None
-->

# AI Buddy Constitution

## Core Principles

### I. Code Quality (Non‑Negotiable)

- All code MUST pass linters and formatters configured for the project with zero errors and
  zero new warnings. Auto-formatting is REQUIRED.
- Types MUST be used where available (e.g., TypeScript, mypy/pyright for Python) and type
  checks MUST pass in CI.
- Functions/classes SHOULD be small and cohesive. Hard limits: function length ≤ 60 lines,
  cyclomatic complexity ≤ 10 unless explicitly justified in the PR description.
- Duplication MUST be minimized. Identical or near-identical logic in 3+ places requires a
  refactor task before merge.
- Public APIs MUST be documented inline and in user-facing docs when exposed to users.
- Dependencies MUST be purpose-driven and minimal; new runtime dependencies require a brief
  rationale and a security/maintenance check.
  Rationale: High-quality code reduces defects, accelerates onboarding, and lowers long-term
  costs.

### II. Testing Standards (TDD by Default)

- Practice Red‑Green‑Refactor. New behavior MUST include tests that fail before
  implementation.
- Test pyramid: unit tests as base, integration tests for cross-module behavior, and
  contract tests for external interfaces. Snapshot tests allowed only with clear value.
- Coverage: ≥ 85% overall and ≥ 90% for core modules. Critical paths MUST be explicitly
  covered.
- Tests MUST be deterministic and isolated. No network, clock, or global state without
  fakes/mocks. Flaky tests are treated as failures and MUST be fixed or quarantined within
  24 hours.
- CI MUST run the full suite on every PR and block on failures.
  Rationale: Tests encode intent, prevent regressions, and enable fearless refactoring.

### III. User Experience Consistency

- Terminology, commands, flags, API shapes, and error messages MUST be consistent across the
  project. Breaking UX changes require a migration note.
- Interfaces MUST provide clear, actionable feedback. Errors MUST include context and a
  next step. For APIs, use structured error objects; for CLIs, concise human messages with
  optional JSON output when applicable.
- Documentation is part of the UX: new user-visible features MUST include quickstart
  updates and examples.
- Accessibility and reach: visual UI components (if any) SHOULD meet WCAG AA; CLI outputs
  MUST be readable in standard terminals; APIs MUST be compatible with common HTTP clients.
  Rationale: Consistency reduces cognitive load and improves user trust and efficiency.

### IV. Performance Requirements

- Every feature/spec MUST declare performance budgets (defaults apply if omitted):
  - Default p95 latency ≤ 200ms for core operations; ≤ 100ms for CLI single-command flows.
  - Memory footprint ≤ 200MB steady-state for services; ≤ 150MB peak for CLI tools.
  - Throughput goals MUST be stated where relevant (e.g., req/s, items/s).
- Performance MUST be measured: include micro-benchmarks or integration perf tests for
  critical paths. Perf regressions > 5% against baseline MUST be investigated before merge.
- Observability for performance (timers/metrics) SHOULD be added alongside new critical
  paths to enable measurement.
  Rationale: Defined budgets keep the product fast and predictable as scope grows.

## Quality Gates & Metrics

The following gates MUST pass before merge:

- Lint/format/typecheck: PASS with zero errors; no new warnings.
- Tests: All pass; coverage thresholds met (≥85% global, ≥90% core modules).
- UX: User-facing changes include docs and consistent naming; errors are actionable; UX
  checklist completed in the PR template.
- Performance: Budgets specified in spec/plan; perf tests or benchmarks provided for
  critical paths; no >5% regression vs. baseline; budgets respected (defaults apply absent
  feature-specific budgets).

## Development Workflow & Reviews

- Work from a written spec → plan → tests → implementation → docs.
- Require at least one reviewer approved; high-risk changes (public API/UX/perf-sensitive)
  require two approvals or an explicit sign-off.
- Conventional Commits for history; semantic versioning for releases.
- Any behavior change that affects users MUST include a changelog entry and migration
  notes when applicable.
- CI is source of truth: green builds are required; PRs must remain up to date with main
  when merging.

## Governance

- Authority: This constitution supersedes prior informal practices. Violations MUST be
  justified in the "Complexity Tracking" section of plans/specs and approved in review.
- Amendments: Propose a PR editing this file with a Sync Impact Report. Assess impacts on
  templates and tooling. Include migration strategy when principles materially change.
- Versioning: Semantic versioning for this document.
  - MAJOR: breaking removal/redefinition of principles or governance process
  - MINOR: add/expand principles with material new guidance
  - PATCH: non-semantic clarifications or copy
- Compliance Reviews: At quarterly intervals, sample 3–5 recent changes for adherence and
  publish a short compliance note with remediation actions if needed.

**Version**: 1.0.0 | **Ratified**: 2025-09-29 | **Last Amended**: 2025-09-29
