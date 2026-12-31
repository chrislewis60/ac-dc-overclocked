# Security Standard

| Property | Value |
|---|---|
| Standard ID | `security` |
| Version | `0.2.0` |
| Scope | Application security, data handling and privacy |
| Related standards | [Architecture](architecture.md), [AI Engineering](ai-engineering.md), [Testing](testing.md) |
| Guide | [Security and data handling](../../docs/guides/security-and-data-handling.md) |

Apply security controls to the relevant trust boundaries and changes. Consider OWASP guidance
and applicable legal and organisational policy; verify policy applicability rather than inventing
requirements. `MUST` denotes a requirement; `SHOULD` denotes a recommendation. Report missing
evidence as unverified, not as a passing control.
Increment the version when amending this standard; retain rule IDs and do not reuse retired IDs.

## Authentication, authorisation and sessions

| ID | Rule |
|---|---|
| SEC-01 | Protected endpoints MUST enforce authorisation server-side and be tested at the enforcement boundary. Explicit anonymous access MUST be justified. |
| SEC-02 | Administrative operations MUST require appropriate administrative authorisation and be audited with the acting user. |
| SEC-03 | Authentication and session cookies MUST be Secure and HttpOnly, with an appropriate explicit SameSite setting and bounded lifetime. |
| SEC-04 | Browser-initiated state-changing requests MUST have appropriate cross-site request forgery protection. |

## Transport, configuration and secrets

| ID | Rule |
|---|---|
| SEC-10 | Connections across trust boundaries MUST use TLS with certificate validation. A development-only local emulator or database exception MUST be explicit, isolated and never used in deployed environments. |
| SEC-11 | Secrets MUST NOT be committed, logged or placed in prompts. Use managed identity where appropriate, otherwise use protected secret storage appropriate to the environment. |
| SEC-12 | Serve appropriate security headers, including Content Security Policy, X-Content-Type-Options and HSTS in deployed environments, whether configured by the application or platform. Verify the actual boundary. |

## Input, output and files

| ID | Rule |
|---|---|
| SEC-20 | Validate uploaded file type, size and content before processing; log rejected uploads without content. |
| SEC-21 | Validate input server-side at trust boundaries and parameterise data-store queries. |
| SEC-22 | Encode output for its context. Limit raw HTML to sanitised or application-generated content and justify its use. |
| SEC-23 | Treat submissions, documents and external responses as untrusted in the UI, storage and integrations. |

## Dependencies and scanning

| ID | Rule |
|---|---|
| SEC-30 | Dependencies MUST use supported versions without known High or Critical vulnerabilities. Check using applicable tooling; report unavailable checks and unresolved findings rather than claiming a pass. |
| SEC-31 | Changes MUST be checked for vulnerabilities and secrets before merge using applicable tooling. Report missing tooling and unrun checks; do not claim scanning is enforced by CI without evidence. |
| SEC-32 | Avoid unnecessary third-party scripts, styles and fonts; document and justify required external origins. |

## Data handling and privacy

| ID | Rule |
|---|---|
| SEC-40 | Document the purpose, location and retention of personal or sensitive data and confirm applicable requirements with the responsible owner. Never invent retention periods. |
| SEC-41 | Logs, telemetry, audit records, screenshots and review evidence MUST NOT contain secrets, credentials or raw document content. Prefer identifiers to personal data. |
| SEC-42 | Do not use real personal or document data in development, tests or walkthroughs. Use synthetic data; use anonymised data only where explicitly authorised under applicable policy. |
| SEC-43 | Keep data in services and regions permitted by applicable policy. Assess privacy and record significant decisions for new stores, processors and external endpoints. |

## Threat modelling and verification

| ID | Rule |
|---|---|
| SEC-50 | Perform or update threat modelling when risks warrant it, including significant architecture or trust-boundary changes; record findings and limitations. No particular agent is required. |
| SEC-51 | Review security proportionately for each change, with deeper assessment for authentication, authorisation, uploads, sensitive data and integrations. |
| SEC-52 | Support authorised security testing before production where required; track findings and residual risks. Do not scan or attack shared, production or third-party systems without explicit authorisation. |
| SEC-53 | Log relevant security events, including authentication, access denial and administrative actions, without sensitive content. |
