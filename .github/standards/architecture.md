# Architecture Standard

| Property | Value |
|---|---|
| Standard ID | `architecture` |
| Version | `0.2.0` |
| Scope | Application structure, dependencies, boundaries and architectural decisions |
| Related standards | [Coding](coding.md), [Security](security.md), [Testing](testing.md) |

Follow the [constitution](../../.specify/memory/constitution.md) and existing architecture.
Feature plans and decisions are in [specs](../../specs/); the current high-level architecture is
described in the [README](../../README.md). `MUST` denotes a requirement; `SHOULD` denotes a
recommendation.
Increment the version when amending this standard; retain rule IDs and do not reuse retired IDs.

## Structure and dependencies

| ID | Rule |
|---|---|
| ARC-01 | Keep domain and application decisions independent of infrastructure and presentation details; dependencies MUST follow the project's intended boundaries. Do not invent separate projects where none are needed. |
| ARC-02 | Keep business rules out of presentation and transport handlers where they can be expressed in application or domain logic. |
| ARC-03 | Isolate external service boundaries behind appropriate contracts or interfaces where needed for testing, replacement or separation of responsibility. |

## Decisions and data

| ID | Rule |
|---|---|
| ARC-04 | Business decision outcomes MUST use deterministic decision logic and accountable oversight. AI MAY extract, match or draft, but MUST NOT be the sole basis of a decision outcome. |
| ARC-05 | Define safe failure and recovery for AI-dependent or external processing; preserve a manual path where the workflow requires one. |
| ARC-06 | Audit records MUST be append-only. Reference data used in decisions MUST be versioned or otherwise preserved so past decisions remain explainable. |
| ARC-07 | Protected endpoints MUST enforce server-side authorisation. Anonymous access MUST be explicit and justified. |
| ARC-08 | Configuration and secrets MUST be managed securely by environment; secrets MUST NOT be committed. See [Security](security.md). |

## Architectural records

| ID | Rule |
|---|---|
| ARC-09 | Significant architectural and design decisions MUST have an ADR, linked from the relevant plan and tasks as required by the constitution. |
| ARC-10 | Update the affected current architecture description and contracts when architecture changes. |

An ADR includes context, decision, rationale, alternatives, consequences, related decisions and
status. Follow the existing feature-local `specs/<feature>/adr-*.md` convention. Significant
choices include new external services, data stores, integration patterns, authentication,
authorisation, data residency and material changes to dependency direction. Use normal project
review and retain applicable organisational requirements; no separate framework gate is implied.
