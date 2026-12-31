# Testing Standard

| Property | Value |
|---|---|
| Standard ID | `testing` |
| Version | `0.3.0` |
| Scope | Automated and manual verification of application behaviour |
| Related standards | [Requirements](requirements.md), [Security](security.md), [Accessibility](accessibility.md) |
| Guide | [Testing and verification](../../docs/guides/testing-and-verification.md) |

Use the [constitution](../../.specify/memory/constitution.md) and feature plans to select
proportionate checks. `MUST` denotes a requirement; `SHOULD` denotes a recommendation. Record
commands, failures, skips and unverified behaviour; an unavailable check is not a pass.
Increment the version when amending this standard; retain rule IDs and do not reuse retired IDs.

## Traceability and test-first

| ID | Rule |
|---|---|
| TST-01 | Make the relationship between acceptance criteria and tests discoverable using the project's existing conventions; do not require a framework-specific annotation. |
| TST-02 | New behaviour MUST have a failing test before the implementation that enables it, as required by the constitution. Record relevant test evidence. |

## Test levels and changed behaviour

| ID | Rule |
|---|---|
| TST-10 | Test behaviour at the lowest level that can prove the relevant requirement; use integration or browser checks when the boundary matters. |
| TST-11 | Prove authorisation, routing, request validation and HTTP responses through the HTTP pipeline when those behaviours change. |
| TST-12 | Use browser tests for user journeys, browser-specific behaviour and relevant accessibility checks; avoid duplicating lower-level tests without a reason. |
| TST-20 | Test changed branching, parsing, business rules and security logic, including relevant boundary and failure cases. |
| TST-21 | Test changed API endpoints for applicable success, invalid input and access-denial cases. |
| TST-22 | Verify changed user interfaces using appropriate component or browser tests and applicable accessibility checks; report missing automated accessibility tooling. |
| TST-23 | Update relevant critical-journey tests when their behaviour changes. |
| TST-24 | Evaluate changed AI behaviour against relevant evaluation data and agreed criteria where applicable; report unavailable provider evidence or thresholds. |

## Reliability and evidence

| ID | Rule |
|---|---|
| TST-30 | Keep tests deterministic and isolated by default. Use synthetic data and controlled time and randomness; use real service boundaries only in authorised, isolated integration environments. |
| TST-31 | Report skipped tests and their reasons. A skipped test MUST NOT count as evidence that the behaviour passed. |
| TST-32 | Do not delete, skip or weaken tests solely to make a run pass. Explain legitimate changes in normal review. |
| TST-40 | Run the smallest relevant checks first, followed by broader checks where warranted. Applicable checks MUST pass before merge as required by the constitution; report failures and unverified checks. |
| TST-41 | Where changed-code coverage is measured, it MUST NOT decrease without a documented reason. Use coverage as supporting evidence, not a substitute for meaningful assertions; do not invent targets or claim coverage was measured when it was not. |

## User-journey verification

| ID | Rule |
|---|---|
| TST-50 | Exercise changed UI journeys in a suitable browser or test environment. Report when a walkthrough was not performed and why. |
| TST-51 | Consider normal, empty, invalid and error states, navigation and keyboard use as relevant to the changed journey. |
| TST-52 | Use local or authorised test environments and synthetic data; do not use production for exploratory checks. |
| TST-53 | Record actionable walkthrough findings with evidence and impact. |
| TST-54 | Add a regression test for each confirmed walkthrough defect at an appropriate level; explain if it cannot be automated. |
| TST-55 | Capture screenshots when useful, without secrets or personal data, and store them only in an appropriate location. |
| TST-56 | A walkthrough does not replace automated testing, accessibility review or human usability judgement. |

## Existing tooling and boundaries

The [testing guide](../../docs/guides/testing-and-verification.md) documents xUnit API tests,
Vitest, Playwright JavaScript browser tests, commands and prerequisites. SQL tests require
dedicated disposable databases and may skip without configuration. Browser tests mock API
responses; they do not prove live identity, database, storage or extraction integration.
Verify real integration or contract boundaries before release as required by the constitution;
report what could not be verified.
