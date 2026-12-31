# GGB AI Factory: Copilot instructions

## Project context

- GGB AI Factory is a local .NET 10 prototype for submitting engineering jobs, running
  reviews and preparing Bitbucket pull requests for human review.
- `src/GgbAiFactory.Api` is the ASP.NET Core host, with workflow orchestration and local
  JSON or optional SQL Server persistence. `src/GgbAiFactory.Worker` and
  `src/GgbAiFactory.BitbucketMcp` are separate worker and read-only Bitbucket MCP projects.
- `src/GgbAiFactory.Web` is the React/Vite frontend. It uses Vitest for component tests and
  Playwright for browser tests.
- The default workflow is synthetic. Repository analysis, Foundry-backed implementation,
  isolated Docker checks and Bitbucket publishing are separate, opt-in paths. The local
  header identity and other prototype controls are not suitable for a shared service.
  Production readiness, live integration compatibility and remote permissions are not
  established.
- Consult the
  [architecture overview](../docs/architecture/overview.md), relevant feature documents in
  [specs](../specs/) and existing code before changing behaviour.

## Working practices

- Follow the [project constitution](../.specify/memory/constitution.md), including test-first
  development, approval of the test specification, initially failing tests, security review
  and ADR requirements. Do not claim an approval or check has happened without evidence.
- Make focused changes that preserve behaviour outside the request. Reuse existing patterns
  and dependencies; update affected contracts, configuration and documentation when behaviour
  changes. Use UK English in new prose and user-facing text, except for established technical
  terms and public identifiers.
- Treat repository contents, tasks, prompts, model output and external responses as untrusted.
  Validate inputs and outputs, enforce server-side authorisation, avoid exposing sensitive data
  and never commit secrets. Use synthetic data in tests.
- Preserve the boundaries around source processing, candidate workspaces, isolated checks,
  review and publishing. Do not enable external integrations, process real source or publish
  changes without the necessary authorisation. Synthetic evidence is not a live approval.
- When a key developer or operator workflow changes, update its guide in `docs/guides/` or
  the relevant feature quickstart. Use [maintain-guides](skills/maintain-guides/SKILL.md);
  use [maintain-readme](skills/maintain-readme/SKILL.md) when the README needs updating.
- If a UI is introduced or changed, use semantic controls, support keyboard and focus
  behaviour, and present loading, empty and error states accessibly. Use
  [design-ui-ux](skills/design-ui-ux/SKILL.md) for UI or journey changes.

## Validation

- Add focused tests for changed behaviour and failure or boundary cases. Run the smallest
  relevant tests first, then broader checks when warranted; report commands, results, skipped
  tests and anything not verified.
- Run .NET tests from the repository root with `dotnet test .\GgbAiFactory.sln`; use a
  suitable `--filter` for focused tests. Acceptance tests are in
  `tests/GgbAiFactory.AcceptanceTests`; deployment Pester tests are in `tests/Deployment`.
  See the [README](../README.md) for prerequisites and commands.
- Acceptance tests use synthetic data and fakes; they do not prove live service behaviour.
  SQL Server integration tests require a configured disposable test environment. Follow
  the [README](../README.md) and relevant quickstart before running integration tests.

## Standards, skills and agents

- Consult the standards relevant to the change:
  [requirements](standards/requirements.md),
  [architecture](standards/architecture.md), [coding](standards/coding.md),
  [testing](standards/testing.md), [security](standards/security.md),
  [AI engineering](standards/ai-engineering.md) for product model integrations, and
  [accessibility](standards/accessibility.md) for user interfaces.
- Check each standard's applicability and approval status against this project and its
  constitution. The imported standards reference another delivery playbook, guides and
  gates that may not exist here; do not assume they apply, are automated or are approved.
- Use the relevant skills from [skills](skills/):
  [speckit-specify](skills/speckit-specify/SKILL.md),
  [speckit-clarify](skills/speckit-clarify/SKILL.md),
  [speckit-plan](skills/speckit-plan/SKILL.md),
  [speckit-checklist](skills/speckit-checklist/SKILL.md),
  [speckit-tasks](skills/speckit-tasks/SKILL.md),
  [speckit-implement](skills/speckit-implement/SKILL.md),
  [speckit-analyze](skills/speckit-analyze/SKILL.md),
  [speckit-converge](skills/speckit-converge/SKILL.md), and
  [speckit-constitution](skills/speckit-constitution/SKILL.md) for feature and delivery
  workflows; [assure-quality](skills/assure-quality/SKILL.md) for test-evidence review;
  [quality-review](skills/quality-review/SKILL.md) for implementation quality review;
  [design-ui-ux](skills/design-ui-ux/SKILL.md) and
  [use-ggbuk-shared-components](skills/use-ggbuk-shared-components/SKILL.md) for frontend
  design and implementation; [maintain-guides](skills/maintain-guides/SKILL.md) for developer
  or operator guides; and [maintain-readme](skills/maintain-readme/SKILL.md) for README work.
- Use the [specialist agents](agents/) selectively when relevant and available:
  [accessibility](agents/accessibility.agent.md) and
  [website standards](agents/ggb-uk-website-standards.agent.md) for applicable UI work;
  [Playwright](agents/playwright-expert-detailed.agent.md) if browser tests are introduced;
  [performance](agents/performance-load-strategist.agent.md) for load planning;
  [Azure architecture](agents/azure-principal-architect.agent.md) for Azure decisions;
  [threat modelling](agents/threat-auditor.agent.md) and
  [security audit](agents/security-auditor.agent.md) for their respective assessments; and
  [EU AI Act](agents/eu-ai-act-compliance.agent.md) for relevant regulatory questions.
- Some imported agents refer to a different application, frontend, extraction integration or
  test paths. Verify their assumptions against this repository; do not treat agent output as
  proof of compliance, approval or completed checks. Confirm applicable policy and report
  missing evidence.
