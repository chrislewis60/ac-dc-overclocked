---
name: quality-review
description: Review an implemented change against its requirements, relevant technical standards and available test evidence. Use when asked for a change-level QA or implementation quality review, including risks and verification gaps.
argument-hint: "[feature, files, or change to review]"
---

# Quality review

Review the requested change without modifying files. This is not a release approval, security
certification or substitute for tests and human judgement. If scope is unclear, ask for it.

## Workflow

1. Establish the scope from the request and actual changes. Read the affected implementation,
   callers and tests, plus the relevant specification, plan and contracts where available.
   Read the [constitution](../../../.specify/memory/constitution.md) for applicable project
   requirements. Do not treat unrelated pre-existing issues as defects introduced by the change.
2. Select relevant standards from
   [coding](../../standards/coding.md), [testing](../../standards/testing.md),
   [architecture](../../standards/architecture.md), [requirements](../../standards/requirements.md),
   [security](../../standards/security.md), [accessibility](../../standards/accessibility.md)
   and [AI engineering](../../standards/ai-engineering.md). Check applicability to the change
   and identify conflicts or unknown requirements; do not assume checks are automated.
3. Trace the relevant acceptance criteria to implementation and tests. Examine success,
   failure and boundary behaviour at appropriate levels. Consider security and privacy for
   affected trust boundaries; accessibility and keyboard behaviour for UI changes; and
   external-service failures, invalid responses and evidence handling for extraction changes.
   Do not assume an AI model is used locally or invent evaluation thresholds.
4. Inspect existing test and build instructions. Run focused, non-destructive checks when
   feasible and authorised; expand only where needed. Never use real sensitive data or point
   tests at a shared or production database. Report missing prerequisites, failures, skips and
   what the checks cannot prove; do not label an unrun check as passing.
5. Report actionable findings first, with severity, file and line, observable consequence and
   supporting evidence. Distinguish introduced defects from existing risks and unverified
   concerns. Summarise criteria and tests checked, commands and results, limitations and
   suggested next steps. If there are no findings, say so without claiming full assurance.

Use `speckit-analyze` for the separate, read-only consistency analysis of spec, plan and tasks;
this skill examines implemented behaviour and its evidence. Do not create a gate, approval or
evidence pack unless the user or an applicable project requirement asks for it.
