# Requirements Standard

| Property | Value |
|---|---|
| Standard ID | `requirements` |
| Version | `0.4.0` |
| Scope | Specifications, requirements and acceptance criteria |
| Related standards | [Testing](testing.md), [Architecture](architecture.md), [Security](security.md) |

Use the [constitution](../../.specify/memory/constitution.md) and Spec Kit's specification,
clarification, planning and task workflows for feature work. Keep detail proportionate to the
change. `MUST` denotes a requirement; `SHOULD` denotes a recommendation. Applicable legal and
organisational requirements remain in force.
Increment the version when amending this standard; retain rule IDs and do not reuse retired IDs.

## Scope and acceptance criteria

| ID | Rule |
|---|---|
| REQ-01 | Identify the change's scope, affected components and risks with detail proportionate to the work. |
| REQ-02 | Feature specifications MUST describe user value, scope, acceptance criteria and constraints; plans MUST address architecture, dependencies, risks and validation as required by the constitution. |
| REQ-10 | Acceptance criteria MUST describe observable, testable behaviour and be identifiable for traceability. Follow existing Spec Kit conventions rather than requiring a particular test-framework attribute. |
| REQ-11 | Cover relevant invalid, missing, unexpected and boundary inputs in requirements and tests. |
| REQ-12 | Consider authorisation, dependency failure, audit, human review and AI behaviour where relevant; record material exclusions or unknowns. |
| REQ-13 | Where AI behaviour is in scope, specify relevant evidence, uncertainty, untrusted-input handling and human-review expectations. For external extraction, follow the applicable feature contracts. |

## Decisions and uncertainty

| ID | Rule |
|---|---|
| REQ-20 | For complex business-rule combinations, document cases and precedence clearly, using a decision table when useful, and test the relevant outcomes. |
| REQ-30 | Resolve material ambiguities or explicitly record assumptions, affected behaviour and follow-up. Do not present an assumption as an authorised decision. |
| REQ-31 | Do not invent targets, thresholds or business rules. Mark proposed values and obtain the necessary input when a decision is required. |

## Traceability and change

| ID | Rule |
|---|---|
| REQ-40 | Maintain traceability from feature requirements and acceptance criteria through plans, tasks, implementation and verification. |
| REQ-41 | Store feature specifications with the change in the repository. |
| REQ-42 | Update specifications, plans, tasks and verification where material requirements change, and use normal project review. |
