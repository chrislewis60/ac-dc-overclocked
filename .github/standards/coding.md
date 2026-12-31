# Coding Standard

| Property | Value |
|---|---|
| Standard ID | `coding` |
| Version | `0.3.0` |
| Scope | Application, test and tooling code |
| Related standards | [Requirements](requirements.md), [Testing](testing.md), [Architecture](architecture.md), [Security](security.md) |

Apply rules using the language's idioms and configured project tooling. `MUST` denotes a
requirement; `SHOULD` denotes a recommendation. Do not imply a tool or automated check exists
unless verified.
Increment the version when amending this standard; retain rule IDs and do not reuse retired IDs.

## Build quality

| ID | Rule |
|---|---|
| CODE-01 | Changes MUST NOT introduce new diagnostics from configured compilers, type checkers or static analysers. Preserve configured warning-as-error settings and baselines. |
| CODE-02 | Run applicable configured formatting checks for the affected code. Report unavailable checks rather than inventing tooling. |
| CODE-03 | Use supported typing and null-safety checks. In C#, maintain nullable reference types and give a one-line reason for each use of the null-forgiving operator. |

## Minimal code

Adapted from [Ponytail](https://github.com/DietrichGebert/ponytail) (MIT).

| ID | Rule |
|---|---|
| CODE-10 | Prefer existing code, standard libraries, platform features or installed dependencies before introducing new code, where they meet the requirement. |
| CODE-11 | Justify new third-party dependencies and avoid them where an existing capability is suitable. |
| CODE-12 | Do not add abstractions, configuration, caching or extension points without a current need. |
| CODE-13 | Simplification MUST NOT remove boundary validation, data-loss protection, security or accessibility. |
| CODE-14 | Document deliberate shortcuts, their limitations and a reasonable upgrade path. |

## Correctness and clarity

| ID | Rule |
|---|---|
| CODE-20 | Functions and methods MUST NOT exceed cognitive complexity 15. Use a configured analyser where available; otherwise assess complexity in review. |
| CODE-21 | Use suitable named constants or enums for repeated domain values; do not introduce constants for incidental one-off text. |
| CODE-22 | Use asynchronous I/O appropriately; avoid blocking on asynchronous work and propagate cancellation or deadlines where supported. |
| CODE-23 | Business logic that depends on the current time MUST use an injectable clock or time provider rather than directly querying the system clock. |
| CODE-24 | Do not silently swallow exceptions; handle, log or rethrow them appropriately without leaking sensitive data. |
| CODE-25 | Use the project's logging conventions; do not emit sensitive data or unnecessary unstructured output. |
| CODE-26 | Use UK English in new prose and user-facing text, while preserving established technical terms and public identifiers. |

## Code review

| ID | Rule |
|---|---|
| CODE-30 | Review affected callers, consumers and data flows as well as the diff. |
| CODE-31 | Findings MUST describe the issue, observable consequence, evidence and a practical remedy. |
| CODE-32 | Prioritise findings by impact and address or explicitly record outstanding risks through normal review. |
| CODE-33 | Summarise findings and verification limitations; do not claim checks or approvals that did not occur. |
