<!--
SYNC IMPACT REPORT (review aid; remove before committing)
==================
Version change: 1.1.0 -> 2.0.0 (MAJOR: removes a mandatory practice)
Current practice: Principle I required user approval of the test specification before coding.
Change: that approval is no longer required. Tests first, failing tests first and full test
  coverage of changes all still apply.
Rationale: requested by the Product Owner (Chris Lewis) on 2026-12-31 to speed up the build.
Modified principles: I. Test-Driven Development (title unchanged)
Added sections: None
Removed sections: None
Follow-up TODOs: The document is still titled for GGB AI Factory, not this project.
-->

# GGB AI Factory Constitution

## Core Principles

### I. Test-Driven Development (NON-NEGOTIABLE)

MUST follow Red-Green-Refactor: write tests first, verify tests fail initially, then implement
code. User approval of the test specification is not required. All new features, fixes, and architectural
changes require test coverage. Integration tests are mandatory for cross-service communication,
API contracts, and shared schemas.

**Rationale**: TDD ensures correctness from first principles, prevents regressions, and
documents intended behavior. It is a non-negotiable gate for all code that enters the main branch.

### II. Security by Default

All code and infrastructure changes MUST demonstrate security review. Security considerations
include authentication, authorization, data protection, input validation, secrets management,
and compliance with applicable standards. Security concerns MUST be documented in design
phase and re-verified before merging.

**Rationale**: The GGB AI Factory processes repository and task data; security failures
propagate quickly and broadly. Early detection prevents costly rework and reduces risk.

### III. Architecture Decision Records (Mandatory)

All architectural, infrastructure, and API design decisions MUST be documented as ADRs
in `docs/adr/` before implementation. ADRs establish decision intent, context, alternatives
considered, and consequences. The ADR process provides traceability and enables future
reviewers to understand not just what was decided, but why.

**Rationale**: Complex systems benefit from explicit decision records. ADRs create shared
understanding, prevent repeated debates, and document trade-offs for future maintenance.

### IV. Observability and Testability

Code MUST be observable: structured logging, clear error messages, and deterministic behavior.
Unit tests SHOULD use fake/mock implementations to isolate behavior. Integration tests SHOULD
verify end-to-end workflows with real or representative dependencies. Code that cannot be
tested in isolation is a design smell.

**Rationale**: Observability enables rapid diagnosis; testability prevents cascading failures.

## Architecture Decision Records

### Process

Every decision in the following categories MUST have an ADR:

- **Architecture**: Component boundaries, service models, storage schemas, communication patterns
- **Infrastructure**: Deployment platforms, container orchestration, networking, persistence
- **API Design**: Endpoint contracts, versioning strategy, error handling, authentication flow

### Template (Standard Format)

Each ADR MUST include:

1. **Title**: Concise problem statement (e.g., "Use Message Queue for Task Processing")
2. **Context**: Problem, constraints, relevant history
3. **Decision**: Chosen approach and rationale
4. **Consequences**: Benefits, drawbacks, operational implications
5. **Status**: Proposed | Accepted | Deprecated | Superseded
6. **Date**: Decision date (ISO 8601)
7. **Alternatives Considered**: Brief summary of rejected options

### Location and Naming

- Storage: `docs/adr/`
- Naming: `NNNN-short-title.md` (e.g., `0001-use-dotnet-agents-framework.md`)
- Sequence: ADR numbers are assigned in order of creation

### Amendment and Deprecation

- Accepted ADRs are considered stable unless explicitly superseded
- Changes to decided patterns MUST reference the original ADR and document rationale for change
- Superseded ADRs remain in place with status changed; new ADRs reference the predecessor

## Security & Testing Standards

### Security Requirements

- Code commits MUST NOT include secrets, credentials, or sensitive tokens
- External service integrations MUST use documented, approved authentication flows
- Data processing MUST respect privacy and compliance requirements established in project scope
- All PRs MUST pass security review before merge (documented in ADRs if security-critical)

### Testing Requirements

- Unit test coverage: SHOULD exceed 70% for new modules
- Integration tests: MUST verify contracts and cross-service communication
- Acceptance tests: SHOULD validate end-to-end user workflows
- Test suite MUST run in CI before merge (when CI is established)

## Documentation Standards

### What We Document

- ✅ **Specification artifacts**: spec.md, plan.md, tasks.md, data-model.md, contracts/
- ✅ **Architectural decisions**: ADRs in docs/adr/ (permanent, design rationale)
- ✅ **Implementation guides**: docs/implementation-plan.md, docs/project-profile.md
- ✅ **Release notes**: CHANGELOG.md (brief, user-facing summary only)
- ✅ **Code comments**: Only clarifying complex logic (not restating obvious code)

### What We DO NOT Document

- ❌ **Phase/checkpoint reports**: Phase completion snapshots, session journals, progress tracking
  - **Rationale**: Git commit history + CHANGELOG.md provide sufficient record. Per-phase status documents get stale and add noise.
  - **Policy**: Use commit messages and PR descriptions for traceability; track execution progress in project management tools (Jira, Azure Boards), not in code repo.

- ❌ **Build/test reports in repository**: CI logs belong in CI system (GitHub Actions, Azure Pipelines), not committed to repo
  - **Rationale**: Reports are ephemeral; CI systems maintain authoritative history. Storing in repo wastes space and creates duplication.

- ❌ **Session snapshots/checkpoints**: Checkpoint files, session notes, work-in-progress status
  - **Rationale**: Git history is immutable; tag releases for major milestones instead. Session state is local/personal; not shared.

### CHANGELOG.md Policy

**Purpose**: Brief, user-facing summary of releases and major milestones.

**Format**: Keep extremely concise — one line per feature/change, organized by version/release.

**Example**:
```markdown
# Changelog

## [0.1-Phase-1] - 2026-12-07

- Job submission API (US1)
- Multi-stage workflow orchestration (US2-US3)
- Conditional reviews and remediation loop (US4-US6)
- 240+ integration tests, 8 API endpoints, local JSON persistence

## [0.2-Phase-2] - TBD

- SQL Server migration
- EF Core implementation
- Production deployment infrastructure
```

**Guidelines**:
- Maximum 2-3 sentences per version
- Link to spec.md or ADRs for technical details, not duplicate them
- Never store verbose phase reports; use CHANGELOG.md exclusively
- Update CHANGELOG.md at release time only, not per-phase

---

## Governance

### Amendment Procedure

This constitution is the governing document for GGB AI Factory technical decisions. Amendments
require:

1. Proposal document describing current practice, proposed change, and rationale
2. Review by Product Owner (Chris Lewis) and all stakeholders
3. Version bump according to semantic versioning rules (see Versioning Policy)
4. Update to `LAST_AMENDED_DATE` and documentation of change summary

### Versioning Policy

- **MAJOR**: Breaking changes to core principles, removal/redefinition of mandatory practices
- **MINOR**: New principles added, significant guidance expansions, new sections
- **PATCH**: Clarifications, wording refinements, typo fixes, non-semantic updates

### Compliance and Review

- All PRs MUST verify alignment with applicable principles
- Deviations from constitution MUST be explicitly justified in PR comments or ADR
- Periodic review (suggested annually) to assess effectiveness and update guidance

**Version**: 2.0.0 | **Ratified**: 2026-12-04 | **Last Amended**: 2026-12-31
