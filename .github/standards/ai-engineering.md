# AI Engineering Standard

| Property | Value |
|---|---|
| Standard ID | `ai-engineering` |
| Version | `0.2.0` |
| Scope | Product features that use AI models, including relevant external integrations |
| Related standards | [Architecture](architecture.md), [Testing](testing.md), [Requirements](requirements.md), [Security](security.md) |

Apply the relevant controls to AI behaviour and the components this project owns. Establish
provider responsibilities and obtain evidence for external controls; do not assume an external
extraction service uses a particular model or exposes its prompts. This standard does not govern
the agents and skills used to build software. `MUST` denotes a requirement; `SHOULD` denotes a
recommendation.
Increment the version when amending this standard; retain rule IDs and do not reuse retired IDs.

## Prompts and changes

| ID | Rule |
|---|---|
| AIE-01 | Prompts maintained by this project MUST be versioned and identifiable in the relevant audit or diagnostic record without logging prompt content. Use versioned templates where applicable. |
| AIE-02 | Changes to prompts, models, deployments or model parameters MUST be reviewed and evaluated, including configuration-only changes. Record provider changes and evidence where available. |

## Evaluation and safety

| ID | Rule |
|---|---|
| AIE-03 | AI features MUST have a versioned evaluation set and agreed, meaningful pass criteria. Report results against those criteria; if thresholds or evidence are unavailable, record the limitation and do not claim the feature is verified. |
| AIE-04 | Evaluation sets MUST use synthetic or appropriately authorised data, include relevant embedded-instruction cases and identify the model, deployment and prompt version where available. |
| AIE-05 | Treat source material as untrusted data, separate it from instructions and test relevant embedded-instruction cases. Do not claim prompt-injection resistance is guaranteed. |
| AIE-06 | Validate output against an application-defined schema and value rules before use. Invalid output MUST fail safely to a reviewable state, not be repaired by guessing. |
| AIE-07 | Identify AI-generated output as such where stored or presented until it has been reviewed. |

## Oversight and operations

| ID | Rule |
|---|---|
| AIE-08 | AI output that reaches an external recipient or influences a material decision MUST receive recorded human review before action. |
| AIE-09 | Where AI is used in a user-facing workflow, provide users with appropriate information about its role and the need for review. |
| AIE-10 | Record relevant feature, model, deployment, prompt version, usage, duration and outcome when available and appropriate. Do not log prompts, document content, secrets or personal data. Record provider-owned telemetry as unverified if unavailable. |
| AIE-11 | AI-dependent operations MUST have appropriate time, retry and resource limits and fail safely when limits are reached. |
| AIE-12 | Use only models, endpoints and deployments permitted by applicable organisational policy, configured securely. Confirm any restrictions rather than inventing them. |

For externally provided extraction, validate the integration contract and failures within this
application; do not claim to have evaluated provider internals without evidence.
